// 實力階梯：同一張棋盤，每一階對前一階的勝率，輪流先手。用法：node tests/strength.js <棋盤 0-3> <秒數> [階…]
const K = require('../engine.js');
// 先隨機走 4 步，再從同一局面交換先後各下一次，才不會每盤都一樣。S 是 [強, 弱]，回傳強方贏的局數（0-2）
function pair(W, H, S, scale = 1, only) {
  let b, s;
  do {
    b = K.setup(W, H); const c = K.centre(W, H)[Math.random() * 2 | 0]; s = b[c]; b[c] = 0;
    for (let k = 0; k < 4; k++) { const m = K.choose(b, W, H, s, { depth: 1, ms: 50, slip: 1 }); b = K.apply(b, m); s = -s; }
  } while (!K.moves(b, W, H, s).length);
  let w = 0;
  for (const first of only == null ? [0, 1] : [only]) {
    let x = b, t = s, who = first;
    for (;;) { const m = K.choose(x, W, H, t, { ...S[who], ms: S[who].ms * scale }); if (!m) { w += who; break; } x = K.apply(x, m); t = -t; who = 1 - who; }
  }
  return w;
}
module.exports = pair;
pair.one = (W, H, S, first) => pair(W, H, S, 1, first); // 只下一局；first＝1 由 S[0] 先手。回傳 S[0] 是否贏（1/0）
if (require.main === module) {
  const [, , lv, sec, ...only] = process.argv, { W, H } = K.LEVELS[lv];
  const steps = only.length ? only.map(Number) : K.STEPS.map((_, i) => i).slice(1);
  for (const i of steps) {
    let w = 0, n = 0; const t = Date.now();
    while (n < 100 && Date.now() - t < sec * 1000 / steps.length) { w += pair(W, H, [K.STEPS[i], K.STEPS[i - 1]], .25); n += 2; }
    console.log(`棋盤 ${W}×${H} 階 ${i} 勝 階 ${i - 1}：${w}/${n}（${Math.round(w / n * 100)}%）`);
  }
}
