const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const { readFile } = require('node:fs/promises');

test('同じ教材で２回練習した記録', async t => {
    const base = process.env.LESSON_URL || process.env.BASE_URL || 'http://127.0.0.1:19022/';
    const browser = await (process.env.BROWSER === 'webkit' ? webkit : chromium).launch();
    const p = await browser.newPage({viewport:{width:390,height:844}});
    const errors = [];
    p.on('pageerror',error=>errors.push(error.message));
    t.after(async()=>{ await browser.close(); assert.deepEqual(errors,[]); });
    p.setDefaultTimeout(12000);
    await p.goto(base);
    async function download(selector) {
        const [file] = await Promise.all([p.waitForEvent('download'),p.click(selector)]);
        return readFile(await file.path(),'utf8');
    }
    await p.route('**/Practice/*.md',route=>route.fulfill({body:'abc',contentType:'text/plain;charset=utf-8'}));
    await p.waitForSelector('#file-select:enabled');
    await p.selectOption('#file-select',{index:1});
    await p.click('#start-btn');
    const input = p.locator('#text-input');
    await input.pressSequentially('abx');
    await input.press('Backspace');
    await input.press('c');
    await p.click('#retry-btn');
    await input.pressSequentially('abc');
    assert.match(await p.innerText('#comparison'),/2回目.*誤入力 -1回/);
    const csv=(await download('#save-practice')).trim().split(/\r?\n/);
    assert.equal(csv.length,3);
    assert.equal(csv[1].split(',')[3],'1');
    assert.equal(csv[2].split(',')[3],'0');
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
});
