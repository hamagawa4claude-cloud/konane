const test = require('node:test'), A = require('node:assert'), K = require('../engine.js');
const P = s => { const L = s.trim().split(/\s+/); return { W: L[0].length, H: L.length, b: [...L.join('')].map(x => ({ B: 1, W: -1, '.': 0 })[x]) }; };
test('四種棋盤：黑白同數，正中央一黑一白相鄰，旋轉 180 度黑白互換（開局公平）', () => {
  for (const { W, H } of K.LEVELS) {
    const b = K.setup(W, H), c = K.centre(W, H);
    A.equal(b.reduce((x, y) => x + y), 0);
    A.equal(b[c[0]] + b[c[1]], 0); A.equal(c[1] - c[0], 1);
    A.equal(c[0] + c[1], b.length - 1);
    b.forEach((v, i) => A.equal(v, -b[b.length - 1 - i]));
  }
});
test('拿走中央某色後，只有那一色能走', () => {
  for (const { W, H } of K.LEVELS) for (const c of K.centre(W, H)) {
    const b = K.setup(W, H), s = b[c]; b[c] = 0;
    A.ok(K.moves(b, W, H, s).length > 0); A.equal(K.moves(b, W, H, -s).length, 0);
  }
});
test('連跳可中途停、不能轉彎、不能斜跳', () => {
  const { b, W, H } = P('BW.W. ..... ...W. ..... .....');
  const m = K.moves(b, W, H, 1);
  A.deepEqual(m.map(x => [x.to, x.n]), [[2, 1], [4, 2]]);
  A.deepEqual(K.apply(b, m[1]).filter(Boolean), [1, -1]);
  const t = P('BW. ..W ...'); A.deepEqual(K.moves(t.b, 3, 3, 1).map(x => x.to), [2]);
  const e = P('... .W. B..'); A.equal(K.moves(e.b, 3, 3, 1).length, 0);
});
test('不會跨行穿越邊界；兩顆相連不能跳', () => {
  const a = P('..B W.. ...'); A.equal(K.moves(a.b, 3, 3, 1).length, 0);
  const d = P('BWW.'); A.equal(K.moves(d.b, 4, 1, 1).length, 0);
});
const pair = require('./strength.js'), fast = i => ({ ...K.STEPS[i], ms: 40 });
test('實力階梯：高階明顯強過低階（隨機開局、交換先後）', () => {
  for (const [hi, lo, N] of [[2, 0, 100], [4, 2, 60], [5, 4, 60], [6, 5, 60], [7, 5, 20]]) {
    let w = 0; for (let i = 0; i < N; i += 2) w += pair(6, 7, [fast(hi), fast(lo)]);
    console.log(`階 ${hi} 對 階 ${lo}：${w}/${N}`); A.ok(w > N / 2);
  }
});
test('電腦對電腦，同樣開局也很少下出同一盤棋', () => {
  const seen = new Set();
  for (let g = 0; g < 20; g++) {
    let b = K.setup(6, 7), s, q = ''; const c = K.centre(6, 7)[0]; s = b[c]; b[c] = 0;
    for (let m; (m = K.choose(b, 6, 7, s, fast(5))); s = -s) { q += m.from + '-' + m.to + ' '; b = K.apply(b, m); }
    seen.add(q);
  }
  A.ok(seen.size >= 14, `${seen.size}/20`);
});
test('調整規則：連兩局同樣結果起才動，且不超出範圍', () => {
  const run = (at, s) => [...s].reduce((r, x) => K.adapt(r, x === 'W'), { at, run: 0 }).at;
  A.equal(run(3, 'W'), 3); A.equal(run(3, 'WL'), 3); A.equal(run(3, 'WW'), 4); A.equal(run(3, 'WWW'), 5); A.equal(run(3, 'LL'), 2); A.equal(run(3, 'WWL'), 4);
  A.equal(run(3, 'W'.repeat(30)), K.STEPS.length - 1); A.equal(run(3, 'L'.repeat(30)), 0);
});
test('模擬玩家：電腦會移到玩家的程度附近，勝率接近一半', () => {
  for (const [me, from] of [[1, 4], [4, 1], [5, 2]]) {
    let r = { at: from, run: 0 }, w = 0, sum = 0, n = 0;
    for (let g = 0; g < 70; g++) {
      const won = pair.one(6, 7, [fast(r.at), fast(me)], g % 2) === 0; r = K.adapt(r, won);
      if (g >= 15) { w += won; sum += r.at; n++; }
    }
    console.log(`玩家程度 ${me}，電腦從 ${from} 開始 → 平均 ${(sum / n).toFixed(1)}，玩家勝率 ${Math.round(w / n * 100)}%`);
    A.ok(Math.abs(sum / n - me) < 1.6); A.ok(w / n > .3 && w / n < .7);
  }
});
