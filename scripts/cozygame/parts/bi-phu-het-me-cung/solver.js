/* Bi Phủ Hết Mê Cung — bộ giải (xuyên tầng, vì slidePath đã tính ống): BFS ngắn nhất (có giới hạn), DFS tìm một lời giải nhanh cho gợi ý, và bot kiểm đề (verify). */
/* BFS trạng thái (vị trí bi + tập ô đã tô). cov = Uint8Array các ô đã tô. Trả danh sách hướng ngắn nhất phủ kín, hoặc null nếu quá giới hạn cap trạng thái */
function solveFrom(M, pos, cov, cap) {
  const n = M.blk.length, nw = Math.ceil(n / 30), total = M.nFree; let cnt = 0; const w0 = new Int32Array(nw);
  for (let i = 0; i < n; i++) if (cov[i]) { w0[(i / 30) | 0] |= 1 << (i % 30); cnt++; }
  if (cnt >= total) return [];
  const st = [{ p: pos, w: w0, c: cnt, par: -1, d: -1 }], seen = new Set([pos + "|" + w0.join(",")]);
  for (let h = 0; h < st.length && st.length < cap; h++) {
    const s = st[h];
    for (let d = 0; d < 4; d++) {
      const path = slidePath(M, s.p, d); if (!path.length) continue;
      const w = s.w.slice(); let c = s.c;
      for (const q of path) { const b = 1 << (q % 30), k = (q / 30) | 0; if (!(w[k] & b)) { w[k] |= b; c++; } }
      const e = path[path.length - 1], key = e + "|" + w.join(","); if (seen.has(key)) continue; seen.add(key);
      st.push({ p: e, w, c, par: h, d });
      if (c >= total) { const out = []; for (let j = st.length - 1; st[j].par >= 0; j = st[j].par) out.unshift(st[j].d); return out; }
    }
  }
  return null;
}
/* DFS ưu tiên nước tô được nhiều ô mới, ngân sách `budget` nút: tìm MỘT lời giải (không cần ngắn nhất) từ trạng thái hiện tại. Dùng cho gợi ý khi BFS hết sức */
function dfsFrom(M, pos, cov, budget) {
  const n = cov.length, c = cov.slice(), total = M.nFree, out = [], seen = new Set(), zb = []; let nodes = 0, cnt = 0, h = 0;
  const R = sub(12345, 7); for (let i = 0; i < n; i++) { zb.push((R() * 4294967296) | 0); if (c[i]) { cnt++; h ^= zb[i]; } }
  function go(p) {
    if (cnt >= total) return true; if (++nodes > budget) return false;
    const key = p + "|" + h; if (seen.has(key)) return false; seen.add(key);
    const opts = [];
    for (let d = 0; d < 4; d++) { const path = slidePath(M, p, d); if (!path.length) continue; let g = 0; for (const q of path) if (!c[q]) g++; opts.push({ d, path, g }); }
    opts.sort((a, b) => b.g - a.g);
    for (const o of opts) {
      const set = []; for (const q of o.path) if (!c[q]) { c[q] = 1; cnt++; h ^= zb[q]; set.push(q); }
      out.push(o.d); if (go(o.path[o.path.length - 1])) return true; out.pop();
      for (const q of set) { c[q] = 0; cnt--; h ^= zb[q]; }
      if (nodes > budget) return false;
    }
    return false;
  }
  return go(pos) ? out : null;
}
/* bot kiểm: cho bi chạy theo lời giải trên mê cung đã sinh, đủ phủ kín mọi ô của mọi tầng không? */
function verify(M, sol) {
  const cov = new Uint8Array(M.blk.length); let p = M.start, c = 1; cov[p] = 1;
  for (const d of sol) { const path = slidePath(M, p, d); if (!path.length) return false; for (const q of path) { if (!cov[q]) { cov[q] = 1; c++; } p = q; } }
  return c === M.nFree;
}
