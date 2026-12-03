/* Bi Phủ Hết Mê Cung — bàn NHIỀU TẦNG + sinh đề. Mê cung gồm nz tầng, mỗi tầng lưới gw×gh; chỉ số ô toàn cục i = tầng*S + y*gw + x (S = gw*gh). Ô ĐÁ (blk=1) là tường, viền ngoài cũng là tường.
   Viên bi CHỈ đi đường thẳng: chọn hướng, bi lăn tới khi đụng đá/viền. Ô CHUYỂN TẦNG (ống, M.pt[i] = ô đối diện ở tầng kề, cùng x,y): bi lăn vào ô này thì "chui" sang ô đối diện rồi lăn tiếp CÙNG hướng.
   Mọi ô bi lăn qua (kể cả hai đầu ống) đều được TÔ; tô kín mọi ô trống của MỌI tầng là thắng.
   Đề sinh theo hạt giống bằng cách "đi ngược": đặt ống trước, cho bi lăn thử (xuyên tầng), chỗ bi dừng thì đặt đá chặn, ô chưa tới thành đá → LUÔN có lời giải (D.sol); sinh xong bot giải lại (verify). Bộ giải ở solver.js. */
const W = 360, H = 480, PADT = 54, PADB = 16, PADX = 14, PADT2 = 78, STRIP = 84;   /* PADT2/STRIP: chừa chỗ cho nhãn tầng + hàng tầng thu nhỏ khi có nhiều tầng */
/* 12 level hữu hạn: z = số TẦNG (1→6), w×h = cỡ MỖI tầng, min = tổng ô trống tối thiểu của mọi tầng, mv = số lần lăn tối thiểu của đề. Level 12 bất khả: 6 tầng, đua giờ 10 giây */
const LVC = [{ z: 1, w: 4, h: 5, min: 10, mv: 3 }, { z: 2, w: 4, h: 4, min: 17, mv: 5 }, { z: 2, w: 5, h: 5, min: 29, mv: 8 }, { z: 3, w: 5, h: 5, min: 42, mv: 11 }, { z: 3, w: 5, h: 6, min: 54, mv: 13 },
  { z: 4, w: 5, h: 6, min: 72, mv: 16 }, { z: 4, w: 6, h: 6, min: 88, mv: 19 }, { z: 5, w: 6, h: 6, min: 106, mv: 22 }, { z: 5, w: 6, h: 7, min: 120, mv: 26 }, { z: 5, w: 7, h: 7, min: 134, mv: 30 },
  { z: 6, w: 7, h: 7, min: 150, mv: 34 }, { z: 6, w: 7, h: 7, min: 156, mv: 38 }];
const BP_MAX = LVC.length;
const LVN = [["🌱", "Dễ", "Easy"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🧭", "Lạc lối", "Lost"], ["💀", "Cực khó", "Insane"],
  ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🐉", "Rồng lửa", "Dragon"], ["💎", "Kim cương", "Diamond"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Đua giờ (hết giờ thua) · 2 Ít nước (số lần lăn có hạn) · 3 Sương mù (chỉ thấy ô gần bi và ô đã tô) */
const CFG = [{ time: 0, moves: 0, fog: 0 }, { time: 1, moves: 0, fog: 0 }, { time: 0, moves: 1, fog: 0 }, { time: 0, moves: 0, fog: 1 }];
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
/* ô kế bên trong CÙNG tầng theo hướng d (-1 nếu ra viền) */
function nb(M, i, d) { const r = i % M.S, x = r % M.gw, y = (r / M.gw) | 0; return d === 0 ? (x + 1 < M.gw ? i + 1 : -1) : d === 1 ? (y + 1 < M.gh ? i + M.gw : -1) : d === 2 ? (x > 0 ? i - 1 : -1) : (y > 0 ? i - M.gw : -1); }
/* lăn từ ô i theo hướng d: danh sách ô đi qua (không gồm ô xuất phát), dừng trước đá/viền; vào ống thì thêm ô đối diện (path.tp[k] = true nếu path[k] là ô đối diện của path[k-1]) */
function slidePath(M, i, d) {
  const out = [], tp = []; let c = i;
  for (;;) { const n = nb(M, c, d); if (n < 0 || M.blk[n]) break; out.push(n); tp.push(false); c = n; const p = M.pt[n]; if (p >= 0) { out.push(p); tp.push(true); c = p; } }
  out.tp = tp; return out;
}
/* một lần sinh: đặt ống, rồi bi lăn thử có chủ đích, đặt đá ở chỗ dừng, ô chưa tới thành đá. Trả {M, walk} hoặc null */
function carve(R, L, want) {
  const gw = L.w, gh = L.h, nz = L.z, S = gw * gh, n = S * nz, blk = new Uint8Array(n), vis = new Uint8Array(n), pt = new Int16Array(n).fill(-1), M = { gw, gh, nz, S, blk, pt }, walk = [], lay = new Int16Array(nz), pairs = [], used = new Set();
  const addPair = z => { let r; do r = Math.floor(R() * S); while (used.has(r)); used.add(r); const a = z * S + r, b = (z + 1) * S + r; pt[a] = b; pt[b] = a; pairs.push([a, b]); };
  for (let z = 0; z < nz - 1; z++) addPair(z);
  for (let k = 0; k < nz - 2; k++) addPair(Math.floor(R() * (nz - 1)));   /* thêm ống: nhiều đường đi → khó nhìn ra đường đúng */
  let start; do start = Math.floor(R() * S); while (used.has(start));
  let pos = start, cnt = 1; vis[start] = 1; lay[0] = 1;
  const cap = Math.min(n - 1, want + 3);
  while (cnt < cap) {
    const cand = [];
    for (let d = 0; d < 4; d++) {
      const path = slidePath(M, pos, d); let nw = 0, nl = 0;
      for (let k = 1; k <= path.length; k++) {
        const q = path[k - 1]; if (!vis[q]) nw++; if (path.tp[k - 1] && !lay[(q / S) | 0]) nl++;
        if (k < path.length && (path.tp[k] || vis[path[k]] || pt[path[k]] >= 0)) continue;   /* chỗ dừng cần đá chắn ở ô kế: không phải ô đã tô, không phải ống */
        if (nw > 0 && cnt + nw <= cap) cand.push({ d, k, nw, path, w: (1 + Math.sqrt(nw)) * (nl ? 8 : 1) });
      }
    }
    if (!cand.length) break;
    let t = cand.reduce((a, c) => a + c.w, 0) * R(), pick = cand[cand.length - 1];
    for (const c of cand) { t -= c.w; if (t <= 0) { pick = c; break; } }
    if (pick.k < pick.path.length) blk[pick.path[pick.k]] = 1;
    for (let k = 0; k < pick.k; k++) { const q = pick.path[k]; if (!vis[q]) { vis[q] = 1; cnt++; lay[(q / S) | 0]++; } }
    pos = pick.path[pick.k - 1]; walk.push(pick.d);
  }
  if (walk.length < 2 || Array.from(lay).some(c => c < 3)) return null;   /* mỗi tầng phải có đủ ô để chơi */
  for (const [a, b] of pairs) if (!vis[a] || !vis[b]) { pt[a] = -1; pt[b] = -1; }   /* ống chưa dùng thì bỏ */
  for (let i = 0; i < n; i++) if (!vis[i]) blk[i] = 1;
  M.start = start; M.nFree = cnt; return { M, walk };
}
function genMaze(seed, L, bonus) {
  const R = sub(seed, 29); let best = null;
  for (let tr = 0; tr < 300; tr++) {
    const r = carve(R, L, L.min + bonus); if (!r || !verify(r.M, r.walk)) continue;
    const ok = r.M.nFree >= L.min + bonus && r.walk.length >= L.mv, sc = (ok ? 1e4 : 0) + r.M.nFree * 10 + r.walk.length;
    if (!best || sc > best.sc) best = { M: r.M, walk: r.walk, sc }; if (ok) break;
  }
  if (!best) { const M = { gw: 3, gh: 3, nz: 1, S: 9, blk: new Uint8Array(9), pt: new Int16Array(9).fill(-1), start: 0, nFree: 9 }; best = { M, walk: [0, 1, 2, 3] }; }   /* an toàn (không xảy ra) */
  const M = best.M, cov = new Uint8Array(M.blk.length); cov[M.start] = 1;
  const opt = solveFrom(M, M.start, cov, 6000), sol = opt && opt.length <= best.walk.length ? opt : best.walk;
  return { M, par: sol.length, sol };
}
