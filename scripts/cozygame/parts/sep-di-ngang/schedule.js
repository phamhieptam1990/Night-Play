/* Sếp Đi Ngang — bảng level + LỊCH SẾP. Bạn ngồi bàn làm việc, lén "chơi" để tích điểm thư giãn; sếp đi ngang hành lang sau lưng theo lịch bất ngờ.
   Mỗi lượt sếp ghé (visit) gồm các đoạn: warn (sếp đi tới, có dấu hiệu báo trước) → look (sếp đứng nhìn màn hình: phải đang ở màn LÀM VIỆC) → leave (sếp đi tiếp),
   riêng sếp "quay lại" có thêm away → back → look lần hai. Lịch là hàm THUẦN của (hạt giống, luồng, số thứ tự lượt) nên daily/thách đấu/chơi hộ khôi phục đúng. */
const W = 360, H = 480, R0 = 9;
/* level HỮU HẠN (12): dur = số giây, w = thời gian báo trước, wj = độ lệch ngẫu nhiên, l = sếp nhìn bao lâu, g0/g1 = khoảng nghỉ giữa các lượt, kd = trọng số loại sếp
   [thường, nhanh, quay lại, sếp phó], fk = tỉ lệ báo động giả, ck = tỉ lệ đồng nghiệp ho báo, nA = số trò mở khoá, g = mục tiêu (tỉ lệ so với điểm chuẩn), sw = nhân thời gian quay lại làm */
const LVC = [
  { dur: 40, w: 2.8, wj: .2, l: .9, g0: 5.5, g1: 8.5, kd: [1, 0, 0, 0], fk: 0, ck: 1, nA: 2, g: .2, sw: 1 },
  { dur: 40, w: 2.5, wj: .2, l: .9, g0: 5, g1: 8, kd: [5, 1, 0, 0], fk: 0, ck: 1, nA: 2, g: .26, sw: 1 },
  { dur: 42, w: 2.3, wj: .22, l: .95, g0: 4.5, g1: 7.5, kd: [4, 1, 1, 0], fk: .05, ck: .95, nA: 3, g: .31, sw: 1 },
  { dur: 42, w: 2.1, wj: .22, l: 1, g0: 4, g1: 7, kd: [4, 2, 1, 0], fk: .1, ck: .9, nA: 3, g: .36, sw: 1 },
  { dur: 44, w: 1.9, wj: .25, l: 1, g0: 3.8, g1: 6.5, kd: [3, 2, 1, 1], fk: .15, ck: .85, nA: 4, g: .4, sw: 1 },
  { dur: 44, w: 1.7, wj: .25, l: 1.05, g0: 3.5, g1: 6, kd: [3, 2, 2, 1], fk: .2, ck: .8, nA: 4, g: .44, sw: 1 },
  { dur: 45, w: 1.5, wj: .28, l: 1.1, g0: 3.2, g1: 5.5, kd: [2, 2, 2, 2], fk: .2, ck: .7, nA: 5, g: .48, sw: 1 },
  { dur: 45, w: 1.3, wj: .28, l: 1.1, g0: 3, g1: 5, kd: [2, 2, 2, 2], fk: .25, ck: .6, nA: 5, g: .52, sw: 1 },
  { dur: 46, w: 1.15, wj: .3, l: 1.15, g0: 2.6, g1: 4.6, kd: [2, 2, 3, 2], fk: .3, ck: .5, nA: 6, g: .56, sw: 1 },
  { dur: 46, w: 1, wj: .3, l: 1.2, g0: 2.4, g1: 4.2, kd: [2, 2, 3, 2], fk: .3, ck: .4, nA: 6, g: .6, sw: 1 },
  { dur: 48, w: .85, wj: .3, l: 1.25, g0: 2.2, g1: 3.8, kd: [2, 2, 3, 3], fk: .35, ck: .3, nA: 6, g: .64, sw: 1 },
  { dur: 48, w: .12, wj: .15, l: 1.2, g0: .4, g1: 1.6, kd: [1, 3, 3, 2], fk: .5, ck: 0, nA: 6, g: .92, sw: 1.3 }];   /* level 12: báo trước 0,12 giây < phản xạ người */
const SN_MAX = LVC.length;
const LVN = [["🌱", "Dễ", "Easy"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🧭", "Căng thẳng", "Tense"], ["💀", "Cực khó", "Insane"],
  ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🐉", "Rồng lửa", "Dragon"], ["💎", "Kim cương", "Diamond"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Đua giờ (ngắn, sếp dày, điểm nhanh) · 2 Sếp kép (hai luồng sếp từ hai phía) · 3 Phòng họp mở (hai màn hình, sếp chọn một màn để nhìn)
   st = số luồng sếp, mons = số màn hình, dm = nhân thời lượng, gm = nhân khoảng nghỉ, rm = nhân tốc độ điểm mỗi màn hình */
const CFG = [{ st: 1, mons: 1, dm: 1, gm: 1, rm: 1 }, { st: 1, mons: 1, dm: .65, gm: .7, rm: 1.5 }, { st: 2, mons: 1, dm: 1, gm: 1.5, rm: 1 }, { st: 1, mons: 2, dm: 1, gm: .85, rm: .62 }];
/* trò lén chơi: [emoji, tên vi, tên en, hệ số điểm, thời gian quay lại làm (giây), màu]. Sướng nhiều = quay lại chậm (ngủ gật phải ngồi dậy) */
const ACT = [["📱", "Lướt điện thoại", "Scroll phone", 1, .18, "#ff5fa2"], ["🍜", "Ăn vặt", "Snack", 1.3, .36, "#ff9a3d"], ["🧋", "Trà sữa", "Bubble tea", 1.55, .5, "#b98a5e"],
  ["💬", "Tám chuyện", "Gossip", 1.8, .6, "#37c2a5"], ["🎬", "Xem phim", "Movie", 2.1, .72, "#7a5cff"], ["😴", "Ngủ gật", "Nap", 2.8, 1.05, "#4a6fe0"]];
const PTS_STD = 1.5 * 2.2;   /* điểm chuẩn = giây × R0 × 1,5 (trò vừa) × 2,2 (hệ số tích luỹ vừa) */
const mult = st => 1 + Math.min(1.8, st * .45);   /* càng chơi lén liên tục càng sướng: ×1 → ×2,8 sau 4 giây */
const rateOf = (D, m) => R0 * ACT[m.act][3] * mult(m.st) * D.CF.rm;
const lvOf = (seed, mode) => mode === "free" ? Math.min(DIF, SN_MAX - 1) : seed % 3;
/* khoảng nghỉ trước lượt đầu của luồng si */
const firstCd = (seed, si, L, CF) => 2.2 + mulberry32(seed * 7 + si * 977 + 5)() * (L.g1 - L.g0) * .5 * CF.gm + si * 1.4;
/* lượt sếp thứ vi của luồng si: hàm thuần của hạt giống */
function genVisit(seed, si, vi, L, CF) {
  const r = mulberry32((seed ^ 0x51ed270b) + si * 7919 + vi * 104729 + 17), u = () => r();
  const gap = (L.g0 + u() * (L.g1 - L.g0)) * CF.gm, side = u() < .5 ? 0 : 1, mon = CF.mons > 1 ? (u() < .5 ? 0 : 1) : 0;
  if (u() < L.fk) return { fake: true, kd: -1, side, mon, gap: gap * .5, segs: [["fake", 1.1]] };   /* báo động giả: bác lao công đẩy xe qua + đồng nghiệp ho */
  const tot = L.kd.reduce((a, b) => a + b, 0); let kd = 0, x = u() * tot; while (kd < 3 && x >= L.kd[kd]) { x -= L.kd[kd]; kd++; }
  const w = Math.max(.1, L.w * [1, .55, 1, .8][kd] * (1 + (u() - .5) * 2 * L.wj)), lk = L.l * [1, .9, .9, .7][kd] * (.9 + u() * .2);
  const segs = [["warn", w], ["look", lk], ["leave", .8]];
  if (kd === 2) segs.splice(3, 0, ["away", .6 + u() * .8], ["back", Math.max(.1, Math.min(.5, w * .5))], ["look", lk * .8], ["leave", .8]), segs[2][1] = .7;
  return { fake: false, kd, side, mon, gap, cough: kd !== 3 && u() < L.ck, segs };
}
const goalOf = (L, CF) => Math.round(L.dur * CF.dm * R0 * PTS_STD * CF.rm * CF.mons * L.g);
