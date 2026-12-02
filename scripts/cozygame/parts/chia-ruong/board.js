/* Chia Ruộng — bàn + sinh đề. Mảnh ruộng là một hình ô vuông không đều; người chơi chia thành các VÙNG liền nhau, mỗi vùng ĐÚNG n ô
   ("Chính xác n", kiểu Precision). Đề dựng bằng cách ghép k vùng n ô sát nhau nên LUÔN có ít nhất một lời giải (D.sol); sinh theo hạt giống nên mọi
   người cùng ngày thấy cùng một mảnh ruộng. Ô được đánh số 0..m-1 theo thứ tự hàng; D.at[x+y*gw] = số thứ tự ô hoặc -1 (ngoài ruộng). */
const W = 360, H = 480, PADT = 48, PADB = 12, TRAY_H = 104, PADX = 14, ROT_EVERY = 25;
/* Độ khó (trần CR_MAX = 14): n = số ô mỗi vùng, k = số vùng. Vượt trần (level tự nâng) thì thêm vùng, tới n+1 ở bậc 6+ */
/* mx = trộn nhiều cỡ vùng trong MỘT đề (n = cỡ lớn nhất); sh = 1: đề CHO SẴN các hình cố định trong khay, chỉ được ghép đúng các hình đó (xoay/lật được) */
const LVC = [{ n: 3, k: 4 }, { n: 3, k: 6, sh: 1 }, { n: 4, k: 6, sh: 1, mx: [3, 4] }, { fix: "castle" }, { n: 4, k: 8 }, { fix: "house", sh: 1 },
  { n: 5, k: 7, sh: 1, mx: [3, 4, 5] }, { fix: "tree", sh: 1 }, { fix: "boat", sh: 1 }, { fix: "heart", sh: 1 }, { n: 6, k: 9, sh: 1, mx: [4, 5, 6] },
  { fix: "rocket", sh: 1 }, { n: 6, k: 10, sh: 1, mx: [4, 5, 6] }, { n: 6, k: 12, sh: 1, mx: [4, 5, 6] }];   /* fix = đề mẫu cố định (fixed.js) */
const CR_MAX = LVC.length;
const LVN = [["🌱", "Dễ", "Easy"], ["🌿", "Thường", "Normal"], ["🔥", "Khó", "Hard"], ["🏰", "Lâu đài", "Castle"], ["⚡", "Rất khó", "Expert"], ["🏠", "Ngôi nhà", "House"], ["💀", "Cực khó", "Insane"],
  ["🌲", "Cây thông", "Pine tree"], ["⛵", "Thuyền buồm", "Sailboat"], ["💖", "Trái tim", "Heart"], ["👑", "Bậc thầy", "Master"], ["🚀", "Tên lửa", "Rocket"], ["🐉", "Rồng lửa", "Dragon"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển (free) · 1 Đua giờ · 2 Ít nước (hạn số nét/lần xoá) · 3 Xoay bàn (cứ 25 giây bàn xoay 90°) */
const CFG = [{ time: 0, moves: 0, rot: 0 }, { time: 1, moves: 0, rot: 0 }, { time: 0, moves: 1, rot: 0 }, { time: 0, moves: 0, rot: 1 }];
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
function nbrs(i, S) {
  const x = i % S, y = (i / S) | 0, o = [];
  if (x + 1 < S) o.push(i + 1); if (y + 1 < S) o.push(i + S); if (x > 0) o.push(i - 1); if (y > 0) o.push(i - S); return o;
}
/* mọc một vùng n ô từ ô start trong các ô còn trống (own < 0); null nếu bị kẹt */
function growRegion(own, S, start, n, R) {
  const cells = [start], inR = new Set(cells);
  while (cells.length < n) {
    const fr = []; for (const c of cells) for (const j of nbrs(c, S)) if (own[j] < 0 && !inR.has(j)) fr.push(j);
    if (!fr.length) return null; const p = fr[Math.floor(R() * fr.length)]; cells.push(p); inR.add(p);
  }
  return cells;
}
function snake(S, sizes) {   /* dự phòng: rắn quét hàng cắt thành các đoạn n ô (luôn thành công) */
  const regs = [], path = []; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) path.push(y * S + (y % 2 ? S - 1 - x : x));
  let at = 0; for (const z of sizes) { regs.push(path.slice(at, at + z)); at += z; } return regs;
}
function genField(seed, n, k, mx) {
  const R = sub(seed, 5), sizes = []; for (let i = 0; i < k; i++) sizes.push(mx ? (i < mx.length ? mx[i] : mx[Math.floor(R() * mx.length)]) : n);
  const tot = sizes.reduce((a, b) => a + b, 0), S = Math.max(5, Math.min(11, Math.ceil(Math.sqrt(tot * 1.7)) + 1)); let regs = null;
  for (let att = 0; att < 160 && !regs; att++) {
    const own = new Int16Array(S * S).fill(-1), rs = []; let ok = true;
    for (let r = 0; r < k && ok; r++) {
      let st; if (!r) st = ((S >> 1) + Math.floor(R() * 3) - 1) * S + (S >> 1) + Math.floor(R() * 3) - 1;
      else { const cand = []; for (let i = 0; i < S * S; i++) if (own[i] < 0 && nbrs(i, S).some(j => own[j] >= 0)) cand.push(i); if (!cand.length) { ok = false; break; } st = cand[Math.floor(R() * cand.length)]; }
      const cs = growRegion(own, S, st, sizes[r], R); if (!cs) { ok = false; break; } cs.forEach(c => { own[c] = r; }); rs.push(cs);
    }
    if (ok) regs = rs;
  }
  if (!regs) regs = snake(S, sizes);
  let x0 = 99, y0 = 99, x1 = 0, y1 = 0; for (const rg of regs) for (const c of rg) { const x = c % S, y = (c / S) | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const gw = x1 - x0 + 1, gh = y1 - y0 + 1, at = new Int16Array(gw * gh).fill(-1), cells = [], tmp = [];
  for (const rg of regs) for (const c of rg) tmp.push([(c / S | 0) - y0, c % S - x0]);
  tmp.sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach(([y, x]) => { at[y * gw + x] = cells.length; cells.push({ x, y }); });
  const sol = regs.map(rg => rg.map(c => at[((c / S | 0) - y0) * gw + (c % S - x0)]));
  return { gw, gh, at, cells, sol };
}
/* quay bàn r×90° theo chiều kim đồng hồ: toạ độ ô (x,y) → toạ độ nhìn thấy (vx,vy); vw×vh là cỡ bàn sau khi quay */
const vdim = D => D.rot & 1 ? [D.gh, D.gw] : [D.gw, D.gh];
function vpos(D, x, y) {
  switch (D.rot & 3) { case 1: return [D.gh - 1 - y, x]; case 2: return [D.gw - 1 - x, D.gh - 1 - y]; case 3: return [y, D.gw - 1 - x]; default: return [x, y]; }
}
function lpos(D, vx, vy) {   /* ngược lại: toạ độ nhìn thấy → toạ độ ô */
  switch (D.rot & 3) { case 1: return [vy, D.gh - 1 - vx]; case 2: return [D.gw - 1 - vx, D.gh - 1 - vy]; case 3: return [D.gw - 1 - vy, vx]; default: return [vx, vy]; }
}
function geo(D) {
  const [vw, vh] = vdim(D), pb = PADB + (D.sh ? TRAY_H : 0), cs = Math.min((W - 2 * PADX) / vw, (H - PADT - pb) / vh, 54);
  return { cs, vw, vh, x0: (W - cs * vw) / 2, y0: PADT + (H - PADT - pb - cs * vh) / 2 };
}
/* ô dưới điểm (px,py) của canvas; -1 nếu ngoài ruộng */
function cellAt(D, px, py) {
  const g = geo(D), vx = Math.floor((px - g.x0) / g.cs), vy = Math.floor((py - g.y0) / g.cs); if (vx < 0 || vy < 0 || vx >= g.vw || vy >= g.vh) return -1;
  const [x, y] = lpos(D, vx, vy); return D.at[y * D.gw + x];
}
function cellView(D, vx, vy) {   /* ô ở vị trí nhìn thấy (vx,vy); -1 nếu ngoài */
  const g = geo(D); if (vx < 0 || vy < 0 || vx >= g.vw || vy >= g.vh) return -1; const [x, y] = lpos(D, vx, vy); return D.at[y * D.gw + x];
}
/* khoá hình của một nhóm ô (pts = [[x,y],...]): giống nhau dù xoay/lật → chọn dạng nhỏ nhất trong 8 phép biến đổi */
function skey(pts) {
  let best = null;
  for (let t = 0; t < 8; t++) {
    const q = pts.map(([x, y]) => { const a = t & 4 ? y : x, b = t & 4 ? x : y; return [t & 1 ? -a : a, t & 2 ? -b : b]; }), mx = Math.min(...q.map(p => p[0])), my = Math.min(...q.map(p => p[1]));
    const k = q.map(p => (p[0] - mx) + "," + (p[1] - my)).sort().join(";"); if (best === null || k < best) best = k;
  }
  return best;
}
const keyPts = k => k.split(";").map(s => s.split(",").map(Number));
