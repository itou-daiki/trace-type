// 静的サーバーを起動し、Playwright が使える環境で node --test tests/classroom.cjs
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const { readFileSync } = require('node:fs');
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
    if (!(field instanceof HTMLTextAreaElement)) throw new Error('入力欄がありません');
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
  const p = await exercise(t, '漢字。', 320);
  const top = (await p.locator(input).boundingBox()).y;
  const client = await p.context().newCDPSession(p);
  await client.send('Input.imeSetComposition', { text:'かんじ', selectionStart:3, selectionEnd:3 });
  await p.click('[data-dit-theme-toggle]');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'text-input');
  assert.equal(await p.inputValue(input), 'かんじ');
  assert.equal(await p.textContent('#input-chars'), '0');
  assert.ok(await p.isVisible('#ime-indicator'));
  assert.ok(await p.isHidden('#guide-next-char'));
  assert.equal((await p.locator(input).boundingBox()).y, top);
  await client.send('Input.insertText', { text:'漢字' });
  await p.waitForFunction(() => document.querySelector('#input-chars').textContent === '2', null, {timeout:2000});
  await p.keyboard.insertText('。');
  assert.equal(await p.textContent('#accuracy-score'), '100%');
});

test('テーマは再読込後も保持し、計測欄は練習中に開閉できる', async t => {
  const p = await exercise(t);
  const theme = await p.getAttribute('html', 'data-theme');
  await p.click('#stats-toggle');
  assert.ok(await p.isHidden('#stats-grid'));
  await p.click('#stats-toggle');
  assert.ok(await p.isVisible('#stats-grid'));
  await p.focus(input);
  await p.keyboard.press('a');
  await p.click('[data-dit-theme-toggle]');
  await p.keyboard.press('b');
  assert.equal(await p.inputValue(input), 'ab');
  await p.reload();
  assert.notEqual(await p.getAttribute('html', 'data-theme'), theme);
});

test('収録された全教材で正しく完了し、長文でもカーソルのある見本を表示する', async t => {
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
    Reflect.deleteProperty(document, 'hidden');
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

const passage = 'ぎゅっと、手をつなぐ。\n　雲が動く。';

async function correct(p, replacement) {
  await p.keyboard.press('Tab');
  await p.keyboard.press('Enter');
  if (replacement) await p.keyboard.insertText(replacement);
  else await p.keyboard.press('Backspace');
}

test('複合訂正：小書きの抜けと読点を別々に数え、以降の空白や濁点を残す', async t => {
  const p = await exercise(t, passage, 320, true);
  await p.clock.fastForward(8100);
  await p.keyboard.insertText('き\u3099っと，手をつなぐ。\n　雲が動く。');
  assert.equal(await p.textContent('#live-errors'), '2');
  assert.deepEqual(await p.locator('#typing-container .typed-incorrect').allTextContents(), ['ゅ','、']);
  assert.match(await p.textContent('#select-error'), /抜け/);
  await correct(p, 'ゅ');
  assert.equal(await p.inputValue(input), passage.replace('、','，'));
  await correct(p, '，');
  await p.clock.fastForward(8600);
  await correct(p, '、');
  assert.equal(await p.inputValue(input), passage);
  assert.equal(await p.textContent('#timer'), '16.70');
  assert.equal(await p.textContent('#error-chars'), '3');
  assert.equal(await p.textContent('#accuracy-score'), '85.71%');
  assert.match(await p.textContent('#review'), /5字目.*2回/);
});

test('複合訂正：誤字を同じ字で再確定した回だけ加算し、取消や二重通知は除く', async t => {
  const p = await exercise(t, 'かぎ。');
  await p.keyboard.insertText('かき。');
  await correct(p, 'き');
  assert.equal(await p.textContent('#live-errors'), '2');
  for (const data of ['', 'き']) {
    await p.click('#select-error');
    await p.locator(input).evaluate((el, data) => {
      el.dispatchEvent(new CompositionEvent('compositionstart'));
      el.value = 'か候補。';
      el.dispatchEvent(new InputEvent('input', {isComposing:true}));
      el.value = 'かき。';
      el.dispatchEvent(new CompositionEvent('compositionend', {data}));
      el.dispatchEvent(new InputEvent('input'));
      el.dispatchEvent(new InputEvent('input'));
    }, data);
    assert.equal(await p.textContent('#live-errors'), data ? '3' : '2');
  }
  await correct(p, 'き\u3099');
  assert.equal(await p.textContent('#error-chars'), '3');
});

test('複合訂正：位置ずれを残したまま続けて確定しても余分・置換・抜けの3箇所だけ', async t => {
  const p = await exercise(t, '𠮷田駅で電車を待つ。\n　ゆっくり歩く。');
  for (const s of ['𠮷※田駅で','電車を持つ。','\n　ゆくり歩く。']) await p.keyboard.insertText(s);
  assert.equal(await p.textContent('#live-errors'), '3');
  assert.match(await p.textContent('#select-error'), /余分/);
  await correct(p, '');
  await correct(p, '待');
  await correct(p, 'っ');
  assert.equal(await p.textContent('#error-chars'), '3');
  assert.equal(await p.inputValue(input), '𠮷田駅で電車を待つ。\n　ゆっくり歩く。');
});

test('長文往復：320pxの途中訂正で見本・入力欄が同時に見え、教材選択から復帰できる', async t => {
  const text = '空に光が差し込んだ。\n　'.repeat(90) + '終わり。';
  const p = await exercise(t, text, 320, true);
  await p.setViewportSize({width:320,height:568});
  await p.clock.fastForward(17000);
  await p.keyboard.insertText(text.slice(0,620) + '※' + text.slice(621,680));
  const visible = () => p.evaluate(() => ['#typing-container .typed-incorrect, #typing-container .current-char','#text-input'].every(sel => {
    const r = document.querySelector(sel)?.getBoundingClientRect();
    return r && r.top >= 0 && r.bottom <= innerHeight;
  }));
  assert.ok(await visible());
  await p.keyboard.press('Tab');
  await p.clock.fastForward(42000);
  await p.keyboard.press('Enter');
  assert.ok(await visible());
  await p.keyboard.insertText(text[620]);
  assert.ok(await visible());
  await p.click('#change-btn');
  await p.clock.fastForward(30000);
  assert.ok(await p.isVisible('#resume-btn'));
  await p.selectOption('#file-select',{index:2});
  await p.click('#resume-btn');
  assert.equal(await p.inputValue(input), text.slice(0,680));
  assert.equal(await p.inputValue('#file-select'), '01_日田高RGB.md');
  assert.ok(await visible());
  await p.clock.fastForward(13000);
  await p.keyboard.insertText(text.slice(680));
  assert.equal(await p.textContent('#timer'), '30.00');
  assert.equal(await p.textContent('#pause-count'), '2');
  assert.equal(await p.textContent('#error-chars'), '1');
});

test('保存精度：表示秒数から速さを再計算でき、直近の全文の記録だけを並べる', async t => {
  const p = await exercise(t, passage, 320, true);
  for (const ms of [18152, 12000, 15000]) {
    if (ms !== 18152) await p.click('#retry-btn');
    await p.clock.fastForward(ms);
    await p.keyboard.insertText(ms === 12000 ? passage.replace('手','目') : passage);
    if (ms === 12000) await correct(p,'手');
  }
  const [download] = await Promise.all([p.waitForEvent('download'),p.click('#save-practice')]);
  const rows = readFileSync(await download.path(),'utf8').trim().split(/\r?\n/).slice(1);
  assert.deepEqual(rows, ['1,18.15,18,0,60,100,0','2,12.00,18,1,90,94.74,1','3,15.00,18,0,72,100,0']);
  assert.equal(await p.locator('#recent tbody tr').count(), 3);
  assert.match(await p.innerText('#recent'), /94.74%/);
  await p.click('#try-another');
  await p.keyboard.insertText((await p.textContent('#typing-container')).replaceAll('↵',''));
  assert.ok(await p.isHidden('#recent'));
  await p.click('#change-btn');
  await p.selectOption('#file-select',{index:2});
  await p.click('#start-btn');
  await p.waitForSelector(input + ':enabled');
  await p.keyboard.insertText(passage);
  assert.ok(await p.isHidden('#recent'));
  assert.doesNotMatch(await p.innerText('#comparison'),/回目/);
});

test('教材の見通し：選択中の文字数と冒頭だけを出し、遅く届いた前の教材で上書きしない', async t => {
  const p = await open(t, '', 320);
  let release = () => {};
  const gate = new Promise(resolve => { release = () => resolve(undefined); });
  t.after(release);
  await p.route('**/Practice/*.md', async route => {
    const slow = route.request().url().includes('/01_');
    if (slow) await gate;
    await route.fulfill({body:slow ? '誤った候補。' : '　雪が降る。\r\n𠮷田駅へ。\n'});
  });
  await p.focus('#file-select');
  const arrived = p.waitForResponse(r => r.url().includes('/01_'), {timeout:5000});
  await p.keyboard.press('ArrowDown');
  await p.keyboard.press('ArrowDown');
  await p.waitForSelector('#preview:not(:empty)', {timeout:3000});
  release();
  await (await arrived).finished();
  assert.match(await p.innerText('#preview'), /12字.*2行.*雪が降る/);
  assert.equal(await p.textContent('#timer'), '0.00');
  await p.keyboard.press('Tab');
  await p.keyboard.press('Enter');
  await p.waitForSelector(input + ':enabled');
  assert.equal(await p.locator('#typing-container span').count(), 12);
});

test('複合訂正：抜けた場所に誤字を入れた試行も数える', async t => {
  const p = await exercise(t, 'しゃべる。');
  await p.keyboard.insertText('しべる。');
  await correct(p,'や');
  assert.equal(await p.textContent('#live-errors'), '2');
  await correct(p,'ゃ');
  assert.equal(await p.textContent('#error-chars'), '2');
  assert.match(await p.textContent('#review'), /2字目.*2回/);
});

test('キーだけで短文の開始・休止・復帰・誤字修正・再挑戦まで進める', async t => {
  const p = await open(t, '', 390);
  await p.waitForSelector('#file-select:enabled');
  const key = k => p.keyboard.press(k);
  const active = () => p.evaluate(() => document.activeElement?.id);
  for (let i = 0; i < 6 && await active() !== 'file-select'; i++) await key('Tab');
  assert.equal(await active(), 'file-select');
  await key('Shift+Tab');
  assert.equal(await active(), 'short-btn');
  await key('Enter');
  await p.waitForSelector(input + ':enabled');
  await p.keyboard.insertText('しずかな朝');
  for (const id of ['typing-container','restart-btn','change-btn']) {
    await key('Shift+Tab');
    assert.equal(await active(), id);
  }
  await key('Shift+Tab');
  assert.equal(await active(), 'dark-mode-toggle');
  await key('Space');
  assert.ok(await p.isVisible('#pause-notice'));
  assert.equal(await p.inputValue(input), 'しずかな朝');
  await key('Tab');
  assert.equal(await active(), 'change-btn');
  await key('Enter');
  assert.equal(await active(), 'resume-btn');
  await key('Enter');
  assert.equal(await active(), 'text-input');
  await p.keyboard.insertText('、鳥が鳴く。');
  await key('Enter');
  await p.keyboard.insertText('ちょうが花にとまつた。');
  await correct(p,'っ');
  assert.equal(await p.textContent('#pause-count'), '2');
  assert.equal(await p.textContent('#error-chars'), '1');
  await key('Tab');
  await key('Enter');
  assert.equal(await active(), 'text-input');
  assert.equal(await p.inputValue(input), '');
});

test('長文往復：訂正する行と、訂正後に入力を続ける末尾が入力欄内に収まる', async t => {
  const p = await exercise(t, '朝。\n'.repeat(90) + '終', 320);
  const field = p.locator(input);
  await p.keyboard.insertText('朝。\n'.repeat(50) + '昼。\n' + '朝。\n'.repeat(30));
  await p.keyboard.press('Tab');
  await p.keyboard.press('Enter');
  const position = () => field.evaluate(el => {
    const style = getComputedStyle(el);
    const y = parseFloat(style.paddingTop) + 50 * parseFloat(style.lineHeight) - el.scrollTop;
    return {visible:y >= -1 && y + parseFloat(style.lineHeight) <= el.clientHeight + 1,
      tail:el.scrollHeight - el.clientHeight - el.scrollTop};
  });
  assert.ok((await position()).visible);
  await p.keyboard.insertText('朝');
  assert.ok((await position()).tail <= 1);
});

test('長い未確定候補：確定通知が入力より先でも、取消と確定前の訂正を誤入力にしない', async t => {
  const line = '　学校で地球の温暖化について話し合った。\n発表は、金曜日。';
  const p = await exercise(t, line, 390, true);
  await p.clock.fastForward(9000);
  await p.locator(input).evaluate((field, line) => {
    const compose = (type, data) => field.dispatchEvent(new CompositionEvent(type, {data}));
    const input = (value, isComposing) => {
      field.value = value;
      field.dispatchEvent(new InputEvent('input', {isComposing}));
    };
    compose('compositionstart','');
    input('　がっこおでちきゅうのおんだんかについて', true);
    input('　学校で地球の温暖化に就いて', true);
    input('', true);
    compose('compositionend','');
    compose('compositionstart','');
    input('　学校で地球の温暖化に就いてはなしあった。',true);
    const final = line.split('\n')[0];
    compose('compositionend',final);
    field.dispatchEvent(new InputEvent('beforeinput',{inputType:'insertText',data:final}));
    input(final,false);
    input(final,false);
  }, line);
  assert.equal(await p.textContent('#live-errors'), '0');
  assert.equal(await p.textContent('#guide-next-char'), '↵');
  await p.keyboard.press('Enter');
  await p.keyboard.insertText('発表は、金曜日。');
  assert.equal(await p.textContent('#accuracy-score'), '100%');
});

test('見本を読み返してTabで復帰したら、次の位置と入力欄を一緒に見られる', async t => {
  const p = await exercise(t, '通学路には、白い花が咲いている。\n'.repeat(54), 390, true);
  await p.clock.fastForward(16000);
  await p.keyboard.insertText('通学路には、白い花が咲いている。\n'.repeat(25));
  await p.keyboard.press('Shift+Tab');
  await p.locator('#typing-container').evaluate(el => { el.scrollTop = 0; });
  await p.locator(input).evaluate(el => { el.scrollTop = 0; });
  await p.clock.fastForward(32000);
  await p.keyboard.press('Tab');
  assert.ok(await p.locator('#typing-container .current-char').evaluate(el => {
    const next = el.getBoundingClientRect(), sample = el.parentElement.getBoundingClientRect();
    return sample.top <= next.top && sample.bottom >= next.bottom;
  }));
  assert.equal(await p.textContent('#timer'), '16.00');
  assert.equal(await p.evaluate(() => document.activeElement?.id), 'text-input');
  const tail = () => p.locator(input).evaluate(el => el.scrollHeight - el.clientHeight - el.scrollTop);
  assert.ok(await tail() <= 1);
  await p.setViewportSize({width:320,height:568});
  await p.clock.runFor(60);
  assert.ok(await tail() <= 1);
  await p.keyboard.insertText('通学路には、白い花が咲いている。\n'.repeat(4));
  assert.ok(await tail() <= 1);
});

test('次の位置と小さい仮名を示し、変換中・訂正中・別文ではキーを教えない', async t => {
  const p = await exercise(t, 'ちょうど、雨がやんだ。\n空を見る。', 320);
  assert.deepEqual(await p.locator('#typing-container [aria-current="true"]').allTextContents(), ['ち']);
  assert.match(await p.innerText('#guide-key-hint'), /cho.*tyo/);
  const keys = p.locator('#keyboard .lit');
  assert.deepEqual((await keys.allTextContents()).sort(), ['C', 'H', 'O']);
  await p.dispatchEvent(input, 'compositionstart');
  assert.ok(await p.isHidden('#keyboard'));
  await p.dispatchEvent(input, 'compositionend', { data:'' });
  await p.keyboard.insertText('ちようど、雨がやんだ。\n空を見る。');
  assert.ok(await p.isHidden('#keyboard'));
  assert.equal(await p.textContent('#typing-container [aria-current="true"]'), 'ょ');
  assert.match(await p.innerText('#input-guide'), /小さい/);
  await correct(p, 'ょ');
  assert.ok(await p.isVisible('#review mark'));
  await p.click('#practice-part');
  assert.equal(await p.textContent('#typing-container .practice-target'), 'ょ');
  await p.keyboard.insertText((await p.locator('#typing-container span').allTextContents()).join(''));
  await p.click('#try-another');
  assert.ok(await p.isHidden('#keyboard'));
  assert.equal(await p.locator('#typing-container [aria-current]').count(), 0);
});

test('全文の前回差を指標ごとに表示し、別文や部分練習に持ち越さない', async t => {
  const p = await exercise(t, '今日は雨。\n明日は晴れ。', 390, true);
  await p.clock.fastForward(24000);
  await p.keyboard.insertText('今日は雨。\n明日は晴れ。');
  await p.click('#retry-btn');
  await p.clock.fastForward(12000);
  await p.keyboard.insertText('今日は雪。\n明日は晴れ。');
  await correct(p, '雨');
  assert.equal(await p.locator('[data-delta]').count(), 3);
  assert.match(await p.textContent('[data-delta="speed"]'), /\+30/);
  assert.match(await p.textContent('[data-delta="errors"]'), /\+1回/);
  assert.match(await p.textContent('[data-delta="accuracy"]'), /-7.69/);
  assert.equal(await p.evaluate(() => window.scrollY), 0);
  await p.click('#practice-part');
  await p.keyboard.insertText('今日は雨。');
  assert.equal(await p.locator('[data-delta]:visible').count(), 0);
  assert.match(await p.innerText('#comparison'), /部分練習/);
});

test('確定と同時に速さを更新し、促音の訂正時も小さい文字と分かる', async t => {
  const p = await exercise(t, '青空に、ぱっと花が咲く。', 390, true);
  await p.clock.fastForward(6000);
  await p.keyboard.insertText('青空に');
  assert.equal(await p.textContent('#live-cpm'), '30');
  await p.keyboard.insertText('、ぱつと花が咲く。');
  assert.match(await p.innerText('#input-guide'), /小さい/);
  await correct(p, 'っ');
  assert.match(await p.innerText('#review'), /小さい「っ」/);
});

test('長文の結果から直した位置を開き、再挑戦では印を消す', async t => {
  const left = '雪がとけました。\n'.repeat(45);
  const p = await exercise(t, left + 'ちょっと、休もう。\n' + left + '春。', 390);
  await p.keyboard.insertText(left + 'ちよっと，休もう。\n' + left + '春。');
  await correct(p, 'ょ');
  await correct(p, '、');
  await p.click('#show-text');
  const repairs = p.locator('#typing-container .repaired');
  assert.deepEqual(await repairs.allTextContents(), ['ょ', '、']);
  assert.ok(await repairs.first().evaluate(el => {
    const sample = el.parentElement.getBoundingClientRect(), mark = el.getBoundingClientRect();
    return mark.top >= sample.top && mark.bottom <= sample.bottom;
  }));
  assert.ok(await p.locator(input).evaluate(el => el.scrollTop > 0 &&
    el.scrollTop + el.clientHeight < el.scrollHeight));
  await p.click('#retry-btn');
  assert.equal(await repairs.count(), 0);
  assert.ok(await p.isHidden('#repair-label'));
});

test('続けて訂正：途中を直したら末尾の誤字をBackspace一回で消せる', async t => {
  const line = '朝の空は、青く澄んだ。\nちょっと歩こう。';
  const p = await exercise(t, line, 390, true);
  await p.clock.fastForward(18000);
  await p.keyboard.insertText(line.replace('空', '雲').replace(/。$/, '．'));
  await correct(p, '空');
  assert.equal(await p.textContent('#typing-container [aria-current]'), '。');
  await p.keyboard.press('Backspace');
  assert.equal(await p.inputValue(input), line.slice(0, -1));
  await p.clock.fastForward(2000);
  await p.keyboard.insertText('。');
  assert.equal(await p.textContent('#timer'), '20.00');
  assert.equal(await p.textContent('#pause-count'), '1');
  assert.equal(await p.textContent('#error-chars'), '2');
});

test('続けて訂正：離れた行の抜けと余分な字に移り、後ろの文を残す', async t => {
  const gap = '𠮷野の森で。\n'.repeat(22);
  const line = '朝。\n' + gap + 'ゆっくり、歩こう。\n春の空。';
  const p = await exercise(t, line, 320);
  const field = p.locator(input);
  const range = () => field.evaluate(el => [el.selectionStart, el.selectionEnd]);
  await p.keyboard.insertText(line.replace('朝', '昼').replace('っ', '').replace('歩', '※歩'));
  await correct(p, '朝');
  const missing = line.indexOf('っ');
  assert.deepEqual(await range(), [missing, missing]);
  assert.ok(await field.evaluate(el => el.scrollTop > 0));
  await p.keyboard.insertText('っ');
  assert.deepEqual(await range(), [line.indexOf('歩'), line.indexOf('歩') + 1]);
  await p.keyboard.press('Backspace');
  assert.equal(await p.inputValue(input), line);
  assert.equal(await p.textContent('#error-chars'), '3');
});

test('続けて訂正：変換中は訂正先を変えず、確定後に次の誤字を選ぶ', {skip: engine !== chromium}, async t => {
  const p = await exercise(t, '雨の後、虹が出た。', 390);
  await p.keyboard.insertText('飴の後、虫が出た。');
  await p.keyboard.press('Tab');
  await p.keyboard.press('Enter');
  const client = await p.context().newCDPSession(p);
  await client.send('Input.imeSetComposition', {text:'あめ', selectionStart:2, selectionEnd:2});
  assert.ok(await p.isVisible('#ime-indicator'));
  const target = '#typing-container [aria-current]';
  assert.equal(await p.textContent(target), '雨');
  await client.send('Input.insertText', {text:'雨'});
  await p.locator(target).filter({hasText:'虹'}).waitFor();
  assert.equal(await p.locator(input).evaluate(el => el.value.slice(el.selectionStart, el.selectionEnd)), '虫');
  await p.keyboard.insertText('虹');
  assert.equal(await p.textContent('#error-chars'), '2');
  assert.equal(await p.textContent('#pause-count'), '1');
});

test('全文の比較：部分練習後にも元の回数・字数と記録を読み返せる', async t => {
  const line = '木の下で、休もう。\n風が吹く。';
  const p = await exercise(t, line, 390, true);
  const rows = p.locator('#recent tbody tr');
  for (const round of [1, 2]) {
    await p.clock.fastForward(round === 1 ? 20000 : 15000);
    await p.keyboard.insertText(line.replace('木', '本'));
    await correct(p, '木');
    assert.match(await p.innerText('#score-title'), new RegExp('全文.*' + round + '回目'));
    await p.click('#practice-part');
    await p.clock.fastForward(3000);
    await p.keyboard.insertText('木の下で、休もう。');
    assert.match(await p.innerText('#score-title'), /部分練習/);
    assert.equal(await p.locator('[data-delta]').count(), 0);
    assert.ok(await p.isVisible('#recent'));
    assert.match(await p.innerText('#history-title'), /全文の記録/);
    assert.equal(await p.innerText('#history-range'), line.length + '字・直近' + round + '回');
    assert.equal(await rows.count(), round);
    assert.equal(await rows.last().locator('td').first().innerText(), round === 1 ? '45' : '60');
    if (round === 1) await p.click('#retry-btn');
  }
  const [download] = await Promise.all([p.waitForEvent('download'), p.click('#save-practice')]);
  assert.deepEqual(readFileSync(await download.path(), 'utf8').trim().split(/\r?\n/).slice(1),
    ['1,20.00,15,1,45,93.75,1', '2,15.00,15,1,60,93.75,1']);
});

test('共通ヘッダー：制作リンクは上下に一つずつ。320pxでもロゴは左端、切替は右端', async t => {
  const p = await open(t, '', 320);
  const toggle = p.getByRole('button', { name:'ダークモード', exact:true });
  assert.equal(await p.locator('[data-dit-logo]').count(), 1);
  assert.equal(await p.locator('header [data-dit-logo]').getAttribute('href'), 'https://dit-lab.jp/');
  assert.equal(await p.locator('[data-dit-logo] img').getAttribute('src'), 'dit-lab.svg');
  assert.equal(await p.locator('[data-dit-credit]').count(), 2);
  for (const zone of ['header', 'footer']) {
    const credit = p.locator(zone + ' [data-dit-credit="' + zone + '"]');
    assert.equal(await credit.innerText(), 'Created by Dit-Lab,(Daiki ITO)');
    assert.equal(await credit.getAttribute('href'), 'https://dit-lab.jp/profile/');
  }
  assert.equal(await toggle.count(), 1);
  for (const width of [320, 390, 1280]) {
    await p.setViewportSize({width, height:844});
    const rect = selector => p.locator(selector).boundingBox();
    const head = await rect('header'), logo = await rect('[data-dit-logo]');
    const credit = await rect('header [data-dit-credit]'), title = await rect('h1');
    const audio = await rect('#sound-toggle'), theme = await toggle.boundingBox();
    assert.ok((await rect('#file-select')).height >= 44);
    assert.ok(credit.height <= 19, '制作リンクが1行に収まる');
    assert.deepEqual([logo.width, logo.height, theme.width, theme.height], [44,44,44,44]);
    assert.equal(logo.x, head.x);
    assert.ok(logo.x + logo.width <= title.x && title.y + title.height <= credit.y + 1);
    assert.ok(credit.x + credit.width <= audio.x && audio.x + audio.width <= theme.x);
    assert.ok(Math.abs(theme.x + theme.width - head.x - head.width) < 1);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
  }
  await p.emulateMedia({media:'print'});
  assert.equal(await p.locator('[data-dit-logo]:visible,[data-dit-credit]:visible,[data-dit-theme-toggle]:visible').count(), 0);
});

test('共通配色：未選択時はOSに追従し、キーで一度切り替えると再読込後も選択を維持', async t => {
  const p = await open(t);
  const toggle = p.locator('[data-dit-theme-toggle]');
  for (const colorScheme of /** @type {const} */ (['light','dark'])) {
    await p.emulateMedia({colorScheme});
    await p.waitForSelector('html[data-theme=' + colorScheme + ']', { timeout:3000 });
    assert.equal(await toggle.getAttribute('aria-pressed'), String(colorScheme === 'dark'));
  }
  assert.equal(await p.evaluate(() => localStorage.getItem('dit-lab-theme')), null);
  await p.reload();
  await p.waitForSelector('#file-select:enabled');
  for (const selector of ['[data-dit-logo]', '[data-dit-credit="header"]', '#sound-toggle', '[data-dit-theme-toggle]']) {
    await p.keyboard.press('Tab');
    assert.ok(await p.locator(selector).evaluate(el => el === document.activeElement), selector);
  }
  await p.keyboard.press('Space');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  assert.equal(await p.evaluate(() => localStorage.getItem('dit-lab-theme')), 'light');
  await p.reload();
  assert.equal(await p.getAttribute('html','data-theme'), 'light');
  await p.emulateMedia({colorScheme:'light'});
  await p.emulateMedia({colorScheme:'dark'});
  assert.equal(await p.getAttribute('html','data-theme'), 'light');
});

test('共通配色：旧設定を引き継ぎ、共通の明示設定を優先。保存不可でも切替可能', async t => {
  const p = await open(t);
  await p.emulateMedia({colorScheme:'light'});
  await p.evaluate(() => localStorage.setItem('theme','dark'));
  await p.reload();
  assert.equal(await p.getAttribute('html','data-theme'), 'dark');
  assert.equal(await p.evaluate(() => localStorage.getItem('dit-lab-theme')), 'dark');
  await p.evaluate(() => localStorage.setItem('dit-lab-theme','light'));
  await p.reload();
  assert.equal(await p.getAttribute('html','data-theme'), 'light');
  await p.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('Blocked','SecurityError'); }
  }));
  await p.reload();
  await p.click('[data-dit-theme-toggle]');
  assert.equal(await p.getAttribute('html','data-theme'), 'dark');
  await p.reload();
  assert.equal(await p.getAttribute('html','data-theme'), 'light');
});

test('入力中の配色と入力音：クリックで入力位置・選択範囲・中断回数を変えない', async t => {
  const p = await exercise(t,'ゆっくり、歩こう。',390,true);
  await p.clock.fastForward(4000);
  assert.equal(await p.locator('[data-dit-theme-toggle]').count(),1);
  await p.keyboard.insertText('ゆっくり');
  const focus = () => p.evaluate(() => document.activeElement?.id);
  await p.click('[data-dit-theme-toggle]');
  assert.equal(await focus(),'text-input');
  await p.keyboard.insertText('，歩こう。');
  await p.keyboard.press('Tab');
  await p.keyboard.press('Enter');
  for (const selector of ['#sound-toggle','#sound-toggle','[data-dit-theme-toggle]']) {
    await p.click(selector);
    assert.equal(await focus(),'text-input');
    assert.equal(await p.locator(input).evaluate(el => el.value.slice(el.selectionStart,el.selectionEnd)), '，');
  }
  await p.clock.fastForward(6000);
  assert.equal(await p.textContent('#mouse-clicks'), '0');
  await p.keyboard.insertText('、');
  assert.equal(await p.textContent('#timer'), '10.00');
  assert.equal(await p.textContent('#error-chars'), '1');
  assert.equal(await p.textContent('#pause-count'), '1');
  await p.click('[data-dit-theme-toggle]');
  assert.ok(await p.isVisible('#score-area'));
});
