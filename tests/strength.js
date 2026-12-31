// 難度四 對 難度三，真實思考時間的四分之一。用法：node tests/strength.js <局數>
const K = require('../engine.js'), [W, H] = [12, 15], N = +process.argv[2]; let w = 0;
for (let g = 0; g < N; g++) {
  let b = K.setup(W, H), c = K.centre(W, H)[g >> 1 & 1], s = b[c], hi = g % 2 === 0; b[c] = 0;
  for (;;) { const L = K.LEVELS[hi ? 3 : 2], m = K.choose(b, W, H, s, { ...L, ms: L.ms / 4 }); if (!m) { w += !hi; break; } b = K.apply(b, m); s = -s; hi = !hi; }
}
console.log(w, N);
