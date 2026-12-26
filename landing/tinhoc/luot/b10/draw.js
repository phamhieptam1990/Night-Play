/* Màn máy giả bài 10: khung dịch, đoạn văn dài, cây kho học liệu, bài giảng, lộ trình bốn chặng. */
import { app, text, INK } from "../core/phone-kit.js";
import { fit, round } from "../core/kit-nha-may.js";

export const VI = "Mưa như trút nước.";
/* câu dịch soạn sẵn để minh hoạ, không gọi dịch vụ ngoài */
export const EN = [null, "Rain like pouring water.", "It is pouring with rain."];
export const BACK = [null, "Mưa thích đổ nước.", "Trời đang mưa như trút."];
export const INPUTS = ["Chữ", "Tệp", "Giọng nói"];

export function translate(c, W, H, { out = 0, back = false, input = 0 } = {}) {
  app(c, W, H, "Dịch trực tuyến", "#2f5fb8", "#eef4ff");
  INPUTS.forEach((n, i) => {
    round(c, W * (0.04 + i * 0.315), H * 0.14, W * 0.29, H * 0.085, 24, i === input ? "#1d2a55" : "#fff");
    fit(c, (i === input ? "✓ " : "") + n, W * (0.185 + i * 0.315), H * 0.183, W * 0.26, H * 0.046, i === input ? "#fff" : INK);
  });
  const box = (y, lang, str, bg, ink) => {
    round(c, W * 0.04, y, W * 0.92, H * 0.19, 26, bg);
    fit(c, lang, W / 2, y + H * 0.042, W * 0.84, H * 0.042, "#35508f");
    text(c, str, W / 2, y + H * (str.length > 24 ? 0.098 : 0.12), W * 0.84, 40, ink || INK);
  };
  box(H * 0.245, "Nguồn: Tiếng Việt", VI, "#fff");
  box(H * 0.45, "Đích: Tiếng Anh", out ? EN[out] : "chưa dịch", out === 1 ? "#fff1c2" : out === 2 ? "#d8f5df" : "#fff", out ? INK : "#5a6385");
  if (back && out) box(H * 0.655, "Dịch ngược về tiếng Việt", (out === 1 ? "✕ " : "✓ ") + BACK[out], out === 1 ? "#ffe0da" : "#d8f5df");
  else box(H * 0.655, "Dịch ngược về tiếng Việt", "bấm để xem", "#e6e9f5", "#4a5378");
  fit(c, "Câu ví dụ soạn sẵn", W / 2, H * 0.93, W * 0.9, H * 0.042, "#35508f");
}

const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
/* n = số kí tự đã dán; split = đã chia hai lần */
export function longText(c, W, H, { n = 0, split = false, done = false } = {}) {
  app(c, W, H, "Dịch trực tuyến", "#2f5fb8", "#eef4ff");
  const lines = (y, h, k, color) => {
    for (let i = 0; i < k; i++) round(c, W * 0.1, y + i * h, W * (0.8 - (i % 3) * 0.09), h * 0.45, h * 0.22, color);
  };
  if (split) {
    [0, 1].forEach((i) => {
      const y = H * (0.17 + i * 0.34);
      round(c, W * 0.04, y, W * 0.92, H * 0.3, 26, "#d8f5df");
      lines(y + H * 0.035, H * 0.033, 5, "#3d8a5a");
      fit(c, `✓ Lần ${i + 1}: 3 000 kí tự`, W / 2, y + H * 0.245, W * 0.82, H * 0.05, "#14532d");
    });
    text(c, "Cả đoạn đã được dịch đủ", W / 2, H * 0.9, W * 0.88, 40, "#14532d");
    return;
  }
  const shown = Math.min(n, 5000), full = n > 5000;
  round(c, W * 0.04, H * 0.16, W * 0.92, H * 0.56, 26, full ? "#ffe0da" : "#fff");
  if (shown) lines(H * 0.19, H * 0.033, Math.round(shown / 320), done ? "#3d8a5a" : "#6a76a8");
  else text(c, "Dán đoạn văn vào đây", W / 2, H * 0.43, W * 0.8, 40, "#5a6385");
  round(c, W * 0.04, H * 0.75, W * 0.92, H * 0.11, 26, full ? "#b3261e" : "#1d2a55");
  fit(c, `${full ? "ĐẦY " : ""}${num(shown)} / 5 000 kí tự`, W / 2, H * 0.807, W * 0.84, H * 0.058, "#fff");
  if (full) fit(c, `${num(n - 5000)} kí tự rơi ra ngoài`, W / 2, H * 0.915, W * 0.9, H * 0.05, "#8a1c10");
  else if (done) fit(c, "Đã dịch đoạn này", W / 2, H * 0.915, W * 0.9, H * 0.05, "#14532d");
}

export const SUBJECTS = ["Tin học", "Toán", "Ngữ văn"];
/* path = các ngăn đã mở; view: "tree" | "desc" | "play" | "mit" */
export function library(c, W, H, { path = [], view = "tree", subj = 0, t = 0 } = {}) {
  app(c, W, H, "igiaoduc.vn", "#1f7a5a", "#effaf3");
  if (view === "mit") {
    round(c, W * 0.06, H * 0.18, W * 0.88, H * 0.62, 34, "#fff");
    fit(c, "2002", W / 2, H * 0.31, W * 0.7, H * 0.15, "#8a3f00");
    text(c, "MIT mở nội dung giảng dạy cho mọi người", W / 2, H * 0.45, W * 0.76, 42);
    text(c, "Học liệu mở bắt đầu từ đó", W / 2, H * 0.68, W * 0.76, 38, "#14532d");
    fit(c, "Dùng miễn phí · 0 đồng", W / 2, H * 0.89, W * 0.86, H * 0.052, "#14532d");
    return;
  }
  if (view === "play" || view === "desc") {
    fit(c, "Bài giảng " + SUBJECTS[subj], W / 2, H * 0.18, W * 0.9, H * 0.055, INK);
    round(c, W * 0.06, H * 0.23, W * 0.88, H * 0.38, 26, "#1d2a55");
    if (view === "desc") {
      text(c, "Mô tả: bài giảng mở, ai cũng xem được, không mất tiền.", W / 2, H * 0.33, W * 0.76, 40, "#fff");
      round(c, W * 0.14, H * 0.68, W * 0.72, H * 0.12, 40, "#ffcf5c");
      fit(c, "▶ Học trực tuyến", W / 2, H * 0.742, W * 0.62, H * 0.055, "#1b1440");
      return;
    }
    const k = Math.floor(t * 3);
    ["#ff8a65", "#ffd65a", "#5cc9a7"].forEach((col, i) => {
      if (i > k) return;
      round(c, W * (0.14 + i * 0.26), H * (0.34 - i * 0.02), W * 0.2, H * (0.16 + i * 0.02), 18, col);
      fit(c, String(i + 1), W * (0.24 + i * 0.26), H * 0.42, W * 0.14, H * 0.08, "#1d2a55");
    });
    round(c, W * 0.1, H * 0.66, W * 0.8, H * 0.035, 14, "#cfd6ee");
    round(c, W * 0.1, H * 0.66, W * 0.8 * Math.max(0.04, t), H * 0.035, 14, "#1f7a5a");
    text(c, t >= 1 ? "✓ Đã học xong bài giảng" : "Đang học trực tuyến...", W / 2, H * 0.78, W * 0.86, 40, "#14532d");
    fit(c, "Học liệu mở · miễn phí", W / 2, H * 0.91, W * 0.86, H * 0.048, "#14532d");
    return;
  }
  /* cây ba cấp: mỗi cấp một hàng ô */
  const rows = [["Mục lớn", ["1", "2", "3"]], ["Nhánh", ["1", "2", "3"]], ["Môn học", SUBJECTS]];
  rows.forEach(([name, list], r) => {
    const y = H * (0.15 + r * 0.25), open = r <= path.length;
    fit(c, `Cấp ${r + 1}: ${name}`, W / 2, y + H * 0.04, W * 0.9, H * 0.047, open ? "#14532d" : "#5a6385");
    list.forEach((s, i) => {
      const on = path[r] === i;
      round(c, W * (0.05 + i * 0.31), y + H * 0.08, W * 0.28, H * 0.12, 24, on ? "#1d2a55" : open ? "#fff" : "#dfe4ee");
      fit(c, (on ? "✓ " : "") + (open ? s : "?"), W * (0.19 + i * 0.31), y + H * 0.142, W * 0.24, H * 0.055, on ? "#fff" : INK);
    });
  });
  fit(c, path.length < 3 ? "Mở từng ngăn, từ lớn tới nhỏ" : "Chọn một học liệu", W / 2, H * 0.93, W * 0.9, H * 0.047, INK);
}

export const LEGS = [["Gõ tên miền", "igiaoduc.vn"], ["Hỏi DNS", "nhận địa chỉ IP"], ["Xin trang", "gửi tới máy chủ"], ["Trang về", "xem bài giảng"]];
/* lộ trình một cú chạm: n chặng đã sáng; mask ẩn chữ chặng chưa đoán */
export function route(c, W, H, { n = 4, subj = 0, hide = false } = {}) {
  app(c, W, H, "Một cú chạm đi đâu?", "#4a2fa0", "#f3f0ff");
  LEGS.forEach(([a, b], i) => {
    const y = H * (0.15 + i * 0.185), on = i < n;
    round(c, W * 0.06, y, W * 0.88, H * 0.145, 30, on ? "#d8f5df" : "#e2dcfa");
    round(c, W * 0.09, y + H * 0.03, W * 0.13, W * 0.13, 40, on ? "#14703a" : "#6a6398");
    fit(c, on ? String(i + 1) : "?", W * 0.155, y + H * 0.03 + W * 0.068, W * 0.1, H * 0.05, "#fff");
    fit(c, on || !hide ? a : "chặng " + (i + 1), W * 0.58, y + H * 0.048, W * 0.66, H * 0.05, INK);
    fit(c, on ? b : "...", W * 0.58, y + H * 0.105, W * 0.66, H * 0.042, "#35508f");
  });
  fit(c, n >= 4 ? "Bài giảng " + SUBJECTS[subj] + " · miễn phí" : "Bốn chặng, chạm đúng thứ tự", W / 2, H * 0.93, W * 0.9, H * 0.048, "#4a2fa0");
}
