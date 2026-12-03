/* Bi Trượt Mê Cung — bàn + sinh đề. Mê cung là lưới gw×gh ô, tường nằm trên CẠNH giữa hai ô (wr = tường bên phải ô, wd = tường dưới ô).
   Viên bi CHỈ đi đường thẳng: chọn một hướng, bi lăn cho tới khi đụng tường (hoặc rơi xuống HỐ ĐÍCH nếu lăn qua). Đề sinh theo hạt giống nên mọi người cùng ngày thấy cùng một mê cung,
   và LUÔN giải được (đích được chọn từ các ô bi tới được, D.par = số lần lăn ít nhất, D.sol = một lời giải ngắn nhất). */
const W = 360, H = 520, PADT = 78, PADB = 14, PADX = 14;
/* Mê cung NHIỀU TẦNG (12 level hữu hạn; level 12 bất khả: tường dày, đua giờ 10 giây): w×h = số ô mỗi tầng, F = số tầng, wl = số đoạn tường chèn thêm MỖI tầng, pp = số cặp ô thang nối hai tầng liền nhau,
   tp = số ô bẫy mỗi tầng, min = số lần lăn tối thiểu mong muốn. Ô chỉ số phẳng: i = tầng*N + y*gw + x (N = gw*gh). Vượt bảng chỉ lặp level cuối */
const LVC = [{ w: 5, h: 6, F: 1, wl: 8, pp: 0, tp: 0, min: 3 }, { w: 5, h: 6, F: 2, wl: 7, pp: 1, tp: 0, min: 5 }, { w: 5, h: 7, F: 2, wl: 9, pp: 1, tp: 1, min: 6 }, { w: 6, h: 7, F: 3, wl: 9, pp: 1, tp: 1, min: 8 },
  { w: 6, h: 8, F: 3, wl: 11, pp: 1, tp: 2, min: 10 }, { w: 6, h: 8, F: 4, wl: 11, pp: 1, tp: 2, min: 12 }, { w: 7, h: 8, F: 4, wl: 13, pp: 1, tp: 2, min: 14 }, { w: 7, h: 9, F: 5, wl: 14, pp: 1, tp: 3, min: 16 },
  { w: 7, h: 9, F: 5, wl: 16, pp: 1, tp: 3, min: 18 }, { w: 8, h: 9, F: 5, wl: 18, pp: 2, tp: 3, min: 20 }, { w: 8, h: 9, F: 6, wl: 18, pp: 2, tp: 4, min: 22 }, { w: 8, h: 9, F: 6, wl: 22, pp: 2, tp: 5, min: 40 }];
const BM_MAX = LVC.length;
const LVN = [["🌱", "Dễ", "Easy"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🧭", "Lạc lối", "Lost"], ["💀", "Cực khó", "Insane"],
  ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🐉", "Rồng lửa", "Dragon"], ["💎", "Kim cương", "Diamond"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Đua giờ (hết giờ thua) · 2 Ít nước (số lần lăn có hạn) · 3 Sương mù (chỉ thấy tường gần bi và những ô đã đi qua) */
const CFG = [{ time: 0, moves: 0, fog: 0 }, { time: 1, moves: 0, fog: 0 }, { time: 0, moves: 1, fog: 0 }, { time: 0, moves: 0, fog: 1 }];
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], DN = ["→", "↓", "←", "↑"];
/* có tường chắn khi đi từ ô i theo hướng d (0 phải, 1 xuống, 2 trái, 3 lên)? Viền ngoài mỗi tầng luôn là tường */
function blockedAt(M, i, d) {
  const l = i % M.N, x = l % M.gw, y = (l / M.gw) | 0;
  if (d === 0) return x + 1 >= M.gw || !!M.wr[i];
  if (d === 1) return y + 1 >= M.gh || !!M.wd[i];
  if (d === 2) return x === 0 || !!M.wr[i - 1];
  return y === 0 || !!M.wd[i - M.gw];
}
const stepIdx = (M, i, d) => i + (d === 0 ? 1 : d === 1 ? M.gw : d === 2 ? -1 : -M.gw);
const stopAt = (M, c, goal) => c === goal || M.link[c] >= 0 || !!M.trap[c];   /* hố đích, ô thang, ô bẫy: bi dừng ngay tại đó */
/* nơi bi thật sự nằm sau khi dừng ở ô e: ô thang → ô thang đối diện (tầng khác); ô bẫy → rơi về điểm xuất phát; còn lại tại chỗ */
const landOf = (M, e) => M.link[e] >= 0 ? M.link[e] : M.trap[e] ? M.start : e;
/* lăn từ ô i theo hướng d: trả về danh sách ô đi qua (không gồm ô xuất phát), dừng tại tường hoặc tại ô đặc biệt (gồm cả ô đó); không bao giờ rời tầng */
function slidePath(M, i, d, goal) {
  const out = []; let c = i;
  while (!blockedAt(M, c, d)) { c = stepIdx(M, c, d); out.push(c); if (stopAt(M, c, goal)) break; }
  return out;
}
/* BFS theo "điểm dừng": dist[i] = số lần lăn ít nhất để dừng ở ô i (hoặc rơi vào đích). prev/pd để dựng lại lời giải. Thang đổi tầng, bẫy quay về start tính như một lần lăn */
function bfs(M, start, goal) {
  const n = M.F * M.N, dist = new Int16Array(n).fill(-1), prev = new Int16Array(n).fill(-1), pd = new Int8Array(n).fill(-1), q = [start]; dist[start] = 0;
  for (let h = 0; h < q.length; h++) {
    const c = q[h]; if (c === goal) continue;
    for (let d = 0; d < 4; d++) { const p = slidePath(M, c, d, goal); if (!p.length) continue; const e = landOf(M, p[p.length - 1]); if (dist[e] < 0) { dist[e] = dist[c] + 1; prev[e] = c; pd[e] = d; q.push(e); } }
  }
  return { dist, prev, pd, order: q };
}
function solFrom(B, goal) { const s = []; for (let c = goal; B.prev[c] >= 0; c = B.prev[c]) s.unshift(B.pd[c]); return s; }
/* chèn các đoạn tường dài 1-3 cạnh vào một tầng (đoạn thẳng, dọc hoặc ngang); base = chỉ số ô đầu của tầng */
function sprinkle(M, R, k, base) {
  for (let j = 0; j < k; j++) {
    const horiz = R() < .5, len = 1 + Math.floor(R() * 3); let x = Math.floor(R() * M.gw), y = Math.floor(R() * M.gh);
    for (let s = 0; s < len; s++) {
      if (horiz) { if (x + s >= M.gw || y + 1 >= M.gh) break; M.wd[base + y * M.gw + x + s] = 1; } else { if (y + s >= M.gh || x + 1 >= M.gw) break; M.wr[base + (y + s) * M.gw + x] = 1; }
    }
  }
}
/* đặt thang (cặp ô cùng toạ độ ở hai tầng liền nhau) và bẫy; trả về false nếu không đủ chỗ */
function placeSpecials(M, R, L) {
  const used = new Set([M.start]), pick = f => { for (let k = 0; k < 40; k++) { const c = f * M.N + Math.floor(R() * M.N); if (!used.has(c)) return c; } return -1; };
  for (let f = 0; f + 1 < M.F; f++) for (let k = 0; k < L.pp; k++) {
    for (let t = 0; t < 40; t++) { const c = pick(f); if (c < 0) break; const e = c + M.N; if (used.has(e)) continue; used.add(c); used.add(e); M.link[c] = e; M.link[e] = c; break; }
  }
  for (let f = 0; f < M.F; f++) for (let k = 0; k < L.tp; k++) { const c = pick(f); if (c >= 0) { used.add(c); M.trap[c] = 1; } }
}
function genMaze(seed, L, bonus) {
  const R = sub(seed, 17), gw = L.w, gh = L.h, N = gw * gh, F = L.F, n = N * F, want = L.min + Math.floor((bonus || 0) / 2); let best = null;
  for (let tr = 0; tr < 600 && !(best && tr >= 120); tr++) {
    const M = { gw, gh, N, F, wr: new Uint8Array(n), wd: new Uint8Array(n), link: new Int16Array(n).fill(-1), trap: new Uint8Array(n), start: 0, goal: 0, stars: [] };
    for (let f = 0; f < F; f++) sprinkle(M, R, L.wl + (tr > 40 ? 3 : 0), f * N);
    M.start = Math.floor(R() * N); placeSpecials(M, R, L);
    const A = bfs(M, M.start, -1), top = (F - 1) * N, cand = A.order.filter(c => c >= top && c !== M.start && M.link[c] < 0 && !M.trap[c]).sort((a, b) => A.dist[b] - A.dist[a] || a - b).slice(0, 4);
    for (const g of cand) {
      const B = bfs(M, M.start, g); if (B.dist[g] < 1) continue;
      if (!best || B.dist[g] > best.par) best = { M, goal: g, par: B.dist[g], sol: solFrom(B, g) };
      if (B.dist[g] >= want) { tr = 1e9; break; }
    }
  }
  const M = best.M; M.goal = best.goal;
  const seen = new Set(), pool = [];   /* sao: nằm trên các ô bi có thể lăn qua nhưng KHÔNG nằm trên lời giải ngắn nhất → phải đi đường vòng mới ăn được */
  const A = bfs(M, M.start, M.goal); for (const c of A.order) { if (c === M.goal) continue; for (let d = 0; d < 4; d++) for (const p of slidePath(M, c, d, M.goal)) if (!seen.has(p)) { seen.add(p); pool.push(p); } }
  const onSol = new Set(); { let c = M.start; for (const d of best.sol) { const P = slidePath(M, c, d, M.goal); for (const p of P) onSol.add(p); c = landOf(M, P[P.length - 1]); } }
  const okc = c => c !== M.start && c !== M.goal && M.link[c] < 0 && !M.trap[c], off = pool.filter(c => okc(c) && !onSol.has(c)), pick = (off.length >= 3 ? off : pool.filter(okc)).slice();
  for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pick[i], pick[j]] = [pick[j], pick[i]]; }
  M.stars = pick.slice(0, 3); return { M, par: best.par, sol: best.sol };
}
