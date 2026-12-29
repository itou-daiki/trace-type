// 静的サーバーを起動し、Playwright が使える環境で node --test tests/classroom.cjs
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const engine = process.env.BROWSER === 'webkit' ? webkit : chromium;
let browser;
before(async () => { browser = await engine.launch(); });
after(async () => { await browser.close(); });

async function open(t, path = '', width = 1280) {
  const page = await browser.newPage({ viewport: { width, height: 840 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.goto(new URL(path, process.env.BASE_URL || 'http://127.0.0.1:19022/').href);
  return page;
}

const input = '#text-input';

async function exercise(t, text = 'abc', width = 1280, freezeTime = false) {
  const page = await open(t, '', width);
  if (freezeTime) {
    await page.clock.install({time: new Date(2026, 0, 1)});
    await page.clock.pauseAt(new Date(2026, 0, 1, 1));
  }
  await page.route('**/Practice/*.md', route => route.fulfill({ body: text, contentType: 'text/plain;charset=utf-8' }));
  await page.waitForSelector('#file-select:enabled');
  await page.selectOption('#file-select', { index: 1 });
  await page.click('#start-btn');
  await page.waitForSelector(input + ':enabled', { timeout: 3000 });
  return page;
}

test('未選択では計測せず、390pxでも横にはみ出さない', async t => {
  const p = await open(t, '', 390);
  await p.waitForSelector('#file-select:enabled');
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.ok(await p.isDisabled('#start-btn'));
  assert.ok(await p.isDisabled(input));
  assert.equal(await p.textContent('#timer'), '0.00');
});

test('最後の誤字は完了にせず、修正後の正確率・速度・進捗を確定する', async t => {
  const p = await exercise(t);
  await p.locator(input).pressSequentially('abx');
  assert.ok(await p.isEnabled(input));
  assert.equal(await p.textContent('#progress-text'), '67%');
  assert.ok(await p.isVisible('.typed-incorrect'));
  await p.press(input, 'Backspace');
  await p.press(input, 'Backspace');
  assert.equal(await p.inputValue(input), 'ab');
  await p.press(input, 'c');
  assert.ok(await p.isDisabled(input));
  assert.equal(await p.textContent('#progress-text'), '100%');
  assert.equal(await p.textContent('#correct-chars'), '3');
  assert.equal(await p.textContent('#accuracy-score'), '75%');
  assert.equal(await p.textContent('#error-chars'), '1');
  assert.ok(Number(await p.textContent('#cpm-score')) > 0);
  assert.equal(await p.textContent('#wpm-score'), await p.textContent('#real-time-wpm'));
});

test('IMEの候補選択でEscapeを押してもリセットせず、確定した複数文字を1回だけ採点する', async t => {
  const p = await exercise(t, 'a漢字');
  await p.press(input, 'a');
  await p.dispatchEvent(input, 'compositionstart');
  await p.dispatchEvent(input, 'keydown', { key:'Escape', isComposing:true });
  assert.equal(await p.inputValue(input), 'a');
  await p.evaluate(() => {
    const field = document.querySelector('#text-input');
    field.value = 'a感じ';
    field.dispatchEvent(new InputEvent('input', {isComposing:true}));
  });
  assert.equal(await p.textContent('#input-chars'), '1');
  await p.dispatchEvent(input, 'compositionend', { data:'感じ' });
  await p.waitForSelector('.typed-incorrect', {timeout:2000});
  await p.fill(input, 'a漢字');
  assert.equal(await p.textContent('#error-chars'), '2');
  assert.equal(await p.textContent('#accuracy-score'), '60%');
});

test('改行・全角スペース・補助漢字を区別し、練習中と終了後にやり直せる', async t => {
  const p = await exercise(t, 'あ\r\n　𠮷', 390);
  await p.keyboard.insertText('あ');
  assert.match(await p.innerText('#guide-key-hint'), /Enter/);
  await p.press(input, 'Enter');
  assert.match(await p.innerText('#guide-key-hint'), /全角スペース/);
  await p.keyboard.insertText('　𠮷');
  assert.equal(await p.textContent('#total-chars'), '4');
  assert.equal(await p.textContent('#accuracy-score'), '100%');
  await p.click('#retry-btn');
  assert.equal(await p.inputValue(input), '');
  assert.equal(await p.textContent('#progress-text'), '0%');
  assert.equal(await p.textContent('#mouse-clicks'), '0');
  await p.keyboard.insertText('あ');
  await p.press(input, 'Escape');
  assert.equal(await p.textContent('#input-chars'), '0');
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
});

test('クリックの計測、貼り付け防止、ロック、文字数を超える一括確定', async t => {
  const p = await exercise(t);
  assert.equal(await p.textContent('#mouse-clicks'), '0');
  await p.click(input);
  assert.equal(await p.textContent('#mouse-clicks'), '1');
  assert.ok(await p.locator(input).evaluate(el => !el.dispatchEvent(new Event('paste', {cancelable:true}))));
  assert.ok(await p.locator(input).evaluate(el => !el.dispatchEvent(new Event('drop', {cancelable:true}))));
  await p.fill(input, 'a');
  await p.fill(input, 'xb');
  assert.equal(await p.inputValue(input), 'a');
  await p.fill(input, 'abcd');
  assert.equal(await p.inputValue(input), 'abc');
  assert.ok(await p.isVisible('#score-area'));
});

test('読込失敗時は別の文章を開始せず同じ教材を再試行できる', async t => {
  const p = await open(t);
  let attempts = 0;
  await p.route('**/Practice/*.md', route => route.fulfill(++attempts === 1 ? {status:404} : {body:'abc'}));
  await p.waitForSelector('#file-select:enabled');
  await p.selectOption('#file-select', {index:1});
  await p.click('#start-btn');
  await p.waitForSelector('[role=alert]', {timeout:2000});
  assert.ok(await p.isDisabled(input));
  await p.click('#start-btn');
  await p.waitForSelector(input + ':enabled');
  assert.equal(await p.textContent('#guide-next-char'), 'a');
});

test('キーボードで選択・開始し、実教材から別の教材へ移る', async t => {
  const p = await open(t, '', 390);
  await p.waitForSelector('#file-select:enabled');
  await p.focus('#file-select');
  await p.keyboard.press('ArrowDown');
  assert.equal(await p.inputValue('#file-select'), '01_日田高RGB.md');
  await p.keyboard.press('Tab');
  await p.keyboard.press('Enter');
  await p.waitForSelector(input + ':enabled');
  await p.keyboard.insertText('日田高R');
  assert.equal(await p.textContent('#guide-next-char'), 'G');
  assert.match(await p.textContent('#guide-key-hint'), /Shift \+ G/);
  await p.waitForFunction(() => Number(document.querySelector('#real-time-wpm').textContent) > 0);
  await p.click('#change-btn');
  await p.selectOption('#file-select', {index:2});
  await p.click('#start-btn');
  await p.waitForSelector(input + ':enabled');
  assert.equal(await p.inputValue(input), '');
  assert.equal(await p.textContent('#guide-next-char'), '１');
  assert.equal(await p.textContent('#mouse-clicks'), '0');
});

test('ChromeのIME入力中は未確定のまま、確定後だけ一致した文字にする', {skip: engine !== chromium}, async t => {
  const p = await exercise(t, '漢字。');
  const client = await p.context().newCDPSession(p);
  await client.send('Input.imeSetComposition', { text:'かんじ', selectionStart:3, selectionEnd:3 });
  assert.equal(await p.textContent('#input-chars'), '0');
  assert.ok(await p.isVisible('#ime-indicator'));
  await client.send('Input.insertText', { text:'漢字' });
  await p.waitForFunction(() => document.querySelector('#input-chars').textContent === '2', null, {timeout:2000});
  await p.keyboard.insertText('。');
  assert.equal(await p.textContent('#accuracy-score'), '100%');
});

test('テーマは再読込後も保持し、計測欄は練習中に開閉できる', async t => {
  const p = await exercise(t);
  const theme = await p.getAttribute('body', 'data-theme');
  await p.click('#stats-toggle');
  assert.ok(await p.isHidden('#stats-grid'));
  await p.click('#stats-toggle');
  assert.ok(await p.isVisible('#stats-grid'));
  await p.click('#dark-mode-toggle');
  await p.reload();
  assert.notEqual(await p.getAttribute('body', 'data-theme'), theme);
});

test('収録された全教材で正しく完了し、長文でもカーソルのある見本を表示する', async t => {
  const { readFileSync } = require('node:fs');
  const { join } = require('node:path');
  const p = await open(t, '', 390);
  await p.waitForSelector('#file-select:enabled');
  const directory = join(__dirname, '..', 'Practice');
  const choices = JSON.parse(readFileSync(join(directory, 'files.json'), 'utf8'));
  for (const name of choices) {
    const expected = readFileSync(join(directory, name), 'utf8').replace(/\r\n?/g, '\n').replace(/\n+$/, '').normalize('NFC');
    await p.selectOption('#file-select', name);
    await p.click('#start-btn');
    await p.waitForSelector(input + ':enabled');
    await p.keyboard.insertText(expected.slice(0, -1));
    assert.ok(await p.locator('#typing-container .current-char').evaluate(span => {
      const sample = span.parentElement.getBoundingClientRect();
      const target = span.getBoundingClientRect();
      return sample.top <= target.top && sample.bottom >= target.bottom;
    }), name);
    await p.keyboard.insertText(expected.slice(-1));
    assert.equal(await p.textContent('#total-chars'), String([...expected].length));
    assert.equal(await p.textContent('#accuracy-score'), '100%');
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
    await p.click('#change-btn');
  }
});

test('1分で5文字なら1 WPM、完了後に時計は動かない', async t => {
  const page = await open(t, '', 1280);
  await page.clock.install();
  await page.route('**/Practice/*.md', route => route.fulfill({body:'abcde'}));
  await page.waitForSelector('#file-select:enabled');
  await page.selectOption('#file-select', {index:1});
  await page.click('#start-btn');
  await page.waitForSelector(input + ':enabled');
  await page.clock.fastForward(60_000);
  await page.keyboard.insertText('abcde');
  assert.equal(await page.textContent('#wpm-score'), '1');
  assert.equal(await page.textContent('#cpm-score'), '5');
  const time = await page.textContent('#timer');
  await page.clock.fastForward(1_000);
  assert.equal(await page.textContent('#timer'), time);
});

test('途中の誤字だけを選び、補助漢字・後続の一致部分・誤入力の記録を残す', async t => {
  const p = await exercise(t, '𠮷　あいう。', 390);
  await p.keyboard.insertText('𠮷 あいう');
  assert.equal(await p.textContent('#counts'), '1 / 6 字が一致');
  assert.match(await p.innerText('#input-guide'), /半角空白/);
  assert.match(await p.innerText('#input-guide'), /全角空白/);
  await p.keyboard.press('Tab');
  assert.ok(await p.locator('#select-error').evaluate(el => el === document.activeElement));
  await p.keyboard.press('Enter');
  assert.deepEqual(await p.locator(input).evaluate(el => [el.selectionStart, el.selectionEnd]), [2, 3]);
  await p.keyboard.insertText('　');
  assert.equal(await p.inputValue(input), '𠮷　あいう');
  assert.equal(await p.textContent('#counts'), '5 / 6 字が一致');
  await p.keyboard.insertText('。');
  assert.equal(await p.textContent('#error-chars'), '1');
  assert.equal(await p.textContent('#accuracy-score'), '85.71%');
  await p.click('#retry-btn');
  assert.equal(await p.inputValue(input), '');
  assert.ok(await p.isHidden('#select-error'));
});

test('入力欄を離れた60秒を除き、戻って誤字を直す時間と再挑戦を別々に計測する', async t => {
  const p = await exercise(t, 'し、ち。', 390, true);
  await p.clock.fastForward(15000);
  await p.keyboard.insertText('し,ち。');
  await p.click('#stats-toggle');
  await p.clock.fastForward(60000);
  assert.equal(await p.textContent('#timer'), '15.00');
  assert.ok(await p.isVisible('#pause-notice'));
  await p.click('#select-error');
  await p.clock.fastForward(15000);
  await p.keyboard.insertText('、');
  assert.equal(await p.textContent('#timer'), '30.00');
  assert.equal(await p.textContent('#cpm-score'), '8');
  assert.equal(await p.textContent('#accuracy-score'), '80%');
  await p.click('#retry-btn');
  await p.clock.fastForward(30000);
  await p.keyboard.insertText('し、ち。');
  assert.match(await p.innerText('#comparison'), /0字.*誤入力 -1回/);
  assert.equal(await p.textContent('#accuracy-score'), '100%');
});

test('抜けた読点を挿入し、重複した読点だけを削除して、後続の文字と誤入力1回を保つ', async t => {
  const p = await exercise(t, 'し、ち。');
  await p.keyboard.insertText('しち。');
  await p.keyboard.press('Tab');
  await p.keyboard.press('Enter');
  await p.keyboard.insertText('、');
  assert.equal(await p.inputValue(input), 'し、ち。');
  assert.equal(await p.textContent('#error-chars'), '1');
  await p.click('#retry-btn');
  await p.keyboard.insertText('し、、ち。');
  assert.equal(await p.inputValue(input), 'し、、ち。');
  await p.click('#select-error');
  await p.keyboard.press('Backspace');
  assert.equal(await p.inputValue(input), 'し、ち。');
  assert.equal(await p.textContent('#error-chars'), '1');
  await p.click('#retry-btn');
  await p.keyboard.insertText('し、ち。。');
  assert.equal(await p.textContent('#error-chars'), '1');
  assert.equal(await p.textContent('#accuracy-score'), '80%');
});

test('直した位置を示して部分練習へ進み、全文の前回差・CSVには部分練習や中断した回を入れない', async t => {
  const p = await exercise(t, 'しずかな朝です。\n鳥が鳴き、空が明るくなりました。', 390);
  const line = 'しずかな朝です。\n鳥が鳴き、空が明るくなりました。';
  await p.keyboard.insertText('しず');
  await p.press(input, 'Escape');
  await p.keyboard.insertText(line.replace('、', ','));
  await p.click('#select-error');
  await p.keyboard.insertText('，');
  await p.click('#select-error');
  await p.keyboard.insertText('、');
  assert.equal(await p.textContent('#error-chars'), '2');
  assert.match(await p.textContent('#review'), /14字目.*読点.*2回/);
  assert.equal(await p.textContent('#review mark'), '、');
  await p.click('#practice-part');
  const excerpt = await p.locator('#typing-container span').allTextContents();
  assert.ok(excerpt.length < [...line].length && excerpt.includes('、'));
  await p.keyboard.insertText(excerpt.join('').replaceAll('↵',''));
  assert.match(await p.innerText('#comparison'), /部分練習/);
  await p.click('#retry-btn');
  await p.keyboard.insertText(line);
  assert.match(await p.innerText('#comparison'), /2回目.*誤入力 -2回/);
  assert.ok(await p.isHidden('#practice-part'));
  const [download] = await Promise.all([p.waitForEvent('download'), p.click('#save-practice')]);
  const csv = require('node:fs').readFileSync(await download.path(), 'utf8').trim().split(/\r?\n/);
  assert.equal(csv.length, 3);
  assert.match(csv[0], /正確率.*中断/);
  assert.ok(csv.slice(1).every(row => /^[0-9.,]+$/.test(row)));
  assert.equal(csv[2].split(',')[5], '100');
});

test('初回の短文で複数の綴り、句読点の区別、改行を確認し、23字を完了できる', async t => {
  const p = await open(t, '', 320);
  await p.waitForSelector('#file-select:enabled');
  assert.ok(await p.isVisible('#short-btn'));
  await p.click('#short-btn');
  await p.waitForSelector(input + ':enabled');
  const hint = () => p.textContent('#guide-key-hint');
  assert.match(await hint(), /shi.*si/);
  await p.keyboard.insertText('しずかな朝');
  assert.match(await hint(), /読点/);
  await p.keyboard.insertText('、鳥が鳴く');
  assert.match(await hint(), /句点/);
  await p.keyboard.insertText('。');
  await p.press(input, 'Enter');
  assert.match(await hint(), /cho.*tyo/);
  await p.keyboard.insertText('ちょうが花にとま');
  assert.match(await hint(), /tta.*xtu.*ltu/);
  await p.keyboard.insertText('った。');
  assert.equal(await p.textContent('#correct-chars'), '23');
  assert.equal(await p.textContent('#accuracy-score'), '100%');
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 320);
});

test('IME確定の直後に訂正しても誤りを失わず、変換取消・二重通知・再挑戦は数えない', async t => {
  const p = await exercise(t, 'し、が。');
  const result = await p.locator(input).evaluate(field => {
    const compose = (type, data) => field.dispatchEvent(new CompositionEvent(type, { data }));
    const edit = (value, isComposing) => {
      field.value = value;
      field.dispatchEvent(new InputEvent('input', { isComposing }));
    };
    compose('compositionstart', '');
    edit('shi', true);
    edit('し', true);
    compose('compositionend', 'し');
    edit('し', false);
    compose('compositionstart', '');
    edit('し候補', true);
    edit('し', true);
    compose('compositionend', '');
    compose('compositionstart', '');
    edit('し，', true);
    compose('compositionend', '，');
    // 最終 input の通知がないまま、次の編集を始めた場合。
    const allowed = field.dispatchEvent(new KeyboardEvent('keydown', {key:'Backspace', cancelable:true}));
    if (allowed) edit('し', false);
    return [allowed, document.getElementById('live-errors').textContent, field.value];
  });
  assert.deepEqual(result, [true, '1', 'し']);
  await p.keyboard.insertText('、か\u3099。');
  assert.equal(await p.textContent('#error-chars'), '1');
  await p.click('#retry-btn');
  await p.dispatchEvent(input, 'compositionstart');
  await p.dispatchEvent(input, 'compositionend', {data:''});
  await p.keyboard.press('Escape');
  await p.keyboard.insertText('し、が。');
  assert.equal(await p.textContent('#error-chars'), '0');
});

test('入力欄・タブ・ウィンドウの通知が重なっても中断は一度だけ、終了後は再開しない', async t => {
  const p = await exercise(t, 'abc', 1280, true);
  await p.clock.fastForward(10000);
  await p.press(input, 'a');
  await p.evaluate(() => {
    window.dispatchEvent(new Event('blur'));
    Object.defineProperty(document, 'hidden', {configurable:true, value:true});
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('focus'));
  });
  const stopped = await p.textContent('#timer');
  await p.clock.fastForward(60000);
  assert.equal(await p.textContent('#timer'), stopped);
  await p.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('focus'));
  });
  await p.clock.fastForward(5000);
  await p.keyboard.insertText('bc');
  assert.equal(await p.textContent('#pause-count'), '1');
  const finished = await p.textContent('#timer');
  assert.equal(stopped, '10.00');
  assert.equal(finished, '15.00');
  await p.evaluate(() => window.dispatchEvent(new Event('focus')));
  await p.clock.fastForward(60000);
  assert.equal(await p.textContent('#timer'), finished);
});

test('各位置で1文字を置換・挿入・脱落させても、訂正後は元の全文と誤入力1回だけが残る', async t => {
  const target = '𠮷　し、が。\nチョコA';
  const p = await exercise(t, target);
  const cases = await p.locator(input).evaluate((field, target) => {
    const chars = Array.from(target);
    const results = [];
    for (let i = 0; i < chars.length; i++) {
      for (const op of ['置換','挿入','脱落']) {
        if (op === '脱落' && i === chars.length - 1) continue; // 未入力の末尾
        const copy = [...chars];
        copy.splice(i, op === '挿入' ? 0 : 1, ...(op === '脱落' ? [] : ['※']));
        field.value = copy.join('');
        field.dispatchEvent(new InputEvent('input'));
        document.getElementById('select-error').click();
        field.setRangeText(op === '挿入' ? '' : chars[i]);
        field.dispatchEvent(new InputEvent('input'));
        results.push({ i, op, value:field.value, done:field.disabled, errors:document.getElementById('error-chars').textContent });
        document.getElementById('retry-btn').click();
      }
    }
    return results;
  }, target);
  assert.equal(cases.length, 32);
  for (const result of cases) {
    assert.equal(result.value, target, JSON.stringify(result));
    assert.equal(result.done, true, JSON.stringify(result));
    assert.equal(result.errors, '1', JSON.stringify(result));
  }
});

test('抜けを直した字を部分練習と全文再挑戦後にも別文で試し、比較・CSVを全文に限る', async t => {
  const source = '駅で切手を買った。\n友達に手紙を送る。';
  const p = await exercise(t, source, 390, true);
  const other = p.locator('#try-another');
  await p.clock.fastForward(10000);
  await p.keyboard.insertText(source.replace('っ', ''));
  await p.keyboard.press('Tab');
  await p.clock.fastForward(40000);
  await p.keyboard.press('Enter');
  await p.clock.fastForward(10000);
  await p.keyboard.insertText('っ');
  assert.equal(await p.textContent('#cpm-score'), '57');
  assert.equal(await p.textContent('#error-chars'), '1');
  assert.ok(await other.isVisible());
  assert.match(await other.innerText(), /っ.*別の文.*13字/);
  await p.click('#practice-part');
  await p.clock.fastForward(6000);
  await p.keyboard.insertText('駅で切手を買った。');
  assert.match(await other.innerText(), /っ/);
  await p.click('#retry-btn');
  await p.clock.fastForward(12000);
  await p.keyboard.insertText(source);
  assert.match(await p.innerText('#comparison'), /2回目.*誤入力 -1回/);
  assert.match(await other.innerText(), /っ/);
  await other.press('Enter');
  assert.equal(await p.textContent('#typing-container'), 'あっという間に日が暮れた。');
  assert.equal(await p.textContent('#guide-key-hint'), '');
  assert.equal(await p.textContent('#guide-next-char'), '');
  assert.equal(await p.locator('#typing-container .current-char').count(), 0);
  await p.clock.fastForward(13000);
  await p.keyboard.insertText('あっという間に日が暮れた。');
  assert.equal(await p.textContent('#cpm-score'), '60');
  assert.equal(await p.textContent('#error-chars'), '0');
  assert.match(await p.innerText('#score-title'), /別の文/);
  assert.doesNotMatch(await p.innerText('#comparison'), /前回との差|ポイント|回目/);
  assert.match(await p.innerText('#review'), /っ.*誤入力なし/);
  const [file] = await Promise.all([p.waitForEvent('download'), p.click('#save-practice')]);
  const csv = require('node:fs').readFileSync(await file.path(), 'utf8').trim().split(/\r?\n/);
  assert.deepEqual(csv.slice(1), ['1,20.00,19,1,57,95,1', '2,12.00,19,0,95,100,0']);
  await p.click('#retry-btn');
  assert.equal(await p.inputValue(input), '');
  assert.equal(await p.textContent('#guide-next-char'), '駅');
  await p.clock.fastForward(12000);
  await p.keyboard.insertText(source);
  assert.match(await p.textContent('#comparison'), /3回目.*速さ 0字\/分、誤入力 0回/);
});

test('別文では変換候補と取消を除き、確定した末尾と実際に直した位置を見返せる', async t => {
  const p = await exercise(t, '切手を買った。', 320, true);
  await p.keyboard.insertText('切手を買た。');
  await p.click('#select-error');
  await p.keyboard.insertText('っ');
  await p.click('#try-another');
  const field = p.locator(input);
  await p.clock.fastForward(4000);
  await field.evaluate(el => {
    const compose = (type, data) => el.dispatchEvent(new CompositionEvent(type, { data }));
    const candidate = value => {
      el.value = value;
      el.dispatchEvent(new InputEvent('input', {isComposing:true}));
    };
    compose('compositionstart', '');
    candidate('あつい');
    candidate('暑い');
    candidate('');
    compose('compositionend', '');
    compose('compositionstart', '');
    candidate('あっというまに');
    candidate('あつという間に');
  });
  assert.equal(await p.textContent('#input-chars'), '0');
  assert.equal(await p.textContent('#live-errors'), '0');
  assert.ok(await p.isVisible('#ime-indicator'));
  await field.evaluate(el => {
    el.dispatchEvent(new CompositionEvent('compositionend', {data:el.value}));
    el.dispatchEvent(new InputEvent('input'));
    el.dispatchEvent(new InputEvent('input'));
  });
  assert.equal(await p.textContent('#live-errors'), '1');
  await p.keyboard.press('Tab');
  await p.clock.fastForward(47000);
  await p.keyboard.press('Enter');
  await p.keyboard.insertText('っ');
  await p.clock.fastForward(9000);
  await p.keyboard.insertText('日が');
  await p.keyboard.insertText('暮れた。');
  assert.equal(await p.textContent('#timer'), '13.00');
  assert.equal(await p.textContent('#pause-count'), '1');
  assert.equal(await p.textContent('#cpm-score'), '60');
  assert.equal(await p.textContent('#accuracy-score'), '92.86%');
  assert.equal(await p.textContent('#error-chars'), '1');
  assert.match(await p.innerText('#review'), /っ.*誤入力1回/);
  assert.equal(await p.locator('#review mark').allTextContents().then(a => a.join('')), 'っ');
  assert.equal(await p.textContent('#review .excerpt'), 'あっ｜という間に｜日が｜暮れた。');
  assert.doesNotMatch(await p.innerText('#review'), /あつ|暑い/);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
});

test('結果のTab移動だけで別の文に進め、途中で再挑戦しても初回と混ぜず、同じ候補を出さない', async t => {
  const p = await exercise(t, '会場に着いた。\n切符をしまった。', 320, true);
  await p.keyboard.insertText('会場に着いた。\n切符をしまた。');
  await p.keyboard.press('Tab');
  await p.keyboard.press('Enter');
  await p.clock.fastForward(15000);
  await p.keyboard.insertText('っ');
  for (const id of ['retry-btn', 'practice-part', 'try-another', 'save-practice']) {
    await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(() => document.activeElement.id), id);
  }
  await p.keyboard.press('Shift+Tab');
  await p.keyboard.press('Enter');
  const first = await p.textContent('#typing-container');
  assert.ok(first.includes('っ'));
  await p.keyboard.insertText('あつ');
  await p.keyboard.press('Escape');
  assert.equal(await p.textContent('#live-errors'), '0');
  assert.equal(await p.textContent('#typing-container'), first);
  await p.clock.fastForward(13000);
  await p.keyboard.insertText(first);
  assert.match(await p.innerText('#score-title'), /再挑戦/);
  assert.equal(await p.textContent('#review .excerpt'), first);
  await p.keyboard.press('Tab');
  await p.keyboard.press('Tab');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'try-another');
  await p.keyboard.press('Enter');
  const second = await p.textContent('#typing-container');
  assert.ok(second.includes('っ'));
  assert.notEqual(second, first);
  await p.clock.fastForward(12000);
  await p.keyboard.insertText(second);
  assert.doesNotMatch(await p.innerText('#score-title'), /再挑戦/);
  assert.ok(await p.isHidden('#try-another'));
});

test('例文集にない字も見本の語を使って別文で確認し、教材変更で混ぜない', async t => {
  const source = '測定の前に、時計を合わせる。';
  const p = await exercise(t, source, 390, true);
  await p.keyboard.insertText(source.replace('測', '側'));
  await p.click('#select-error');
  await p.clock.fastForward(30000);
  await p.keyboard.insertText('測');
  assert.ok(await p.isVisible('#try-another'));
  assert.match(await p.innerText('#try-another'), /測/);
  await p.click('#try-another');
  const other = await p.textContent('#typing-container');
  assert.ok(other.includes('測定') && !other.includes('側') && !source.includes(other));
  await p.clock.fastForward(10000);
  await p.keyboard.insertText(other);
  assert.ok(await p.isHidden('#try-another'));
  await p.click('#change-btn');
  await p.selectOption('#file-select', {index:2});
  await p.click('#start-btn');
  await p.waitForSelector(input + ':enabled');
  await p.clock.fastForward(30000);
  await p.keyboard.insertText(source);
  assert.doesNotMatch(await p.innerText('#comparison'), /回目/);
  assert.doesNotMatch(await p.innerText('#try-another'), /測/);
});

test('別文で直した読点を次に選べる。練習した拗音の結果と読点の誤りを区別する', async t => {
  const p = await exercise(t, '山のちょう上へ行く。', 390, true);
  await p.keyboard.insertText('山のちう上へ行く。');
  await p.click('#select-error');
  await p.clock.fastForward(14000);
  await p.keyboard.insertText('ょ');
  await p.click('#try-another');
  const check = await p.textContent('#typing-container');
  assert.ok(check.includes('ょ') && check.includes('、'));
  await p.keyboard.insertText(check.replace('、', '，'));
  await p.click('#select-error');
  await p.clock.fastForward(12000);
  await p.keyboard.insertText('、');
  assert.equal(await p.textContent('#error-chars'), '1');
  assert.match(await p.innerText('#review'), /「ょ」.*誤入力なし.*6字目.*読点/);
  assert.match(await p.innerText('#try-another'), /読点/);
  await p.click('#try-another');
  const next = await p.textContent('#typing-container');
  assert.notEqual(next, check);
  assert.ok(next.includes('、'));
  await p.clock.fastForward(15000);
  await p.keyboard.insertText(next);
  assert.equal(await p.textContent('#error-chars'), '0');
  assert.match(await p.innerText('#review'), /読点.*誤入力なし/);
});
