/* Bi Phủ Hết Mê Cung — bàn + sinh đề + bộ giải. Mê cung là lưới gw×gh ô; ô ĐÁ (blk=1) là tường cứng, viền ngoài cũng là tường.
   Viên bi CHỈ đi đường thẳng: chọn một hướng, bi lăn tới khi đụng đá/viền. Mọi ô bi lăn qua đều được TÔ; tô kín mọi ô trống là thắng.
   Đề sinh theo hạt giống (mọi người cùng ngày thấy cùng một mê cung) bằng cách "đi ngược": cho bi lăn thử, chỗ bi dừng thì đặt đá chặn, ô chưa tới thì thành đá
   → LUÔN có lời giải phủ hết (D.sol). Sinh xong còn cho bot giải lại từ đầu để chắc chắn (verify), rồi BFS tìm số lần lăn ít nhất (par, trong giới hạn bước). */
const W = 360, H = 480, PADT = 54, PADB = 16, PADX = 14;
/* 12 level hữu hạn: w×h = số ô, min = số ô trống tối thiểu (càng nhiều càng khó), mv = số lần lăn tối thiểu của đề. Level 12 bất khả: ~60 ô trống, đua giờ 10 giây */
const LVC = [{ w: 4, h: 5, min: 10, mv: 3 }, { w: 5, h: 5, min: 13, mv: 4 }, { w: 5, h: 6, min: 17, mv: 5 }, { w: 6, h: 6, min: 21, mv: 6 }, { w: 6, h: 7, min: 26, mv: 7 }, { w: 7, h: 7, min: 31, mv: 8 },
  { w: 7, h: 8, min: 36, mv: 9 }, { w: 8, h: 8, min: 41, mv: 10 }, { w: 8, h: 9, min: 47, mv: 11 }, { w: 8, h: 9, min: 53, mv: 12 }, { w: 8, h: 9, min: 56, mv: 13 }, { w: 8, h: 9, min: 60, mv: 15 }];
const BP_MAX = LVC.length;
const LVN = [["🌱", "Dễ", "Easy"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🧭", "Lạc lối", "Lost"], ["💀", "Cực khó", "Insane"],
  ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🐉", "Rồng lửa", "Dragon"], ["💎", "Kim cương", "Diamond"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Đua giờ (hết giờ thua) · 2 Ít nước (số lần lăn có hạn) · 3 Sương mù (chỉ thấy ô gần bi và ô đã tô) */
const CFG = [{ time: 0, moves: 0, fog: 0 }, { time: 1, moves: 0, fog: 0 }, { time: 0, moves: 1, fog: 0 }, { time: 0, moves: 0, fog: 1 }];
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
const stepIdx = (M, i, d) => i + (d === 0 ? 1 : d === 1 ? M.gw : d === 2 ? -1 : -M.gw);
/* ô kế tiếp theo hướng d có đi được không (trong lưới, không phải đá)? */
function canGo(M, i, d) {
  const x = i % M.gw, y = (i / M.gw) | 0;
  if (d === 0 ? x + 1 >= M.gw : d === 1 ? y + 1 >= M.gh : d === 2 ? x === 0 : y === 0) return false;
  return !M.blk[stepIdx(M, i, d)];
}
/* lăn từ ô i theo hướng d: danh sách ô đi qua (không gồm ô xuất phát), dừng trước đá/viền */
function slidePath(M, i, d) { const out = []; let c = i; while (canGo(M, c, d)) { c = stepIdx(M, c, d); out.push(c); } return out; }
/* BFS trạng thái (vị trí bi + tập ô đã tô). cov = Uint8Array các ô đã tô. Trả danh sách hướng ngắn nhất phủ kín, hoặc null nếu quá giới hạn cap trạng thái */
function solveFrom(M, pos, cov, cap) {
  const n = M.gw * M.gh, nw = Math.ceil(n / 30), total = M.nFree; let cnt = 0; const w0 = new Int32Array(nw);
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
/* bot kiểm: cho bi chạy theo lời giải trên mê cung đã sinh, đủ phủ kín không? */
function verify(M, sol) {
  const cov = new Uint8Array(M.gw * M.gh); let p = M.start, c = 1; cov[p] = 1;
  for (const d of sol) { for (const q of slidePath(M, p, d)) { if (!cov[q]) { cov[q] = 1; c++; } p = q; } }
  return c === M.nFree;
}
/* một lần sinh: bi lăn thử có chủ đích trên lưới trống, đặt đá ở chỗ dừng, ô chưa tới thành đá. Trả {M, walk} hoặc null */
function carve(R, gw, gh, want, minMv) {
  const n = gw * gh, blk = new Uint8Array(n), vis = new Uint8Array(n), M = { gw, gh, blk }, start = Math.floor(R() * n), walk = [];
  let pos = start, cnt = 1; vis[start] = 1;
  const cap = Math.min(n - 1, want + 3);
  while (cnt < cap) {
    const cand = [];
    for (let d = 0; d < 4; d++) {
      const path = slidePath(M, pos, d); let nw = 0;
      for (let k = 1; k <= path.length; k++) {
        if (!vis[path[k - 1]]) nw++;
        if (k < path.length && vis[path[k]]) continue;   /* chỗ dừng cần đá chắn ở ô kế, ô đó không được là ô đã tô */
        if (nw > 0 && cnt + nw <= cap) cand.push({ d, k, nw, path, w: 1 + Math.sqrt(nw) });
      }
    }
    if (!cand.length) break;
    let t = cand.reduce((a, c) => a + c.w, 0) * R(), pick = cand[cand.length - 1];
    for (const c of cand) { t -= c.w; if (t <= 0) { pick = c; break; } }
    if (pick.k < pick.path.length) blk[pick.path[pick.k]] = 1;
    for (let k = 0; k < pick.k; k++) if (!vis[pick.path[k]]) { vis[pick.path[k]] = 1; cnt++; }
    pos = pick.path[pick.k - 1]; walk.push(pick.d);
  }
  if (walk.length < 2) return null;   /* chưa đủ ô/số lần lăn thì vẫn trả về, nơi gọi chọn đề tốt nhất */
  for (let i = 0; i < n; i++) if (!vis[i]) blk[i] = 1;
  M.start = start; M.nFree = cnt; return { M, walk };
}
function genMaze(seed, L, bonus) {
  const R = sub(seed, 29); let best = null;
  for (let tr = 0; tr < 400; tr++) {
    const r = carve(R, L.w, L.h, L.min + bonus, L.mv); if (!r || !verify(r.M, r.walk)) continue;
    const ok = r.M.nFree >= L.min + bonus && r.walk.length >= L.mv, sc = (ok ? 1e4 : 0) + r.M.nFree * 10 + r.walk.length;
    if (!best || sc > best.sc) best = { M: r.M, walk: r.walk, sc }; if (ok) break;
  }
  if (!best) { const M = { gw: 3, gh: 3, blk: new Uint8Array(9), start: 0, nFree: 9 }; best = { M, walk: [0, 1, 2, 3] }; }   /* an toàn (không xảy ra) */
  const M = best.M, cov = new Uint8Array(M.gw * M.gh); cov[M.start] = 1;
  const opt = solveFrom(M, M.start, cov, 30000), sol = opt && opt.length <= best.walk.length ? opt : best.walk;
  return { M, par: sol.length, sol };
}
