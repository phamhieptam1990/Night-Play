/* Màn hình máy của bài 11 (trạm chơi và sổ dùng chung). */
import { text, app, bubble, face, fit, round, INK } from "../core/phone-kit.js";

export const SEEN = [1, 40, 120, 300];

/* nhóm lớp nhận tin giật gân; lv = số lần chuyển tiếp, fake = đã soi nguồn */
export function news(c, W, H, { lv = 0, fake = false } = {}) {
  let y = app(c, W, H, "Nhóm lớp 10A");
  y = bubble(c, W, y, "TIN NÓNG!!! Mai cả trường nghỉ một tuần. Chuyển gấp!", { who: "Số lạ", size: 40 });
  if (fake) {
    round(c, W * 0.05, y, W * 0.9, H * 0.25, 30, "#fff3c9");
    ["Nguồn: tin-nong.example", "Trang lập hôm qua", "Trường không hề thông báo"].forEach((l, i) =>
      fit(c, l, W / 2, y + H * (0.04 + i * 0.047), W * 0.84, H * 0.036, "#5a3d00"));
    round(c, W * 0.2, y + H * 0.17, W * 0.6, H * 0.067, 16, "#c0261c");
    fit(c, "✕ TIN BỊA", W / 2, y + H * 0.206, W * 0.55, H * 0.048, "#fff");
  }
  /* mỗi chấm là 10 người đã thấy */
  const lit = Math.floor(SEEN[lv] / 10), top = H * 0.8;
  round(c, W * 0.05, top - 24, W * 0.9, H * 0.215, 26, "#2b2350");
  for (let k = 0; k < 30; k++) {
    c.beginPath(); c.arc(W * 0.12 + (k % 10) * W * 0.085, top + Math.floor(k / 10) * 30, 11, 0, 7);
    c.fillStyle = k < lit ? "#ffd65a" : "#534a80"; c.fill();
  }
  fit(c, "đã thấy: " + SEEN[lv], W / 2, H * 0.94, W * 0.8, H * 0.045, "#fff");
}

export const CASES = [
  { name: "Ảnh ngủ gật", post: "Ảnh thật nha cả lớp: Minh ngủ gật", mood: "sleep", law: [false, "Chặn: dùng ảnh bạn phải được bạn đồng ý"],
    moral: [false, "Chặn: đem bạn ra làm trò cười"] },
  { name: "Khoe điểm", post: "Tớ 10 điểm nè! (ngay dưới bài Minh buồn vì thi trượt)", mood: "happy", law: [true, "Lọt: luật không cấm khoe điểm mình"],
    moral: [false, "Chặn: bạn đang buồn mà"] },
];
/* bài đăng: posted = đã bấm đăng; law/moral = đã hạ tầng nào */
export function post(c, W, H, { n = 0, posted = false, law = false, moral = false } = {}) {
  const k = CASES[n], y = app(c, W, H, posted ? "Đã đăng" : "Sắp đăng", "#8a3f9a");
  round(c, W * 0.05, y - 20, W * 0.9, H * 0.34, 30, "#fff");
  text(c, k.post, W / 2, y + 20, W * 0.82, 36);
  face(c, W / 2, y + H * 0.21, H * 0.075, k.mood);
  if (posted) {
    round(c, W * 0.05, H * 0.515, W * 0.9, H * 0.075, 24, "#e2dcfa");
    fit(c, n ? "Minh đã tắt máy, không trả lời" : "Minh đã rời nhóm", W / 2, H * 0.553, W * 0.82, H * 0.042, "#8a1c4a");
  }
  [["LUẬT: Nhà nước bắt buộc", law, k.law, H * 0.61], ["ĐẠO ĐỨC: mình tự giác", moral, k.moral, H * 0.805]].forEach(([name, on, [pass, why], ty]) => {
    round(c, W * 0.05, ty, W * 0.9, H * 0.175, 26, on ? (pass ? "#d8f5df" : "#ffe0da") : "#d9d5ee");
    fit(c, name, W / 2, ty + H * 0.035, W * 0.8, H * 0.038, on ? (pass ? "#14532d" : "#8a1c10") : "#4a4470");
    text(c, on ? (pass ? "✓ " : "✕ ") + why : "chưa thử", W / 2, ty + H * 0.085, W * 0.82, 33, on ? INK : "#4a4470");
  });
}

export const RIGHTS = { name: "quyền đặt tên", sign: "quyền đứng tên", whole: "quyền giữ toàn vẹn" };
/* bản nhạc của Vy; act = việc vừa làm; live = trong cảnh chơi (Vy đứng ngoài nên không vẽ mặt) */
export function song(c, W, H, { act = "", live = false } = {}) {
  app(c, W, H, "Bài hát", "#0f7a6a", "#fff8ea");
  const title = act === "name" ? "Sân trường ướt nhẹp" : "Mưa trên sân trường";
  text(c, title, W / 2, H * 0.19, W * 0.88, 52, act === "name" ? "#b3261e" : INK);
  const by = act === "sign" ? "Sáng tác: TỚ" : act === "erase" ? "Sáng tác: ………" : "Sáng tác: Vy";
  const at = live ? 0.34 : 0.29;
  fit(c, by, W / 2, H * at, W * 0.8, H * 0.056, act === "sign" || act === "erase" ? "#b3261e" : "#0f5a48");
  const lines = act === "whole" ? ["Mưa rơi, mưa rơi,", "tan học đi ăn kem,", "bài vở bỏ đó đi!"] : ["Mưa rơi trên sân trường,", "tán phượng che hai đứa,",
    "giọt nào cũng thương."];
  lines.forEach((l, i) => fit(c, l, W / 2, H * (at + 0.12 + i * (live ? 0.1 : 0.07)), W * 0.88, H * (live ? 0.055 : 0.042),
    act === "whole" && i ? "#b3261e" : "#4a4470", 700));
  const bad = !!act;
  if (!live) face(c, W / 2, H * 0.73, H * 0.09, bad ? (act === "name" ? "sad" : "mad") : "happy");
  if (live) round(c, W * 0.05, H * 0.8, W * 0.9, H * 0.14, 30, bad ? "#ffe0da" : "#d8f5df");
  fit(c, bad ? "Vy: Ơ, bài của tớ mà!" : "Vy: Bài tớ viết đó.", W / 2, H * (live ? 0.872 : 0.9), W * 0.84, H * 0.05, bad ? "#b3261e" : INK);
}

export const DEALS = {
  copy: ["SAO CHÉP ĐI BÁN", "quyền sao chép"], rent: ["CHO THUÊ BẢN SAO", "quyền cho thuê"],
  remix: ["LÀM BẢN REMIX", "quyền làm tác phẩm phái sinh"], play: ["PHÁT CHO CẢ TRƯỜNG", "quyền truyền đạt tới công chúng"],
};
export function deal(c, W, H, { kind = "" } = {}) {
  app(c, W, H, "Bài hát của Vy", "#a34f12", "#fff8ea");
  round(c, W * 0.25, H * 0.18, W * 0.5, H * 0.3, 26, "#4a2fa0");
  fit(c, "♪", W / 2, H * 0.33, W * 0.3, H * 0.18, "#ffd65a");
  if (!kind) return void text(c, "Đem bản sao đi làm gì?", W / 2, H * 0.62, W * 0.84, 46);
  round(c, W * 0.45, H * 0.26, W * 0.42, H * 0.25, 22, "#ffd65a");
  fit(c, "bản sao", W * 0.66, H * 0.385, W * 0.34, H * 0.05, INK);
  text(c, DEALS[kind][0], W / 2, H * 0.6, W * 0.9, 46, "#8a3f00");
  text(c, "Đây là " + DEALS[kind][1], W / 2, H * 0.73, W * 0.86, 38);
  text(c, "Muốn làm phải được Vy cho phép", W / 2, H * 0.87, W * 0.86, 36, "#0f5a48");
}

/* hai máy tính và cửa hàng: on = [máy1, máy2] ("off" | "run" | "lock"), say = lời ở quầy */
export function computers(c, W, H, { m = ["off", "off"], keys = 1, say = "" } = {}) {
  app(c, W, H, "Phần mềm vẽ Cọ Xanh", "#1f5f8a", "#eef6ff");
  fit(c, "Mua " + keys + " quyền dùng = " + keys + " máy", W / 2, H * 0.19, W * 0.9, H * 0.052, "#8a3f00");
  m.forEach((s, i) => {
    const x = W * (0.06 + i * 0.47), y = H * 0.26;
    round(c, x, y, W * 0.41, H * 0.26, 22, "#2b2350");
    round(c, x + 14, y + 14, W * 0.41 - 28, H * 0.26 - 28, 12, s === "run" ? "#b8f08a" : s === "lock" ? "#ffb4a8" : "#55507a");
    fit(c, s === "run" ? "chạy tốt" : s === "lock" ? "BỊ KHOÁ" : "chưa cài", x + W * 0.205, y + H * 0.13, W * 0.32, H * 0.055, s === "off" ? "#fff" : INK);
    fit(c, "Máy " + (i + 1), x + W * 0.205, y + H * 0.3, W * 0.3, H * 0.045, INK);
  });
  if (say) {
    round(c, W * 0.05, H * 0.64, W * 0.9, H * 0.3, 30, "#fff");
    text(c, say, W / 2, H * 0.71, W * 0.82, 38);
  } else text(c, "Mã cài: 1 bản, 1 máy (ví dụ)", W / 2, H * 0.72, W * 0.82, 38);
}

export const LIC = [["share", "Chia sẻ lại"], ["remix", "Làm remix"], ["sell", "Đem bán"]];
export function licence(c, W, H, { ok = {}, hide = false } = {}) {
  app(c, W, H, "Giấy phép bài của tớ", "#0f7a6a", "#fff8ea");
  text(c, "Ai dùng cũng phải ghi tên tớ", W / 2, H * 0.21, W * 0.86, 40, "#0f5a48");
  LIC.forEach(([k, label], i) => {
    const y = H * (0.34 + i * 0.19), v = hide ? null : !!ok[k];
    round(c, W * 0.06, y, W * 0.88, H * 0.15, 28, v === null ? "#e2dcfa" : v ? "#d8f5df" : "#ffe0da");
    fit(c, label, W / 2, y + H * 0.05, W * 0.78, H * 0.048, INK);
    fit(c, v === null ? "?" : v ? "ĐƯỢC" : "KHÔNG", W / 2, y + H * 0.11, W * 0.5, H * 0.05, v === null ? "#4a4470" : v ? "#14532d" : "#8a1c10");
  });
}

export function chat(c, W, H, { step = 0 } = {}) {
  let y = app(c, W, H, "Vy");
  if (step === 1) {
    y = bubble(c, W, y, "Tớ lấy bài cậu đăng luôn rồi nha", { me: true });
    y = bubble(c, W, y, "Cậu chưa hỏi tớ! Gỡ xuống đi.", { who: "Vy" });
  } else if (step >= 2) {
    y = bubble(c, W, y, "Cho tớ dùng bài này cho video lớp nha? Tớ ghi tên cậu.", { me: true, size: 40 });
    y = bubble(c, W, y, "Ừ, ghi tên tớ. Đừng đem bán nha.", { who: "Vy", size: 40 });
    if (step === 3) {
      round(c, W * 0.05, y, W * 0.9, H * 0.2, 26, "#2b2350");
      fit(c, "Video lớp 10A", W / 2, y + H * 0.06, W * 0.8, H * 0.05, "#fff");
      fit(c, "Nhạc: Vy (được phép)", W / 2, y + H * 0.14, W * 0.8, H * 0.05, "#ffd65a");
    }
  } else bubble(c, W, y, "Bài mới của tớ nè, hay không?", { who: "Vy" });
}
