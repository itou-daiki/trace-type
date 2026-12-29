// 静的サーバーを起動し、Playwright が使える環境で node --test tests/classroom.cjs
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
let browser;
before(async () => { browser = await chromium.launch(); });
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

async function exercise(t, text = 'abc', width = 1280) {
  const page = await open(t, '', width);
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

test('ChromeのIME入力中は未確定のまま、確定後だけ一致した文字にする', async t => {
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
