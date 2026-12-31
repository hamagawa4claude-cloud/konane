// 三語介面：預設英文、切換後記住、按鈕不溢出、訊息最多兩行（橫放側欄三行）。用法：node tests/lang.js <截圖資料夾>
const { chromium } = require('playwright'), A = require('node:assert'), out = process.argv[2];
(async () => {
  const br = await chromium.launch(), url = await require('./serve.js')();
  for (const [locale, old] of [['zh-TW'], ['en-US'], ['haw-US'], ['zh-TW', 'zh']]) { // 最後一項：舊版自動存下的中文不算自己選的
    const p = await (await br.newContext({ locale })).newPage(); await p.goto(url, { waitUntil: 'domcontentloaded' });
    if (old) { await p.evaluate(l => { const d = JSON.parse(localStorage.getItem('konane-v1')); d.lang = l; localStorage.setItem('konane-v1', JSON.stringify(d)); }, old); await p.reload({ waitUntil: 'domcontentloaded' }); }
    A.equal(await p.getAttribute('html', 'lang'), 'en', locale); A.match(await p.title(), /Hawaiian checkers/);
  }
  for (const [k, width, height] of [['tabletL', 1180, 820], ['small', 360, 640], ['phone', 390, 844], ['phoneL', 844, 390], ['tablet', 820, 1180]]) {
    const p = await (await br.newContext({ locale: 'zh-TW', viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce' })).newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message)); await p.goto(url, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    await p.click('#hint'); await p.locator('#board .can').first().click({ force: true }); // 進到對局中，名牌才有字
    for (const l of ['en', 'haw', 'zh']) {
      await p.selectOption('#lang', l); await p.reload({ waitUntil: 'domcontentloaded' }); A.equal(await p.inputValue('#lang'), l, '重開後記住');
      await p.click('#hint');
      const bad = await p.evaluate(l => {
        const T = KonaneLang[l], say = document.querySelector('#say'), old = say.textContent, bad = [];
        for (const b of document.querySelectorAll('nav .btn')) if (b.scrollWidth > b.clientWidth) bad.push('按鈕 ' + b.textContent);
        for (const w of document.querySelectorAll('.who')) { // 名牌文字不重疊、不壓到木碗
          w.querySelectorAll('small')[1].textContent = T.took(108); w.querySelectorAll('small')[0].textContent = T.moves(38);
          const q = [...w.querySelectorAll('b, small, .bowl')].map(x => x.getBoundingClientRect());
          q.forEach((a, i) => q.slice(i + 1).forEach(b => { if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push('名牌重疊'); }));
        }
        const list = ['openMe', 'openAi', 'thinking', 'aiLoot', 'loot', 'chainYes', 'chainNo', 'sel', 'selLand', 'selStuck', 'canMove'].map(k => T[k]).concat(T.badChain(), T.badJump(1), T.badJump(-1), T.side(1) + ': ' + T.loot, T.end(1, 'two', 0, 12), T.end(1, 'ai', 1, 12), T.end(1, 'ai', 0, 12));
        for (const s of list) { say.textContent = s; const r = document.createRange(); r.selectNodeContents(say); const h = r.getBoundingClientRect().height, lh = parseFloat(getComputedStyle(say).lineHeight); if (h > lh * (innerWidth > innerHeight ? 3.6 : 2.6)) bad.push('三行 ' + s); }
        say.textContent = old; if (document.querySelector('nav').getBoundingClientRect().bottom > innerHeight) bad.push('超出畫面'); return bad;
      }, l);
      console.log(bad.length ? 'FAIL' : 'ok  ', k, l, bad.join(' | ')); if (bad.length) process.exitCode = 1;
      await p.screenshot({ path: `${out}/lang-${k}-${l}.png` });
      if (k === 'phone') { await p.click('#new'); await p.screenshot({ path: `${out}/new-${l}.png` }); await p.click('#dNew [data-close]'); await p.click('#learn'); await p.screenshot({ path: `${out}/learn-${l}.png` });
        A.ok(await p.evaluate(() => { const b = document.querySelector('#dLearn [data-close]'), r = document.createRange(); r.selectNodeContents(b); return b.clientWidth >= r.getBoundingClientRect().width + 20; }), '返回鈕太窄');
        A.equal(await p.evaluate(() => { const d = document.querySelector('#dLearn'); return d.scrollWidth > d.clientWidth; }), false); await p.click('#dLearn [data-close]'); }
    }
    A.deepEqual(errs, []);
  }
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
