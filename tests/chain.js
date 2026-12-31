// 連跳：一跳一跳、不能一次到底、中途收手、悔棋、練習題（含動畫）。用法：node tests/chain.js
const { chromium } = require('playwright'), A = require('node:assert');
(async () => {
  const br = await chromium.launch();
  for (const mode of ['two', 'ai']) for (const reducedMotion of ['reduce', 'no-preference']) {
    const p = await (await br.newContext({ locale: 'zh-TW', viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion })).newPage();
    p.on('pageerror', e => { throw e; });
    // 黑子在最上列最左，前方可連跳兩次；第三列另有白子可走，避免提早終局
    const b = Array(42).fill(0); b[0] = 1; b[1] = b[3] = -1; b[24] = 1; b[25] = -1; b[39] = 1;
    const url = 'file://' + require('path').resolve(__dirname, '../index.html');
    const load = async () => {
      await p.goto(url, { waitUntil: 'domcontentloaded' });
      await p.evaluate(s => localStorage.setItem('konane-v1', s), JSON.stringify({ g: { mode, level: 0, first: 'me', W: 6, H: 7, b, turn: 1, me: 1, past: [], last: null }, snd: false }));
      await p.reload({ waitUntil: 'domcontentloaded' });
    };
    const tap = i => p.tap(`#board [data-i="${i}"]`, { force: true }), at = () => p.evaluate(() => [...document.querySelectorAll('#board .cell')].filter(x => x.querySelector('.k')).map(x => +x.dataset.i));
    const say = () => p.textContent('#say'), bowl = () => p.getAttribute('#bot .bowl', 'aria-label'), wait = () => p.waitForTimeout(650);
    await load(); const base = parseInt((await bowl()).split('，')[1]);
    const got = async () => parseInt((await bowl()).split('，')[1]) - base;
    await tap(0); await tap(2); await wait(); A.match(await say(), /想連跳/); A.equal(await p.locator('#board .land').count(), 0); await p.tap('#hint'); A.equal(await p.locator('#board .land').count(), 1); await tap(4); await wait();
    A.ok((await at()).includes(4)); await tap(1); await tap(3); await p.waitForTimeout(400); A.equal(await got(), 2);
    await load(); await tap(0); await tap(4); A.match(await say(), /跳不過去/); A.ok((await at()).includes(0));
    await tap(2); await wait(); await tap(4); await wait(); await p.tap('#undo'); A.ok((await at()).includes(0));
    await load(); await tap(0); await tap(2); await wait(); await tap(1); await p.waitForTimeout(400); A.equal(await got(), 1); A.ok((await at()).includes(2)); await tap(4); A.ok((await at()).includes(2));
    await p.tap('#learn'); for (const i of [10, 12, 14]) { await p.locator('#L1').scrollIntoViewIfNeeded(); await p.tap(`#L1 [data-i="${i}"]`, { force: true }); await wait(); }
    A.match(await p.textContent('#R1'), /兩顆都/); console.log('ok', mode, reducedMotion);
  }
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
