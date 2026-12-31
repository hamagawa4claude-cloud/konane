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
function play(W, H, x, y, first) {
  let b = K.setup(W, H), c = K.centre(W, H)[Math.random() * 2 | 0], s = b[c], who = first; b[c] = 0;
  for (let n = 0; ; n++) {
    const m = K.choose(b, W, H, s, who ? x : y);
    if (!m) return who ? 0 : 1;
    const q = b.filter(Boolean).length; b = K.apply(b, m); A.equal(b.filter(Boolean).length, q - m.n);
    s = -s; who = !who; A.ok(n < 300);
  }
}
test('同一張棋盤上，難度越高的電腦越強（輪流先手）', () => {
  for (const [i, N] of [[1, 40], [2, 30], [3, 16]]) {
    const hi = { ...K.LEVELS[i], ms: 60 }, lo = { ...K.LEVELS[i - 1], ms: 60 }; let w = 0;
    const [W, H] = i === 3 ? [12, 15] : [8, 11];
    for (let g = 0; g < N; g++) w += play(W, H, hi, lo, g % 2 === 0);
    console.log(`難度${i + 1} 對 難度${i}：${w}/${N}`); A.ok(w > N / 2);
  }
});
