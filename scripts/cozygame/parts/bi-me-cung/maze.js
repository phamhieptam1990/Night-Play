/* Bi Trượt Mê Cung — bàn + sinh đề. Mê cung là lưới gw×gh ô, tường nằm trên CẠNH giữa hai ô (wr = tường bên phải ô, wd = tường dưới ô).
   Viên bi CHỈ đi đường thẳng: chọn một hướng, bi lăn cho tới khi đụng tường (hoặc rơi xuống HỐ ĐÍCH nếu lăn qua). Đề sinh theo hạt giống nên mọi người cùng ngày thấy cùng một mê cung,
   và LUÔN giải được (đích được chọn từ các ô bi tới được, D.par = số lần lăn ít nhất, D.sol = một lời giải ngắn nhất). */
const W = 360, H = 480, PADT = 54, PADB = 16, PADX = 14;
/* Độ khó (12 level hữu hạn; level 12 bất khả: tường dày, đua giờ 10 giây): w×h = số ô, wl = số đoạn tường chèn thêm, min = số lần lăn tối thiểu mong muốn. Vượt bảng chỉ lặp level cuối */
const LVC = [{ w: 5, h: 6, wl: 8, min: 3 }, { w: 5, h: 7, wl: 10, min: 4 }, { w: 6, h: 7, wl: 13, min: 5 }, { w: 6, h: 8, wl: 15, min: 6 }, { w: 7, h: 8, wl: 18, min: 7 }, { w: 7, h: 9, wl: 21, min: 8 },
  { w: 8, h: 9, wl: 24, min: 9 }, { w: 8, h: 9, wl: 27, min: 10 }, { w: 8, h: 9, wl: 30, min: 11 }, { w: 8, h: 9, wl: 33, min: 12 }, { w: 8, h: 9, wl: 36, min: 12 }, { w: 8, h: 9, wl: 46, min: 18 }];
const BM_MAX = LVC.length;
const LVN = [["🌱", "Dễ", "Easy"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🧭", "Lạc lối", "Lost"], ["💀", "Cực khó", "Insane"],
  ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🐉", "Rồng lửa", "Dragon"], ["💎", "Kim cương", "Diamond"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Đua giờ (hết giờ thua) · 2 Ít nước (số lần lăn có hạn) · 3 Sương mù (chỉ thấy tường gần bi và những ô đã đi qua) */
const CFG = [{ time: 0, moves: 0, fog: 0 }, { time: 1, moves: 0, fog: 0 }, { time: 0, moves: 1, fog: 0 }, { time: 0, moves: 0, fog: 1 }];
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], DN = ["→", "↓", "←", "↑"];
/* có tường chắn khi đi từ ô i theo hướng d (0 phải, 1 xuống, 2 trái, 3 lên)? Viền ngoài luôn là tường */
function blockedAt(M, i, d) {
  const x = i % M.gw, y = (i / M.gw) | 0;
  if (d === 0) return x + 1 >= M.gw || !!M.wr[i];
  if (d === 1) return y + 1 >= M.gh || !!M.wd[i];
  if (d === 2) return x === 0 || !!M.wr[i - 1];
  return y === 0 || !!M.wd[i - M.gw];
}
const stepIdx = (M, i, d) => i + (d === 0 ? 1 : d === 1 ? M.gw : d === 2 ? -1 : -M.gw);
/* lăn từ ô i theo hướng d: trả về danh sách ô đi qua (không gồm ô xuất phát), dừng tại tường hoặc tại hố đích (goal, gồm cả ô đích) */
function slidePath(M, i, d, goal) {
  const out = []; let c = i;
  while (!blockedAt(M, c, d)) { c = stepIdx(M, c, d); out.push(c); if (c === goal) break; }
  return out;
}
/* BFS theo "điểm dừng": dist[i] = số lần lăn ít nhất để dừng ở ô i (hoặc rơi vào đích). prev/pd để dựng lại lời giải */
function bfs(M, start, goal) {
  const n = M.gw * M.gh, dist = new Int16Array(n).fill(-1), prev = new Int16Array(n).fill(-1), pd = new Int8Array(n).fill(-1), q = [start]; dist[start] = 0;
  for (let h = 0; h < q.length; h++) {
    const c = q[h]; if (c === goal) continue;
    for (let d = 0; d < 4; d++) { const p = slidePath(M, c, d, goal); if (!p.length) continue; const e = p[p.length - 1]; if (dist[e] < 0) { dist[e] = dist[c] + 1; prev[e] = c; pd[e] = d; q.push(e); } }
  }
  return { dist, prev, pd, order: q };
}
function solFrom(B, goal) { const s = []; for (let c = goal; B.prev[c] >= 0; c = B.prev[c]) s.unshift(B.pd[c]); return s; }
/* chèn các đoạn tường dài 1-3 cạnh vào lưới trống (đoạn thẳng, dọc hoặc ngang) */
function sprinkle(M, R, k) {
  for (let j = 0; j < k; j++) {
    const horiz = R() < .5, len = 1 + Math.floor(R() * 3); let x = Math.floor(R() * M.gw), y = Math.floor(R() * M.gh);
    for (let s = 0; s < len; s++) {
      if (horiz) { if (x + s >= M.gw || y + 1 >= M.gh) break; M.wd[y * M.gw + x + s] = 1; } else { if (y + s >= M.gh || x + 1 >= M.gw) break; M.wr[(y + s) * M.gw + x] = 1; }
    }
  }
}
function genMaze(seed, L, bonus) {
  const R = sub(seed, 17), gw = L.w, gh = L.h, n = gw * gh, want = L.min + Math.floor(bonus / 2); let best = null;
  for (let tr = 0; tr < 90; tr++) {
    const M = { gw, gh, wr: new Uint8Array(n), wd: new Uint8Array(n), start: 0, goal: 0, stars: [] };
    sprinkle(M, R, L.wl + Math.floor(bonus * 1.5) + (tr > 40 ? 3 : 0)); M.start = Math.floor(R() * n);
    const A = bfs(M, M.start, -1), cand = A.order.filter(c => c !== M.start).sort((a, b) => A.dist[b] - A.dist[a] || a - b).slice(0, 4);
    for (const g of cand) {
      const B = bfs(M, M.start, g); if (B.dist[g] < 1) continue;
      if (!best || B.dist[g] > best.par) best = { M, goal: g, par: B.dist[g], sol: solFrom(B, g) };
      if (B.dist[g] >= want) { tr = 1e9; break; }
    }
  }
  const M = best.M; M.goal = best.goal;
  const seen = new Set(), pool = [];   /* sao: nằm trên các ô bi có thể lăn qua nhưng KHÔNG nằm trên lời giải ngắn nhất → phải đi đường vòng mới ăn được */
  const A = bfs(M, M.start, M.goal); for (const c of A.order) { if (c === M.goal) continue; for (let d = 0; d < 4; d++) for (const p of slidePath(M, c, d, M.goal)) if (!seen.has(p)) { seen.add(p); pool.push(p); } }
  const onSol = new Set(); { let c = M.start; for (const d of best.sol) for (const p of slidePath(M, c, d, M.goal)) { onSol.add(p); c = p; } }
  const off = pool.filter(c => c !== M.start && c !== M.goal && !onSol.has(c)), pick = (off.length >= 3 ? off : pool.filter(c => c !== M.start && c !== M.goal)).slice();
  for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pick[i], pick[j]] = [pick[j], pick[i]]; }
  M.stars = pick.slice(0, 3); return { M, par: best.par, sol: best.sol };
}
