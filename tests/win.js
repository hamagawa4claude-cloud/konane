// 贏棋動畫與實力調整。用法：node tests/win.js <截圖資料夾>
const { chromium } = require('playwright'), A = require('node:assert'), out = process.argv[2];
(async () => {
  const br = await chromium.launch(), url = await require('./serve.js')();
  // 黑（玩家）跳一步就贏；白（電腦）跳一步就贏則用 lose
  const board = (...p) => { const b = Array(42).fill(0); for (const [i, v] of p) b[i] = v; return b; };
  const win = { b: board([0, 1], [1, -1], [28, 1], [30, 1], [35, -1]), turn: 1 };
  const open = async (g, skill, o = {}) => {
    const p = await (await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, reducedMotion: o.still ? 'reduce' : 'no-preference' })).newPage();
    p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(url); await p.evaluate(([g, s]) => { localStorage.setItem('konane-v1', JSON.stringify({ g: { mode: 'ai', level: 0, first: 'me', W: 6, H: 7, me: 1, past: [], last: null, ...g }, snd: false })); if (s) localStorage.setItem('konane-skill', JSON.stringify({ 0: s })); }, [{ ...g, ...o.g }, skill]);
    await p.reload(); return p;
  };
  const tap = (p, i) => p.click(`#board [data-i="${i}"]`, { force: true }), rec = p => p.evaluate(() => JSON.parse(localStorage.getItem('konane-skill') || '{}')[0]);
  const finish = async p => { await tap(p, 0); await tap(p, 2); await p.waitForTimeout(400); await tap(p, 1); await p.waitForTimeout(450); };

  let p = await open(win, { at: 3, run: 1 }); A.match(await p.textContent('#top'), /Strength 4\/8/);
  await finish(p); A.match(await p.textContent('#say'), /You win/); A.deepEqual(await rec(p), { at: 4, run: 2 }); A.match(await p.textContent('#top'), /Strength 5\/8 ▲/);
  A.equal(await p.locator('.fx i').count(), 26); await p.waitForTimeout(1300); await p.screenshot({ path: `${out}/win.png` });
  await p.click('#undo'); A.equal(await p.locator('.fx').count(), 0, '悔棋就收掉動畫');
  await finish(p); A.deepEqual(await rec(p), { at: 4, run: 2 }, '同一局不重複計'); A.equal(await p.locator('.fx').count(), 1);
  await p.waitForTimeout(6800); A.equal(await p.locator('.fx').count(), 0, '動畫會自己收掉'); await p.reload(); A.equal(await p.locator('.fx').count(), 0); A.deepEqual(await rec(p), { at: 4, run: 2 });
  await p.click('#new'); await p.click('.go'); A.match(await p.textContent('#top'), /Strength 5\/8$/); A.deepEqual(p.errs, []); console.log('ok 贏：動畫、升階、不重複計');

  // 輸給電腦：電腦（白）自己走完並收子
  p = await open({ b: board([0, -1], [1, 1], [28, -1], [35, 1]), turn: -1 }, { at: 3, run: -1 });
  await p.waitForFunction(() => /computer wins/i.test(document.querySelector('#say').textContent), null, { timeout: 8000 }); await p.waitForTimeout(400);
  A.deepEqual(await rec(p), { at: 2, run: -2 }); A.equal(await p.locator('.fx').count(), 0); A.match(await p.textContent('#top'), /Strength 3\/8 ▼/); console.log('ok 輸：降階、不慶祝');

  p = await open(win, null, { g: { mode: 'two' } }); await finish(p); A.equal(await p.locator('.fx').count(), 1); A.equal(await rec(p), undefined); A.doesNotMatch(await p.textContent('#top'), /Strength/); console.log('ok 雙人：有動畫、不計實力');
  p = await open(win, { at: 99, run: 'x' }, { still: true }); A.match(await p.textContent('#top'), /Strength 3\/8/); await finish(p); A.equal(await p.locator('.fx').count(), 0); console.log('ok 減少動態：不播動畫；壞掉的紀錄回到起始值');
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
