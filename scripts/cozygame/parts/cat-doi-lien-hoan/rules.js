/* Cắt Đôi Liên Hoàn — luật + sinh đề. Một miếng bánh hình chữ nhật hiện ra; người chơi kéo ngón tay (kéo tương đối, ngón không che miếng) để đặt lưỡi dao rồi nhả tay là cắt, MỤC TIÊU: cắt ĐÚNG GIỮA.
   Cắt dọc cạnh dài hơn (nên hướng cắt đổi xen kẽ); nửa to hơn được giữ lại, phóng lên đầy khung thành miếng kế tiếp (liên hoàn n nhát). Lệch quá dung sai (tol, tính theo cạnh) = mất 1 trong 3 mạng.
   Đề sinh TẤT ĐỊNH theo hạt giống (sub(seed,7)): miếng bánh, hình dạng đầu, vị trí lưỡi dao lúc bắt đầu mỗi nhát. */
const W = 360, H = 480, CD_MAX = 10, LIVES = 3, DS = 300, CY = 236;
/* 10 level hữu hạn: n = số nhát, tol = dung sai (phần cạnh, 0,5 ± tol), g = vạch giữa (2 luôn có, 1 chỉ 2 nhát đầu, 0 không có), tl = giới hạn giây mỗi nhát (0 = không), wob = biên độ lưỡi rung (phần cạnh).
   Level 10 (cuối) phi nhân: dung sai 0,4% cạnh (≈ 1 px), 24 nhát, 1,2 giây mỗi nhát, lưỡi rung mạnh — người thường không qua được. */
const LVC = [{ n: 6, tol: .15, g: 2, tl: 0, wob: 0 }, { n: 7, tol: .12, g: 2, tl: 0, wob: 0 }, { n: 8, tol: .1, g: 2, tl: 9, wob: 0 }, { n: 8, tol: .08, g: 1, tl: 8, wob: 0 },
  { n: 9, tol: .07, g: 1, tl: 7, wob: 0 }, { n: 10, tol: .06, g: 1, tl: 6, wob: .006 }, { n: 10, tol: .05, g: 0, tl: 5, wob: .01 }, { n: 12, tol: .04, g: 0, tl: 4, wob: .014 },
  { n: 14, tol: .03, g: 0, tl: 3, wob: .02 }, { n: 24, tol: .004, g: 0, tl: 1.2, wob: .04 }];
const LVN = [["🐣", "Nhập môn", "Rookie"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🧭", "Lắt léo", "Tricky"],
  ["💀", "Cực khó", "Insane"], ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Đua giờ (đồng hồ tổng) · 2 Không vạch (bỏ vạch giữa) · 3 Lưỡi rung (lưỡi dao rung qua lại) */
const CFG = [{ clock: 0, ng: 0, wb: 0 }, { clock: 1, ng: 0, wb: 0 }, { clock: 0, ng: 1, wb: 0 }, { clock: 0, ng: 0, wb: .02 }];
const PERF = .008;   /* lệch ≤ 0,8% cạnh = "Chuẩn!" */
function genRounds(seed, L) {
  const R = sub(seed, 7), asp = 1 + R() * .8, wide = R() < .5, rs = [];
  for (let i = 0; i < L.n; i++) { const s = R() < .5 ? -1 : 1; rs.push({ b0: .5 + s * (.14 + .2 * R()) }); }
  return { pw: wide ? asp : 1, ph: wide ? 1 : asp, item: Math.floor(R() * 4), rs };
}
const axisOf = (w, h) => w >= h ? "x" : "y";
const rectOf = (w, h) => { const s = DS / Math.max(w, h); return { x: W / 2 - w * s / 2, y: CY - h * s / 2, w: w * s, h: h * s }; };
