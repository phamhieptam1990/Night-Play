/* Thổi Bóng Bay Sắp Nổ — bàn + sinh đề. Mỗi ván là một chuỗi n quả bóng; mỗi quả có NGƯỠNG NỔ ẨN b (độ to 0..1) bốc theo hạt giống,
   nên daily/thách đấu/đấu lại cho đúng một bộ bóng. Giữ tay = thổi to dần (độ to s tăng theo v mỗi giây); s chạm b là NỔ (mất điểm quả đó); thả tay trước đó = CHỐT điểm = s × hệ số × 250.
   Trước ngưỡng nổ có "vùng báo" rộng w (độ to): bóng rung, đổi đỏ, kêu cót két. Ở level cuối vùng báo gần bằng 0 và ngưỡng nằm trong dải rất hẹp. */
const W = 360, H = 480, PADT = 62, CXB = 180, CYB = 262;
/* level HỮU HẠN (12): n = số bóng, w = vùng báo, v = tốc độ thổi, lo/hi = dải ngưỡng nổ, g = mục tiêu (tỉ lệ điểm / điểm hoàn hảo), kd = trọng số loại bóng [thường, mỏng, cứng, sao, thú, nhát] */
const LVC = [
  { n: 5, w: .30, v: .24, lo: .40, hi: .95, g: .22, kd: [6, 0, 0, 2, 0, 0] }, { n: 5, w: .27, v: .26, lo: .36, hi: .95, g: .28, kd: [5, 1, 0, 2, 0, 1] },
  { n: 6, w: .24, v: .28, lo: .34, hi: .95, g: .34, kd: [5, 1, 1, 2, 1, 1] }, { n: 6, w: .21, v: .30, lo: .32, hi: .95, g: .40, kd: [4, 2, 1, 2, 1, 1] },
  { n: 6, w: .185, v: .33, lo: .30, hi: .95, g: .45, kd: [4, 2, 1, 2, 2, 1] }, { n: 7, w: .165, v: .36, lo: .28, hi: .94, g: .50, kd: [3, 2, 2, 2, 2, 2] },
  { n: 7, w: .145, v: .39, lo: .28, hi: .92, g: .55, kd: [3, 2, 2, 2, 2, 2] }, { n: 7, w: .13, v: .42, lo: .26, hi: .90, g: .60, kd: [3, 3, 2, 2, 2, 2] },
  { n: 8, w: .12, v: .45, lo: .26, hi: .88, g: .62, kd: [2, 3, 3, 2, 2, 2] }, { n: 8, w: .105, v: .48, lo: .24, hi: .86, g: .67, kd: [2, 3, 3, 2, 2, 2] },
  { n: 8, w: .09, v: .52, lo: .22, hi: .84, g: .72, kd: [2, 3, 3, 3, 2, 2] }, { n: 8, w: .006, v: .95, lo: .28, hi: .36, g: .92, kd: [1, 1, 1, 1, 1, 1] }];
const BB_MAX = LVC.length;
const LVN = [["🌱", "Dễ", "Easy"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🧭", "Căng thẳng", "Tense"], ["💀", "Cực khó", "Insane"],
  ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🐉", "Rồng lửa", "Dragon"], ["💎", "Kim cương", "Diamond"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Đua giờ (tổng thời gian có hạn) · 2 Bóng giả (rung nhầm, không nhãn) · 3 Gió (bóng đảo, che dấu hiệu, thước đo ẩn) */
const CFG = [{ time: 0, fake: 0, wind: 0 }, { time: 1, fake: 0, wind: 0 }, { time: 0, fake: 1, wind: 0 }, { time: 0, fake: 0, wind: 1 }];
/* loại bóng: m = hệ số điểm, b = nhân ngưỡng nổ, wk = nhân vùng báo, vk = nhân tốc độ thổi */
const KINDS = [
  { id: "nor", vi: "Bóng thường", en: "Plain", m: 1, b: 1, wk: 1, vk: 1 },
  { id: "thin", vi: "Bóng mỏng · nổ sớm", en: "Thin · pops early", m: 1.25, b: .6, wk: .7, vk: 1.15 },
  { id: "hard", vi: "Bóng cứng · trụ lâu", en: "Tough · lasts", m: .8, b: 1.25, wk: 1.25, vk: .85 },
  { id: "star", vi: "Bóng sao · điểm ×2", en: "Star · ×2 points", m: 2, b: .88, wk: .6, vk: 1 },
  { id: "pet", vi: "Bóng gấu · điểm ×1,6", en: "Bear · ×1.6 points", m: 1.6, b: .95, wk: .75, vk: 1 },
  { id: "shy", vi: "Bóng nhát · rung sớm", en: "Shy · shakes early", m: 1.1, b: 1, wk: 1, vk: 1 }];
const PTS = 250;
const ptsOf = (B, s) => Math.round(s * B.m * PTS);
/* bóng thứ i của đề: tất định theo hạt giống */
function genDeck(seed, L, CF) {
  const rnd = mulberry32(seed ^ 0x5bd1e995), deck = [], tot = L.kd.reduce((a, b) => a + b, 0);
  for (let i = 0; i < L.n; i++) {
    let r = rnd() * tot, k = 0; while (k < 5 && r >= L.kd[k]) { r -= L.kd[k]; k++; }
    const KD = KINDS[k], u = rnd(), b0 = L.lo + (L.hi - L.lo) * u, b = Math.max(.16, Math.min(.97, k === 0 || k === 5 ? b0 : b0 * KD.b + (k === 2 ? .05 : 0)));
    const B = { k, b, w: Math.min(.5, L.w * KD.wk), v: L.v * KD.vk * (.92 + rnd() * .16), m: KD.m, col: (rnd() * 6) | 0, fk: null, ph: rnd() * 6.283 };
    if (k === 5) B.fk = [.12 + rnd() * .1, Math.min(b - B.w - .02, .5 + rnd() * .2)];   /* nhát: rung từ rất sớm, có nhãn báo trước */
    else if (CF.fake && rnd() < .65 && b - B.w > .3) { const a = .14 + rnd() * (b - B.w - .3); B.fk = [a, a + .09 + rnd() * .06, 1]; }   /* bóng giả: rung nhầm, KHÔNG có nhãn */
    B.safe = Math.max(.05, L.lo * KD.b - .02);   /* dưới mốc này chắc chắn không nổ (thước đo xanh) */
    deck.push(B);
  }
  return deck;
}
const perfectOf = deck => deck.reduce((a, B) => a + ptsOf(B, B.b), 0);
