/* Cắt Đôi Liên Hoàn — luật + sinh đề. Một cái bánh nguyên (thanh ngang) được cắt đôi ĐÚNG GIỮA (nhát 1 → 1/2), rồi NỬA CÒN LẠI lại cắt đôi (→ 1/4), rồi 1/8, 1/16… liên hoàn.
   Người chơi kéo ngón tay (kéo tương đối) để đặt lưỡi dao rồi nhả tay là cắt. Phần cắt rời bay xuống khay và xếp thành chuỗi 1/2, 1/4, 1/8… (hiện rõ phân số); phần còn lại trượt vào GIỮA khung và giữ nguyên cỡ thật (nhỏ dần 1/2, 1/4…), không phóng to.
   Độ lệch đo theo phần đang cắt; dung sai tol của nhát k (tính theo phần đó) = min(0,4, tol×1,12^k) — phần càng nhỏ càng khó vì cả bước kéo lẫn mắt đều phải chuẩn từng điểm ảnh. Lệch quá = mất 1 trong 3 mạng.
   Đề sinh TẤT ĐỊNH theo hạt giống (sub(seed,7)): món bánh, vị trí lưỡi dao lúc bắt đầu mỗi nhát, bên bị cắt rời mỗi nhát. */
const W = 360, H = 480, CD_MAX = 10, LIVES = 3, CK_X = 20, CK_W = 320, CK_Y = 84, CK_H = 108, TOLG = 1.12;
/* 10 level hữu hạn: n = số nhát liên hoàn, tol = dung sai nhát đầu (phần của miếng đang cắt, 0,5 ± tol), g = vạch giữa (2 luôn có, 1 chỉ 2 nhát đầu, 0 không có), tl = giới hạn giây mỗi nhát (0 = không), wob = biên độ lưỡi rung (phần của miếng đang cắt).
   Level 10 (cuối) phi nhân: dung sai 0,4% phần đang cắt (nhát đầu), 24 nhát liên hoàn (phần cuối nhỏ cỡ 1/16 triệu cái bánh), 1,2 giây mỗi nhát, lưỡi rung mạnh — người thường không qua được. */
const LVC = [{ n: 6, tol: .15, g: 2, tl: 0, wob: 0 }, { n: 7, tol: .12, g: 2, tl: 0, wob: 0 }, { n: 8, tol: .1, g: 2, tl: 9, wob: 0 }, { n: 8, tol: .08, g: 1, tl: 8, wob: 0 },
  { n: 9, tol: .07, g: 1, tl: 7, wob: 0 }, { n: 10, tol: .06, g: 1, tl: 6, wob: .006 }, { n: 10, tol: .05, g: 0, tl: 5, wob: .01 }, { n: 12, tol: .04, g: 0, tl: 4, wob: .014 },
  { n: 14, tol: .03, g: 0, tl: 3, wob: .02 }, { n: 24, tol: .004, g: 0, tl: 1.2, wob: .04 }];
const LVN = [["🐣", "Nhập môn", "Rookie"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🧭", "Lắt léo", "Tricky"],
  ["💀", "Cực khó", "Insane"], ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Đua giờ (đồng hồ tổng) · 2 Không vạch (bỏ vạch giữa) · 3 Lưỡi rung (lưỡi dao rung qua lại) */
const CFG = [{ clock: 0, ng: 0, wb: 0 }, { clock: 1, ng: 0, wb: 0 }, { clock: 0, ng: 1, wb: 0 }, { clock: 0, ng: 0, wb: .02 }];
const PERF = .008;   /* lệch ≤ 0,8% cạnh = "Chuẩn!" */
const tolAt = (tol, k) => Math.min(.4, tol * Math.pow(TOLG, k));   /* dung sai tương đối của nhát thứ k (0 = nhát đầu) */
const fracTxt = k => "1/" + Math.pow(2, k);                          /* nhát k (1,2,3…) cắt rời phần 1/2^k */
function genRounds(seed, L) {
  const R = sub(seed, 7), rs = [];
  for (let i = 0; i < L.n; i++) { const s = R() < .5 ? -1 : 1; rs.push({ b0: .5 + s * (.14 + .2 * R()), side: R() < .5 ? -1 : 1 }); }
  return { item: Math.floor(R() * 4), rs };
}
/* hình chữ nhật (toạ độ canvas) của đoạn s = {x, len} (đơn vị: chiều dài cả cái bánh) */
const rectOf = s => ({ x: CK_X + s.x * CK_W, y: CK_Y, w: s.len * CK_W, h: CK_H });
