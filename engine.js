// Kōnane 規則引擎：沒有畫面，瀏覽器與 Node 共用。
// 格子 = r*W+c；0 空、1 黑、-1 白。黑白相間，所以石子永遠留在自己顏色的格子上。
const Konane = (() => {
  const LEVELS = [
    { W: 6, H: 7, depth: 1, ms: 200, slip: 0.35 },
    { W: 8, H: 11, depth: 2, ms: 300, slip: 0 },
    { W: 12, H: 15, depth: 3, ms: 500, slip: 0 },
    { W: 14, H: 17, depth: 30, ms: 800, slip: 0 },
  ];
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
          const v = -search(apply(b, m), W, H, -side, d - 1, -Infinity, -a, end);
          next.push({ m, v });
          if (v > a) a = v;
        }
        list = next.sort((p, q) => q.v - p.v); // 穩定排序：同分時先前較好的在前
        if (Math.abs(list[0].v) >= 1000) break;
      }
    } catch (e) { if (e !== search) throw e; }
    return list[0].m;
  }
  return { LEVELS, setup, centre, moves, apply, choose };
})();
if (typeof module !== 'undefined') module.exports = Konane;
