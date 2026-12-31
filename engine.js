// Kōnane 規則引擎：沒有畫面，瀏覽器與 Node 共用。
// 格子 = r*W+c；0 空、1 黑、-1 白。黑白相間，所以石子永遠留在自己顏色的格子上。
const Konane = (() => {
  // 棋盤與起始實力（STEPS 的索引）
  const LEVELS = [{ W: 6, H: 7, start: 2 }, { W: 8, H: 11, start: 4 }, { W: 12, H: 15, start: 5 }, { W: 14, H: 17, start: 7 }];
  // 電腦的實力階梯：slip＝隨便走的機率，depth＝往後想幾步，ms＝每步最多想多久
  const STEPS = [
    { slip: 0.85, depth: 1, ms: 200 },
    { slip: 0.6, depth: 1, ms: 200 },
    { slip: 0.35, depth: 1, ms: 200 },
    { slip: 0.15, depth: 1, ms: 200 },
    { slip: 0, depth: 2, ms: 300 },
    { slip: 0, depth: 3, ms: 500 },
    { slip: 0, depth: 4, ms: 600 },
    { slip: 0, depth: 30, ms: 800 },
  ];
  // 跟著玩家調整。r = { at: 階, run: 連勝為正、連敗為負 }；連兩局同樣結果起，每局動一階
  function adapt(r, won) {
    const run = won ? Math.max(r.run, 0) + 1 : Math.min(r.run, 0) - 1;
    const at = Math.max(0, Math.min(STEPS.length - 1, r.at + (Math.abs(run) >= 2 ? Math.sign(run) : 0)));
    return { at, run };
  }
  const setup = (W, H) => Array.from({ length: W * H }, (_, i) => ((Math.floor(i / W) + (i % W)) % 2 ? -1 : 1));
  // 偶數行 × 奇數列：正中央恰好兩格，一黑一白
  const centre = (W, H) => { const r = (H - 1) / 2; return [r * W + W / 2 - 1, r * W + W / 2]; };

  // 一步 = 一顆石子沿同一方向連跳 n 次；每個可停的落點各算一步
  function moves(b, W, H, side) {
    const out = [];
    for (let i = 0; i < b.length; i++) {
      if (b[i] !== side) continue;
      const r = Math.floor(i / W), c = i % W;
      for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const d = dr * W + dc;
        for (let n = 1; ; n++) {
          const R = r + dr * 2 * n, C = c + dc * 2 * n;
          if (R < 0 || C < 0 || R >= H || C >= W) break;
          const to = i + d * 2 * n;
          if (b[to] !== 0 || b[to - d] !== -side) break;
          out.push({ from: i, to, d, n });
        }
      }
    }
    return out;
  }
  function apply(b, m) {
    const x = b.slice(), side = x[m.from];
    x[m.from] = 0;
    for (let k = 0; k < m.n; k++) x[m.from + m.d * (2 * k + 1)] = 0;
    x[m.to] = side;
    return x;
  }

  // 評估只看「誰還有路走」，完全不看吃了幾顆
  const score = (b, W, H, s) => moves(b, W, H, s).length - moves(b, W, H, -s).length;
  function search(b, W, H, s, depth, a, z, end) {
    if (Date.now() > end) throw search;
    const ms = moves(b, W, H, s);
    if (!ms.length) return -1000 - depth;
    if (!depth) return ms.length - moves(b, W, H, -s).length;
    for (const m of ms) {
      const v = -search(apply(b, m), W, H, -s, depth - 1, -z, -a, end);
      if (v > a) a = v;
      if (a >= z) break;
    }
    return a;
  }
  function choose(b, W, H, side, { depth, ms, slip = 0 }, rnd = Math.random) {
    const all = moves(b, W, H, side);
    if (!all.length) return null;
    if (rnd() < slip) return all[Math.floor(rnd() * all.length)];
    const end = Date.now() + ms;
    let list = all.map(m => ({ m, v: -score(apply(b, m), W, H, -side) + rnd() * 0.5 })).sort((p, q) => q.v - p.v);
    try {
      for (let d = 1; d <= depth; d++) {
        let a = -Infinity;
        const next = [];
        for (const { m } of list) {
          // 視窗放寬 1 分，同分的步才會得到確切分數，而不只是上限
          const v = -search(apply(b, m), W, H, -side, d - 1, -Infinity, 1 - a, end);
          next.push({ m, v });
          if (v > a) a = v;
        }
        list = next.sort((p, q) => q.v - p.v);
        if (Math.abs(list[0].v) >= 1000) break;
      }
    } catch (e) { if (e !== search) throw e; }
    const best = list.filter(x => x.v === list[0].v); // 一樣好就隨機選，免得每盤都一樣
    return best[Math.floor(rnd() * best.length)].m;
  }
  return { LEVELS, STEPS, adapt, setup, centre, moves, apply, choose };
})();
if (typeof module !== 'undefined') module.exports = Konane;
