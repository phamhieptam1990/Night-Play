/* Thả Bóng Vào Lỗ — sân + vật lý. MỌI chuyển động của lỗ / thanh chắn là hàm của THỜI GIAN (số khung hình D.fr / 60) và hạt giống → ván tất định, chơi hộ khôi phục chính xác bằng cách chạy lại các lần thả.
   Bóng chỉ phụ thuộc vị trí x lúc thả + thời điểm thả: rơi tự do (trọng lực), nảy lên mặt trên các thanh chắn đang chạy ngang, bị gió đẩy lệch (level cao / loại Bóng xoáy), chạm sàn:
   trúng lỗ nếu tâm bóng nằm trong lỗ (|dx| <= nửa lỗ - CAP), sát mép thì NẢY MÉP (bật lên rơi lại, tối đa 2 lần), còn lại là trượt. fallStep dùng chung cho ván thật và bộ mô phỏng của bot/bài đo. */
const W = 360, H = 480, DY = 84, FY = 402, R = 11, GRAV = 900, CAP = R * .3, TAU = Math.PI * 2, BALLS = 10, BY0 = 170, BYS = 150;
/* 12 level hữu hạn: hw = nửa bề rộng lỗ, nh = số lỗ, sp = tốc độ lỗ (px/s), ob/bw/ov = số thanh chắn / bề rộng / tốc độ, wd = gió, lives = số mạng, gold = có lỗ vàng nhỏ (200 điểm).
   Level 12 là thử thách không ai qua nổi: lỗ nhỏ hơn quả bóng, chạy 420 px/s, 4 thanh chắn rộng chạy nhanh, gió mạnh, chỉ 1 mạng. */
const LVC = [{ hw: 40, nh: 1, sp: 45, ob: 0, bw: 0, ov: 0, wd: 0, lives: 3, gold: 0 }, { hw: 34, nh: 1, sp: 80, ob: 0, bw: 0, ov: 0, wd: 0, lives: 3, gold: 0 },
  { hw: 30, nh: 2, sp: 90, ob: 0, bw: 0, ov: 0, wd: 0, lives: 3, gold: 1 }, { hw: 28, nh: 2, sp: 115, ob: 1, bw: 64, ov: 50, wd: 0, lives: 3, gold: 1 },
  { hw: 26, nh: 3, sp: 130, ob: 1, bw: 70, ov: 70, wd: 0, lives: 3, gold: 1 }, { hw: 24, nh: 3, sp: 150, ob: 2, bw: 70, ov: 80, wd: 0, lives: 3, gold: 1 },
  { hw: 22, nh: 3, sp: 170, ob: 2, bw: 76, ov: 95, wd: .5, lives: 3, gold: 1 }, { hw: 20, nh: 3, sp: 190, ob: 2, bw: 80, ov: 110, wd: 1, lives: 2, gold: 1 },
  { hw: 18, nh: 4, sp: 210, ob: 3, bw: 80, ov: 120, wd: 1.2, lives: 2, gold: 1 }, { hw: 16, nh: 4, sp: 230, ob: 3, bw: 84, ov: 135, wd: 1.5, lives: 2, gold: 1 },
  { hw: 14, nh: 4, sp: 250, ob: 3, bw: 86, ov: 150, wd: 1.8, lives: 2, gold: 1 }, { hw: 6, nh: 5, sp: 420, ob: 4, bw: 130, ov: 300, wd: 3, lives: 1, gold: 1 }];
const TX_MAX = LVC.length;
const LVN = [["🌱", "Dễ", "Easy"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🎯", "Chuẩn xác", "Precise"], ["💀", "Cực khó", "Insane"],
  ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🐉", "Rồng lửa", "Dragon"], ["💎", "Kim cương", "Diamond"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Đua giờ (hết giờ thua) · 2 Bóng xoáy (gió mạnh luôn bật) · 3 Lỗ nhấp nháy (lỗ chỉ nuốt bóng khi đang sáng) */
const CFG = [{ time: 0, wind: 0, blink: 0 }, { time: 1, wind: 0, blink: 0 }, { time: 0, wind: 1, blink: 0 }, { time: 0, wind: 0, blink: 1 }];
/* vật chuyển động ngang: k = 0 đảo chiều mượt (sin), 1 đảo chiều đều (tam giác), 2 chạy vòng (ra mép này vào mép kia). hw = nửa bề rộng */
function hx(h, t) {
  if (h.k === 0) return h.cx + h.A * Math.sin(h.w * t + h.ph);
  if (h.k === 1) { const p = ((h.w * t + h.ph) / Math.PI) % 2, f = Math.abs((p < 0 ? p + 2 : p) - 1); return h.cx - h.A + 2 * h.A * f; }
  const M = W + 2 * h.hw; return (((h.x0 + h.dir * h.sp * t) % M) + M) % M - h.hw;
}
const holeOn = (h, t) => !h.bl || ((t + h.bo) % 2.4) < 1.6;   /* lỗ nhấp nháy: sáng 1.6s, tắt 0.8s */
const windAt = (D, t) => D.wd * 55 * Math.sin(t * .8 + D.wph);
function genCourse(seed, L, C) {
  const R0 = sub(seed, 23), H0 = [], B0 = [], n = L.nh;
  const mover = (i, cnt, sp, hw) => { const k = (i + Math.floor(R0() * 3)) % 3, A = Math.min(130, W / (2 * cnt) + 34 + R0() * 20);
    return { k, cx: W * (i + .5) / cnt, A, w: k === 0 ? sp / A : sp * Math.PI / (2 * A), ph: R0() * TAU, x0: R0() * (W + 2 * hw), dir: R0() < .5 ? -1 : 1, sp, hw }; };
  for (let i = 0; i < n; i++) {
    const gold = !!L.gold && n > 1 && i === n - 1, h = mover(i, n, L.sp * (.8 + R0() * .4), L.hw * (gold ? .66 : 1)); h.gold = gold; h.bl = C.blink ? 1 : 0; h.bo = R0() * 2.4; H0.push(h);
  }
  for (let j = 0; j < L.ob; j++) { const o = mover(j, L.ob, L.ov * (.75 + R0() * .5), L.bw / 2); o.y = BY0 + (j + .5) * BYS / L.ob; B0.push(o); }
  return { H: H0, B: B0, wd: Math.max(L.wd, C.wind ? 1.7 : 0), wph: R0() * TAU };
}
/* một bước vật lý (1/60 giây) của quả bóng b ở khung fr. Trả: 0 bình thường · 1 vào lỗ (b.h, b.d) · 2 trượt · 3 nảy thanh chắn · 4 nảy mép lỗ */
function fallStep(D, b, fr) {
  const t = fr / 60, dt = 1 / 60; let ev = 0;
  b.vx += windAt(D, t) * dt; b.vy += GRAV * dt; const py = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
  if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx) * .5; } else if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx) * .5; }
  if (b.vy > 0) for (const o of D.B) {
    const top = o.y - 5, bx = hx(o, t);
    if (py + R <= top + 2 && b.y + R > top && Math.abs(b.x - bx) < o.hw + R * .5) { b.y = top - R; b.vy = -b.vy * .42; b.vx += (b.x >= bx ? 1 : -1) * (60 + 40 * Math.abs(b.x - bx) / o.hw); ev = 3; break; }
  }
  if (b.vy > 0 && b.y + R >= FY) {
    let bi = -1, bd = 1e9;
    for (let i = 0; i < D.H.length; i++) { const h = D.H[i]; if (!holeOn(h, t)) continue; const d = Math.abs(b.x - hx(h, t)) - h.hw; if (d < bd) { bd = d; bi = i; } }
    if (bi >= 0 && bd <= -CAP) { b.h = bi; b.d = bd + D.H[bi].hw; b.y = FY; return 1; }
    b.y = FY - R;
    if (bi >= 0 && bd <= R * .6 && b.rb < 2) { b.rb++; b.vy = -Math.abs(b.vy) * .5; b.vx += (b.x >= hx(D.H[bi], t) ? 1 : -1) * 140; return 4; }
    return 2;
  }
  return ev;
}
/* mô phỏng thả bóng ở x tại khung fr0 (bot / bài đo): trả {hit, fr, d} — giống hệt ván thật vì dùng chung fallStep */
function simDrop(D, x, fr0) {
  const b = { x, y: DY, vx: 0, vy: 0, rb: 0, h: -1, d: 0 };
  for (let i = 0; i < 420; i++) { const e = fallStep(D, b, fr0 + 1 + i); if (e === 1 || e === 2) return { hit: e === 1, fr: fr0 + 1 + i, d: b.d, h: b.h }; }
  return { hit: false, fr: fr0 + 420, d: 0, h: -1 };
}
