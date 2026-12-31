const test = require('node:test'), A = require('node:assert'), L = require('../lang.js');
test('三種語言的鍵與型別一致，沒有空白', () => {
  for (const l of ['en', 'haw']) {
    A.deepEqual(Object.keys(L[l]).sort(), Object.keys(L.zh).sort());
    for (const k in L.zh) { A.equal(typeof L[l][k], typeof L.zh[k], k); A.ok(L[l][k]); }
    L.zh.lessons.forEach((x, i) => A.deepEqual(Object.keys(L[l].lessons[i]), Object.keys(x)));
  }
});
test('英文與夏威夷語沒有殘留中文；ʻokina 用正確字元', () => {
  const all = o => Object.values(o).map(v => typeof v === 'function' ? [1, -1].flatMap(c => [v(c, 'two', 1, 2), v(c, 'ai', 1, 2), v(c, 'ai', 0, 2)]).join() : typeof v === 'object' ? all(v) : v).join('\n');
  for (const l of ['en', 'haw']) A.doesNotMatch(all(L[l]), /[\p{Script=Han}，。、]/u);
  A.doesNotMatch(all(L.haw).replace(/<[^>]*>/g, ''), /['’‘`]/);
});
