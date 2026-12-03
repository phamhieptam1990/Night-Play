/* Bắn Bi Qua Khe Hẹp — sân + vật lý. Bức tường nằm ngang ở y=WY có một KHE; bi bắn từ ná ở đáy, bay THẲNG (bật nảy ở hai mép), lọt khe thì ghi điểm rồi khe KHÉP HẸP LẠI.
   MỌI thứ chuyển động (khe lắc ngang, khe khép dần theo thời gian) là hàm của SỐ KHUNG HÌNH D.fr và hạt giống → ván tất định, chơi hộ khôi phục bằng cách chạy lại các lần bắn.
   flyStep dùng chung cho ván thật và bộ mô phỏng của bot / bài đo. Bi chạm tường (kể cả cạnh khe) là trượt. */
const W = 360, H = 480, R = 10, WY = 170, WT = 18, SX = W / 2, SY = 408, TAU = Math.PI * 2, SHOTS = 10, AMAX = 1.3;
/* 12 level hữu hạn: g0 = bề rộng khe lúc đầu, mn = khe hẹp nhất (khép tới đó thì dừng), shr = số px khe khép lại sau MỖI viên lọt, cr = khe tự khép dần (px/giây),
   sp/A = tốc độ đỉnh (px/s) và biên độ khe lắc ngang (0 = đứng yên, vị trí ngẫu nhiên theo hạt giống), lives = số mạng, ga = độ dài vạch ngắm (px, 0 = không có).
   Level 12 là thử thách không ai qua nổi: khe 18px HẸP HƠN viên bi (đường kính 20), lắc 380 px/s, tự khép, chỉ 1 mạng. */
const LVC = [{ g0: 120, mn: 52, shr: 7, cr: 0, sp: 0, A: 0, lives: 3, ga: 260 }, { g0: 104, mn: 46, shr: 7, cr: 0, sp: 0, A: 0, lives: 3, ga: 200 },
  { g0: 92, mn: 42, shr: 6, cr: 0, sp: 40, A: 60, lives: 3, ga: 160 }, { g0: 84, mn: 40, shr: 6, cr: 0, sp: 70, A: 80, lives: 3, ga: 130 },
  { g0: 76, mn: 38, shr: 5.5, cr: 0, sp: 90, A: 90, lives: 3, ga: 110 }, { g0: 70, mn: 36, shr: 5, cr: 1, sp: 110, A: 100, lives: 3, ga: 90 },
  { g0: 64, mn: 34, shr: 5, cr: 1.5, sp: 130, A: 105, lives: 2, ga: 80 }, { g0: 58, mn: 32, shr: 4.5, cr: 2, sp: 150, A: 110, lives: 2, ga: 70 },
  { g0: 52, mn: 30, shr: 4, cr: 2.5, sp: 170, A: 115, lives: 2, ga: 60 }, { g0: 46, mn: 28, shr: 3.5, cr: 3, sp: 190, A: 120, lives: 2, ga: 50 },
  { g0: 40, mn: 26, shr: 3, cr: 3.5, sp: 220, A: 120, lives: 2, ga: 40 }, { g0: 18, mn: 16, shr: 3, cr: 6, sp: 380, A: 125, lives: 1, ga: 0 }];
const BM_MAX = LVC.length;
const LVN = [["🌱", "Dễ", "Easy"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🎯", "Chuẩn xác", "Precise"],
  ["💀", "Cực khó", "Insane"], ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🐉", "Rồng lửa", "Dragon"], ["💎", "Kim cương", "Diamond"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Đua giờ (hết giờ thua) · 2 Khép nhanh (khe tự khép + khép mạnh hơn sau mỗi viên) · 3 Khe lắc (khe luôn lắc nhanh, khép nhẹ hơn) */
const CFG = [{ time: 0, sh: 1, cr: 0, mv: 0 }, { time: 1, sh: 1, cr: 0, mv: 0 }, { time: 0, sh: 1.6, cr: 5, mv: 0 }, { time: 0, sh: .7, cr: 0, mv: 1 }];
const gapW = (D, fr) => Math.max(D.L.mn, D.g0 - D.cr * (fr - D.fh) / 60);
function gapC(D, fr) {   /* tâm khe ở khung fr (kẹp để khe không ra khỏi tường) */
  const w = gapW(D, fr), m = w / 2 + 6, x = D.cx + (D.A ? D.A * Math.sin(D.w * fr / 60 + D.ph) : 0);
  return Math.max(m, Math.min(W - m, x));
}
function genGap(seed, L, C) {
  const g = sub(seed, 31), mv = C.mv ? 1 : 0, sp = mv ? Math.max(L.sp * 1.3, 130) : L.sp, A = mv ? Math.max(L.A, 100) : L.A;
  return { cx: A ? W / 2 : W / 2 + (g() - .5) * (W - L.g0 - 70), A, w: A ? sp / A : 0, ph: g() * TAU, cr: L.cr + C.cr };
}
function wallHit(x, y, gx, gw) {   /* tròn tâm (x,y) bán kính R chạm tường (hai tấm ngoài khe) không */
  const top = WY, bot = WY + WT, l = gx - gw / 2, r = gx + gw / 2, dy = y < top ? top - y : y > bot ? y - bot : 0, dl = Math.max(0, x - l), dr = Math.max(0, r - x);
  return dl * dl + dy * dy < R * R || dr * dr + dy * dy < R * R;
}
const speedOf = p => 300 + p * 340;
const qa = a => Math.round(Math.max(-AMAX, Math.min(AMAX, a)) * 1000) / 1000, qp = p => Math.round(Math.max(.2, Math.min(1, p)) * 100) / 100;
/* một bước (1/60 giây, 2 bước con) của bi b ở khung fr. Trả: 0 đang bay · 1 lọt khe (b.d = lệch tâm khe) · 2 đập tường · 3 nảy mép */
function flyStep(D, b, fr) {
  const gw = gapW(D, fr), gx = gapC(D, fr); let ev = 0;
  for (let k = 0; k < 2; k++) {
    b.x += b.vx / 120; b.y += b.vy / 120;
    if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); ev = 3; } else if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx); ev = 3; }
    if (wallHit(b.x, b.y, gx, gw)) return 2;
    if (b.y + R < WY) { b.d = Math.abs(b.x - gx); b.gx = gx; b.gw = gw; return 1; }
  }
  return ev;
}
function mkBall(a, p) { const v = speedOf(p); return { x: SX, y: SY, vx: Math.sin(a) * v, vy: -Math.cos(a) * v, st: "ready", t: 0, d: 0, gx: 0, gw: 0 }; }
/* mô phỏng bắn (a, p) tại khung fr0 (bot / bài đo): trả {pass, fr, d} — giống hệt ván thật vì dùng chung flyStep */
function simShot(D, a, p, fr0) {
  const b = mkBall(qa(a), qp(p));
  for (let i = 0; i < 420; i++) { const e = flyStep(D, b, fr0 + 1 + i); if (e === 1 || e === 2) return { pass: e === 1, fr: fr0 + 1 + i, d: b.d }; }
  return { pass: false, fr: fr0 + 420, d: 0 };
}
function trace(a, len) {   /* vạch ngắm: đường thẳng có nảy mép, dài tối đa len px, dừng ở mặt tường */
  const pts = [[SX, SY]]; let x = SX, y = SY, dx = Math.sin(a), dy = -Math.cos(a), s = 0;
  while (s < len && y > WY + WT) { x += dx * 4; y += dy * 4; s += 4; if (x < R) { x = R; dx = Math.abs(dx); } else if (x > W - R) { x = W - R; dx = -Math.abs(dx); } pts.push([x, y]); }
  return pts;
}
