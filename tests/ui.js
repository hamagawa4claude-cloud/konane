// 用真的觸控在各種螢幕上下完整局。用法：node tests/ui.js <截圖資料夾> [尺寸] [組合，如 01 或 3]
const { chromium } = require('playwright'), out = process.argv[2];
const SIZES = { phone: [390, 844], small: [360, 640], phoneL: [844, 390], tablet: [820, 1180], tabletL: [1180, 820] };
(async () => {
  const br = await chromium.launch(); let bad = 0;
  const check = (n, ok, x = '') => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n, x); };
  for (const [size, [width, height]] of Object.entries(SIZES).filter(([k]) => !process.argv[3] || k === process.argv[3])) for (const [mode, level] of [['ai', 0], ['two', 0], ['ai', 3], ['two', 3]].filter((_, j) => !process.argv[4] || process.argv[4].includes(j))) {
    const cx = await br.newContext({ locale: 'zh-TW', viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await cx.addInitScript(() => localStorage.setItem('konane-lang', 'zh')); const p = await cx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + require('path').resolve(__dirname, '../index.html'), { waitUntil: 'domcontentloaded' });
    const tag = `${size} ${mode} 難度${level + 1}`;
    await p.tap('#new'); await p.check(`#${mode === 'ai' ? 'mAi' : 'mTwo'}`, { force: true }); await p.check(`#lv${level}`, { force: true });
    await p.tap('.go');
    const tap = async s => { const q = await p.locator(s).first().boundingBox(); await p.touchscreen.tap(q.x + q.width * .8, q.y + q.height * .8); };
    // 輪流用點、拖曳、甩的方式收子；拖到碗外要退回棋盤
    const mouse = async (fx, fy, tx, ty, steps, hold) => { await p.mouse.move(fx, fy); await p.mouse.down(); await p.mouse.move(tx, ty, { steps }); if (hold) await p.waitForTimeout(hold); await p.mouse.up(); };
    const loot = p.locator('#board.loot .eaten');
    const collect = async n => {
      for (let k = 0, left; (left = await loot.count()); k++) {
        const c = await loot.first().boundingBox(), who = await p.evaluate(() => document.querySelector('#bot').classList.contains('on') ? '#bot' : '#top'), z = await p.locator(who + ' .bowl').boundingBox();
        const X = c.x + c.width / 2, Y = c.y + c.height / 2, zx = z.x + z.width / 2, zy = z.y + z.height / 2, q = (n + k) % 3;
        if (n === 0 && k === 0) {
          await p.screenshot({ path: `${out}/${size}-loot-${mode}-${level + 1}.png` });
          await mouse(X, Y, X - 15, Y + (Y > zy ? 30 : -30), 4, 150); check(tag + ' 沒投中退回棋盤', await loot.count() === left);
        }
        if (q === 0) await tap('#board .eaten'); else if (q === 1) await mouse(X, Y, zx, zy, 5); else await mouse(X, Y, X + (zx - X) * .4, Y + (zy - Y) * .4, 3);
        if (await loot.count() >= left) { check(`${tag} 收子方式 ${q} 失敗`, false); return; }
      }
    };
    const fits = await p.evaluate(() => { const r = document.querySelector('#board').getBoundingClientRect(), s = document.querySelector('#stage').getBoundingClientRect(), n = document.querySelector('nav').getBoundingClientRect(); return { ok: r.left >= s.left && r.right <= s.right && r.top >= s.top && r.bottom <= s.bottom && n.bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth, cell: getComputedStyle(document.querySelector('#board')).getPropertyValue('--s') }; });
    check(tag + ' 版面不溢出', fits.ok, '格子 ' + fits.cell);
    await p.tap('#hint'); await tap('.cell.can'); let n = 0, end = false; const max = level ? (mode === 'ai' ? 4 : 200) : 200;
    while (n < max) {
      await p.waitForFunction(() => !document.querySelector('#hint').disabled || /無路可走/.test(document.querySelector('#say').textContent), null, { timeout: 8000 });
      if (/無路可走/.test(await p.textContent('#say'))) { end = true; break; }
      if (n < 3) check(tag + ' 沒按提示就不標示', !await p.locator('#board .can, #board .land').count());
      await p.tap('#hint'); await tap('#board .cell.can'); await tap('#board .cell.land'); await collect(n); n++;
      if (n === 4) await p.screenshot({ path: `${out}/${size}-${mode}-${level + 1}.png` });
    }
    check(tag + (max === 4 ? ' 能走 4 回合' : ' 下完一局'), max === 4 ? n === 4 : end, `${n} 步 ${end ? await p.textContent('#say') : ''}`);
    const cnt = await p.evaluate(() => [...document.querySelectorAll('.bowl')].reduce((a, x) => a + parseInt(x.getAttribute('aria-label').split('，')[1]), 0) + document.querySelectorAll('#board .stone').length + 1);
    check(tag + ' 碗裡＋盤上＋開局一顆＝全部', cnt === await p.locator('#board .cell').count(), cnt);
    if (mode === 'ai' && !level) {
      const a = await p.innerHTML('#bot'); await p.reload({ waitUntil: 'domcontentloaded' }); check(tag + ' 重開後續局', a === await p.innerHTML('#bot'));
      while (await p.isEnabled('#undo')) await p.tap('#undo'); check(tag + ' 可悔到開局', (await p.locator('#board .stone').count()) === 42);
      await p.tap('#learn');
      for (const [i, ...q] of [[0, 12, 2], [1, 10, 12, 14], [2, 12, 2]]) { await p.locator('#L' + i).scrollIntoViewIfNeeded(); for (const x of q) await tap(`#L${i} [data-i="${x}"]`); }
      const r = await p.locator('.r').allTextContents(); check(tag + ' 三題可解', /拿走/.test(r[0]) && /兩顆都/.test(r[1]) && /贏了/.test(r[2]));
      await p.locator('#L1').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${out}/${size}-learn.png` });
    }
    check(tag + ' 無程式錯誤', !errs.length, errs.join()); await cx.close();
  }
  await br.close(); console.log(bad ? `${bad} 項失敗` : '全部通過'); process.exit(bad ? 1 : 0);
})();
