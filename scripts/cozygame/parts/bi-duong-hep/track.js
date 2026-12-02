/* Bi Lăn Trên Đường Hẹp — con đường + sinh đề. Bi tự lăn tiến với tốc độ không đổi; người chơi chỉ lái NGANG (kéo ngón tay) và CHẠM để nhảy qua khe.
   Toạ độ thế giới: s = quãng đường đã lăn (đơn vị), x = lệch ngang so với giữa màn. Con đường là hàm của s: tâm c(s) uốn lượn, nửa bề rộng hw(s) hẹp dần, có khe hở (gap) phải nhảy.
   Đề sinh theo hạt giống nên mọi người cùng ngày thấy cùng một con đường; level cuối cố ý bất khả (đường cực hẹp + tốc độ cực nhanh + khe dài hơn thời gian bay). */
const W = 360, H = 480, YB = 372, YH = 92, FOC = 170, DMAX = 1150, SL = 14;   /* khung vẽ, toạ độ bi trên màn, đường chân trời, tiêu cự giả 3D, tầm nhìn, độ dài một lát */
const BALL_R = 10, AIR_T = .62, GRAV = 900, MAXLAT = 340, XLIM = 172, GEMS = 24;
/* 10 level hữu hạn: len = độ dài, v = tốc độ, h0→h1 = nửa bề rộng đầu→cuối, amp = biên độ uốn, lam = bước sóng, gaps = số khe, pin = số chỗ thắt. Level cuối bất khả */
const LVC = [{ len: 2600, v: 150, h0: 60, h1: 50, amp: 34, lam: 260, gaps: 0, pin: 0 }, { len: 2900, v: 162, h0: 56, h1: 46, amp: 46, lam: 250, gaps: 1, pin: 0 },
  { len: 3200, v: 176, h0: 52, h1: 42, amp: 58, lam: 240, gaps: 2, pin: 1 }, { len: 3500, v: 190, h0: 48, h1: 38, amp: 70, lam: 230, gaps: 3, pin: 1 },
  { len: 3800, v: 204, h0: 44, h1: 35, amp: 82, lam: 220, gaps: 4, pin: 2 }, { len: 4100, v: 218, h0: 41, h1: 32, amp: 92, lam: 210, gaps: 5, pin: 2 },
  { len: 4400, v: 232, h0: 38, h1: 29, amp: 100, lam: 200, gaps: 6, pin: 3 }, { len: 4700, v: 246, h0: 35, h1: 27, amp: 108, lam: 195, gaps: 7, pin: 3 },
  { len: 5000, v: 260, h0: 32, h1: 24, amp: 116, lam: 190, gaps: 8, pin: 4 }, { len: 5800, v: 470, h0: 16, h1: 12, amp: 170, lam: 95, gaps: 16, pin: 6 }];
const BH_MAX = LVC.length;
const LVN = [["🌱", "Dễ", "Easy"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🧭", "Chênh vênh", "Wobbly"],
  ["💀", "Cực khó", "Insane"], ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Tốc độ (bi nhanh ×1.3) · 2 Gió mạnh (gió thổi ngang) · 3 Ván lắc (đường lắc lư như sóng) */
const CFG = [{ spd: 1, wind: 0, wob: 0 }, { spd: 1.3, wind: 0, wob: 0 }, { spd: 1, wind: 1, wob: 0 }, { spd: 1, wind: 0, wob: 1 }];
const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
/* sinh đường: phase uốn, khe hở, chỗ thắt, đá quý. Mọi thứ tính từ R = sub(seed, 23) nên tất định */
function genTrack(seed, L, spd) {
  const R = sub(seed, 23), v = L.v * spd, last = L === LVC[BH_MAX - 1];
  const T = { len: L.len, L, v, p1: R() * 6.283, p2: R() * 6.283, pins: [], gaps: [], gems: [], endHw: L.h1 * 1.9, wp: R() * 6.283 };
  const gapLen = v * (last ? 1.15 : .28 + .015 * (L === LVC[0] ? 0 : LVC.indexOf(L)));   /* thời gian khe = 0.28..0.42 giây (< thời gian bay 0.62) ; level cuối 1.15 giây = bất khả */
  const lo = L.len * .14, hi = L.len * .9, n = L.gaps, seg = (hi - lo) / Math.max(1, n);
  for (let i = 0; i < n; i++) { const a = lo + i * seg + seg * .2 + R() * seg * .5; T.gaps.push({ a, b: a + gapLen }); }
  for (let i = 0; i < L.pin; i++) T.pins.push(L.len * (.2 + .7 * (i + R() * .7) / Math.max(1, L.pin)));
  const free = GEMS - n, step = (L.len * .88) / Math.max(1, free);
  for (let i = 0; i < free; i++) {
    let s = L.len * .08 + i * step + R() * step * .6; T.gems.push({ s, off: (R() * 2 - 1) * .55, air: false });
  }
  for (const g of T.gaps) T.gems.push({ s: (g.a + g.b) / 2, off: 0, air: true });   /* đá quý trên không giữa khe: phải nhảy mới ăn */
  T.gems.sort((p, q) => p.s - q.s);
  /* đá quý thường không nằm trong khe hay sát khe */
  for (const g of T.gems) if (!g.air) for (const k of T.gaps) if (g.s > k.a - 30 && g.s < k.b + 30) g.s = k.a - 40;
  return T;
}
function baseCenter(T, s) {
  const r = smooth((s - 250) / 500), L = T.L;
  return r * L.amp * (.62 * Math.sin(s / L.lam + T.p1) + .38 * Math.sin(s / (L.lam * .43) + T.p2));
}
const wobAmp = D => D.CF.wob ? 14 + 2 * D.lv : 0;
/* tâm đường tại quãng s (dt = thời gian nhìn trước, dùng cho bot và ván lắc) */
function centerAt(D, s, dt) {
  let c = baseCenter(D.T, s);
  if (D.CF.wob) c += wobAmp(D) * smooth((s - 200) / 300) * Math.sin((D.time + (dt || 0)) * 2.1 + s / 90 + D.T.wp);
  return c;
}
function hwAt(T, s) {
  if (s >= T.len) return T.endHw;
  let w = T.L.h0 + (T.L.h1 - T.L.h0) * Math.max(0, s / T.len);
  if (s < 140) w *= 1.12;
  let pin = 0; for (const p of T.pins) pin = Math.max(pin, 1 - Math.abs(s - p) / 80);
  return w * (1 - .3 * smooth(pin));
}
const inGap = (T, s) => { for (const g of T.gaps) if (s > g.a && s < g.b) return g; return null; };
const windAt = D => D.CF.wind ? (90 + 12 * D.lv) * Math.sin(D.time * .55 + D.T.wp) * (.65 + .35 * Math.sin(D.time * 1.37)) : 0;
const onPath = (D, s, x) => s < D.T.len + 170 && s > -140 && !inGap(D.T, s) && Math.abs(x - centerAt(D, s)) <= hwAt(D.T, s) + 1;
