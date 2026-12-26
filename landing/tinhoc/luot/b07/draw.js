/* Màn hình máy của bài 7 (trạm chơi, sổ và ảnh gửi bạn dùng chung). Khổ rộng 570. */
import { text, app, fit, round, INK } from "../core/phone-kit.js";
export { INK };

export function disc(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); }

export function catPic(c, x, y, s, pose = 0, bg = "#bfe6ff") {
  round(c, x - s / 2, y - s / 2, s, s, s * 0.12, ["#bfe6ff", "#ffe2b8", "#d9f5c8"][pose % 3] || bg);
  c.save(); c.translate(x, y + s * 0.06); c.rotate([0, -0.22, 0.24][pose % 3]);
  c.fillStyle = "#f2a54a";
  for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * s * 0.3, -s * 0.06); c.lineTo(k * s * 0.27, -s * 0.38); c.lineTo(k * s * 0.05, -s * 0.22); c.fill(); }
  disc(c, 0, 0, s * 0.29, "#f2a54a");
  c.strokeStyle = c.fillStyle = "#24304f"; c.lineWidth = s * 0.028; c.lineCap = "round";
  for (const k of [-1, 1]) {
    if (pose % 3 === 1) { c.beginPath(); c.arc(k * s * 0.11, -s * 0.04, s * 0.05, Math.PI, 0); c.stroke(); }
    else disc(c, k * s * 0.11, -s * 0.04, s * 0.04, "#24304f");
    for (const d of [0.04, 0.11]) { c.beginPath(); c.moveTo(k * s * 0.14, s * d); c.lineTo(k * s * 0.38, s * (d - 0.02)); c.stroke(); }
  }
  disc(c, 0, s * 0.07, s * 0.035, "#e2557a");
  c.restore();
}

const APPS = {
  cam: ["Máy ảnh", "#5b3fd6"], cal: ["Lịch", "#d6466c"], calc: ["Máy tính", "#4a5570"], clock: ["Báo thức", "#c2650a"],
  zoom: ["Zoom", "#2473d8"], meet: ["Meet", "#0f8a5f"], od: ["OneDrive", "#1466b8"], gd: ["G. Drive", "#8a6a00"],
};
export const APP_NAME = (id) => APPS[id][0];
/* hình ứng dụng tự vẽ, không dùng logo thật */
export function icon(c, id, x, y, s, label = true, ink = INK) {
  const [name, col] = APPS[id];
  round(c, x - s / 2, y - s / 2, s, s, s * 0.24, col);
  c.strokeStyle = c.fillStyle = "#fff"; c.lineWidth = s * 0.08; c.lineCap = c.lineJoin = "round";
  const u = s / 2;
  c.beginPath();
  if (id === "cam") { c.roundRect(x - u * 0.62, y - u * 0.36, u * 1.24, u * 0.86, u * 0.16); c.stroke(); c.beginPath(); c.arc(x, y + u * 0.08, u * 0.24, 0, 7); c.stroke(); }
  else if (id === "cal") { c.roundRect(x - u * 0.55, y - u * 0.45, u * 1.1, u * 0.95, u * 0.12); c.moveTo(x - u * 0.55, y - u * 0.12); c.lineTo(x + u * 0.55, y - u * 0.12); c.stroke(); }
  else if (id === "calc") fit(c, "+ =", x, y, s * 0.7, s * 0.4, "#fff");
  else if (id === "clock") { c.arc(x, y, u * 0.55, 0, 7); c.moveTo(x, y - u * 0.3); c.lineTo(x, y); c.lineTo(x + u * 0.24, y + u * 0.1); c.stroke(); }
  else if (id === "zoom" || id === "meet") { c.roundRect(x - u * 0.62, y - u * 0.32, u * 0.8, u * 0.64, u * 0.12); c.fill(); 
    c.beginPath(); c.moveTo(x + u * 0.24, y); c.lineTo(x + u * 0.64, y - u * 0.34); c.lineTo(x + u * 0.64, y + u * 0.34); c.fill(); }
  else cloud(c, x, y, s * 0.62, "#fff");
  if (label) fit(c, name, x, y + s * 0.74, s * 1.35, s * 0.24, ink);
}

export function cloud(c, x, y, s, col) {
  c.fillStyle = col;
  c.beginPath();
  c.arc(x - s * 0.24, y + s * 0.06, s * 0.22, 0, 7); c.arc(x + s * 0.02, y - s * 0.1, s * 0.3, 0, 7); c.arc(x + s * 0.28, y + s * 0.08, s * 0.2, 0, 7);
  c.rect(x - s * 0.24, y + s * 0.06, s * 0.52, s * 0.22);
  c.fill();
}

/* thanh trạng thái: sóng, giờ, pin */
export function status(c, W, H, { sim = true, pin = true, ink = "#fff" } = {}) {
  c.fillStyle = ink;
  for (let k = 0; k < 4; k++) { c.globalAlpha = sim ? 1 : 0.3; c.fillRect(34 + k * 15, H * 0.05 - k * 6, 10, 8 + k * 6); }
  c.globalAlpha = 1;
  fit(c, "7:30", W / 2, H * 0.043, 120, 30, ink);
  c.strokeStyle = ink; c.lineWidth = 4; c.strokeRect(W - 100, H * 0.028, 56, 26); c.fillRect(W - 42, H * 0.028 + 7, 6, 12);
  if (pin) c.fillRect(W - 94, H * 0.028 + 6, 40, 14);
}

/* lưng máy mở nắp; got = { pin, cam, loa, sim } */
export const SLOTS = { cam: [0.27, 0.3], loa: [0.73, 0.3], pin: [0.3, 0.68], sim: [0.73, 0.68] };
const WHAT = { cam: ["Camera", "chụp được"], loa: ["Loa", "nghe được"], pin: ["Pin", "có điện"], sim: ["SIM", "gọi, mạng"] };
export function back(c, W, H, { got = {} } = {}) {
  c.fillStyle = "#2b2350"; c.fillRect(0, 0, W, H);
  fit(c, "Lưng máy đang mở", W / 2, H * 0.07, W * 0.9, 44, "#fff");
  for (const k in SLOTS) {
    const [fx, fy] = SLOTS[k], x = W * fx, y = H * fy, bw = W * 0.4, bh = H * 0.3, on = got[k];
    round(c, x - bw / 2, y - bh / 2, bw, bh, 30, on ? (got.pin ? "#ffe9a8" : "#b9b2dd") : "#43396e");
    if (!on) { c.setLineDash([18, 14]); c.strokeStyle = "#cfc8ff"; c.lineWidth = 5; c.stroke(); c.setLineDash([]); }
    fit(c, WHAT[k][0], x, y - bh * 0.3, bw * 0.86, 46, on ? INK : "#fff");
    fit(c, !on ? "chỗ trống" : got.pin ? WHAT[k][1] : "chưa có điện", x, y + bh * 0.33, bw * 0.9, 34, on ? "#3a2a00" : "#dcd6ff", 800);
    if (!on) continue;
    const live = got.pin;
    if (k === "cam") { if (live) catPic(c, x, y + 4, bh * 0.42); else disc(c, x, y, bh * 0.16, "#2b2350"); }
    if (k === "loa") fit(c, live ? "♪ ♫" : "◎", x, y, bw * 0.7, 74, "#8a1c4a");
    if (k === "pin") { round(c, x - 70, y - 30, 140, 66, 14, "#1d6b3f"); round(c, x - 60, y - 20, 120, 46, 8, "#8bf0a8"); round(c, x + 70, y - 10, 14, 26, 4, "#1d6b3f"); }
    if (k === "sim") { c.fillStyle = live ? "#0f5a48" : "#5a5480"; for (let n = 0; n < 4; n++) c.fillRect(x - 48 + n * 27, y + 30 - n * 18, 18, 10 + n * 18); }
  }
  fit(c, got.pin && got.cam && got.loa && got.sim ? "Đủ bốn việc!" : "Mỗi món một việc", W / 2, H * 0.92, W * 0.9, 42, "#ffd65a");
}

/* khởi động; p = 0..1 là thời gian giữ nút */
export function off(c, W, H, { p = 0, boot = false } = {}) {
  c.fillStyle = "#14102a"; c.fillRect(0, 0, W, H);
  if (boot) {
    disc(c, W / 2, H * 0.4, 70, "#8bf0a8");
    fit(c, "Đang khởi động...", W / 2, H * 0.62, W * 0.8, 48, "#fff");
    return;
  }
  fit(c, "Máy đang tắt", W / 2, H * 0.4, W * 0.8, 52, "#cfc8ff");
  fit(c, "Giữ nút nguồn", W / 2, H * 0.52, W * 0.8, 44, "#ffd65a");
  if (p) { round(c, W * 0.2, H * 0.62, W * 0.6, 24, 12, "#3a3260"); round(c, W * 0.2, H * 0.62, W * 0.6 * p, 24, 12, "#ffd65a"); }
}
export function pick(c, W, H) {
  c.fillStyle = "#221a4a"; c.fillRect(0, 0, W, H);
  fit(c, "Máy này chạy hệ nào?", W / 2, H * 0.12, W * 0.86, 50, "#fff");
  [["iOS", "của Apple", "#e8ecff", 0.36], ["Android", "của Google", "#c9f5d9", 0.66]].forEach(([n, by, bg, fy]) => {
    round(c, W * 0.1, H * (fy - 0.12), W * 0.8, H * 0.24, 36, bg);
    fit(c, n, W / 2, H * (fy - 0.03), W * 0.6, 76, INK);
    fit(c, by, W / 2, H * (fy + 0.065), W * 0.6, 38, "#3a3560");
  });
}
const HOME4 = ["cam", "cal", "calc", "clock"];
/* view: home | app | recent | lock */
export function os(c, W, H, { name = "Android", view = "home", bare = false } = {}) {
  const android = name === "Android";
  c.fillStyle = view === "lock" ? "#14102a" : android ? "#2f6b5a" : "#3d4f9a"; c.fillRect(0, 0, W, H);
  if (view === "lock") { fit(c, "7:30", W / 2, H * 0.3, W * 0.7, 130, "#fff"); fit(c, "Màn hình đã khoá", W / 2, H * 0.48, W * 0.8, 40, "#cfc8ff"); return; }
  status(c, W, H);
  if (view === "home") {
    fit(c, name, W / 2, H * 0.14, W * 0.7, 46, "#fff");
    HOME4.forEach((id, i) => icon(c, id, W * (0.3 + (i % 2) * 0.4), H * (0.32 + Math.floor(i / 2) * 0.27), 150, true, "#fff"));
  } else if (view === "app") {
    round(c, W * 0.06, H * 0.12, W * 0.88, H * 0.7, 30, "#fff");
    fit(c, "Lịch", W / 2, H * 0.2, W * 0.6, 56, INK);
    for (let k = 0; k < 21; k++) disc(c, W * (0.17 + (k % 7) * 0.11), H * (0.34 + Math.floor(k / 7) * 0.12), 22, k === 9 ? "#d6466c" : "#d9d5ee");
  } else {
    fit(c, "Ứng dụng đang mở", W / 2, H * 0.14, W * 0.8, 42, "#fff");
    [["Lịch", "#fff"], ["Máy ảnh", "#d9d5ff"], ["Máy tính", "#ffe0b0"]].forEach(([n, bg], i) => {
      round(c, W * (0.08 + i * 0.3), H * (0.24 + i * 0.02), W * 0.26, H * 0.5, 24, bg);
      fit(c, n, W * (0.21 + i * 0.3), H * 0.49, W * 0.23, 34, INK);
    });
  }
  if (bare) return;
  if (android) {
    round(c, 0, H * 0.89, W, H * 0.11, 0, "rgba(10,8,30,.75)");
    c.strokeStyle = "#fff"; c.lineWidth = 8;
    c.beginPath(); c.moveTo(W * 0.24, H * 0.92); c.lineTo(W * 0.19, H * 0.945); c.lineTo(W * 0.24, H * 0.97); c.stroke();
    c.beginPath(); c.arc(W / 2, H * 0.945, 22, 0, 7); c.stroke();
    c.strokeRect(W * 0.77, H * 0.945 - 21, 42, 42);
  } else {
    round(c, W * 0.34, H * 0.955, W * 0.32, 12, 6, "#fff");
    fit(c, "không có nút: dùng vuốt", W / 2, H * 0.915, W * 0.8, 28, "#fff", 800);
  }
}

/* máy ảnh và ảnh vừa chụp. mode: home | view | shot | pic */
export function camera(c, W, H, { mode = "home", pose = 0, n = 0, shared = false } = {}) {
  if (mode === "home") return os(c, W, H, { name: "App có sẵn", bare: true });
  if (mode === "view") {
    c.fillStyle = "#14102a"; c.fillRect(0, 0, W, H);
    catPic(c, W / 2, H * 0.43, W * 0.86, pose);
    disc(c, W / 2, H * 0.87, 56, "#fff"); disc(c, W / 2, H * 0.87, 42, "#ff6f61");
    return;
  }
  app(c, W, H, mode === "shot" ? "Đã chụp" : "Ảnh mới nhất", "#4a2fa0", "#f3f0ff");
  if (!n) { text(c, "Chưa có ảnh nào", W / 2, H * 0.45, W * 0.8, 46); return; }
  catPic(c, W / 2, H * 0.44, W * 0.74, pose);
  fit(c, "meo_" + n + ".jpg", W / 2, H * 0.76, W * 0.8, 42, INK);
  if (mode === "shot") fit(c, "lưu vào... đâu nhỉ?", W / 2, H * 0.86, W * 0.86, 40, "#8a3f00");
  else if (shared) fit(c, "đã gửi cho Vy ✓", W / 2, H * 0.86, W * 0.86, 40, "#0f5a48");
}

export const TREE = {
  root: ["Bộ nhớ trong", [["dcim", "DCIM"], ["down", "Download"], ["music", "Music"]]],
  dcim: ["DCIM", [["camera", "Camera"], ["shots", "Screenshots"]]],
  down: ["Download", [["f", "bai_tap.pdf"], ["f", "thoi_khoa_bieu.png"]]],
  music: ["Music", [["f", "nhac_chuong.mp3"], ["f", "bai_hat.mp3"]]],
  camera: ["Camera", [["photo", "meo_1.jpg"]]],
  shots: ["Screenshots", [["f", "chup_man_hinh.png"]]],
  photo: ["meo_1.jpg", []],
};
export const ROW = (i) => 0.36 + i * 0.2;
export function files(c, W, H, { path = ["root"] } = {}) {
  app(c, W, H, "Tệp", "#8a5a00", "#fff8ea");
  const here = path.at(-1), trail = path.map((k) => TREE[k][0]).join(" › ");
  round(c, W * 0.04, H * 0.14, W * 0.92, H * 0.1, 22, "#ffe9a8");
  fit(c, trail, W / 2, H * 0.192, W * 0.86, 36, "#3a2200");
  if (here === "photo") {
    catPic(c, W / 2, H * 0.56, W * 0.78);
    fit(c, "Tìm ra rồi!", W / 2, H * 0.9, W * 0.8, 50, "#0f5a48");
    return;
  }
  TREE[here][1].forEach(([k, label], i) => {
    const y = H * ROW(i), file = k === "f" || k === "photo";
    round(c, W * 0.06, y - H * 0.08, W * 0.88, H * 0.16, 26, "#fff");
    if (file) { round(c, W * 0.11, y - 38, 56, 72, 8, k === "photo" ? "#f2a54a" : "#8d86b8"); }
    else { round(c, W * 0.1, y - 34, 40, 22, 8, "#d99500"); round(c, W * 0.1, y - 22, 84, 56, 10, "#ffc83d"); }
    fit(c, label, W * 0.58, y, W * 0.62, 44, INK);
  });
}

export const CELL = (i) => [0.2 + (i % 3) * 0.3, 0.45 + Math.floor(i / 3) * 0.21];
export function gallery(c, W, H, { sel = [], up = [], mode = "pick" } = {}) {
  if (mode === "broken") {
    c.fillStyle = "#14102a"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#cfd6ff"; c.lineWidth = 5;
    for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(W * 0.55, H * 0.4); c.lineTo(W * (0.55 + 0.6 * Math.cos(k * 0.7)), H * (0.4 + 0.55 * Math.sin(k * 0.7))); c.stroke(); }
    round(c, W * 0.12, H * 0.66, W * 0.76, H * 0.18, 30, "#14102a");
    fit(c, "Rơi vỡ rồi!", W / 2, H * 0.75, W * 0.7, 60, "#fff");
    return;
  }
  const fresh = mode === "new";
  app(c, W, H, fresh ? "Máy mới" : "Ảnh trong máy", fresh ? "#0f6b55" : "#4a2fa0", "#f3f0ff");
  round(c, W * 0.06, H * 0.13, W * 0.88, H * 0.18, 34, "#cfe8ff");
  cloud(c, W * 0.22, H * 0.21, 130, "#1466b8");
  fit(c, "Đám mây: " + up.length + " ảnh", W * 0.63, H * 0.22, W * 0.55, 40, "#0d3a66");
  if (mode === "login") { text(c, "Máy mới, trống trơn. Đăng nhập tài khoản đi!", W / 2, H * 0.55, W * 0.8, 46); return; }
  for (let i = 0; i < 6; i++) {
    const [fx, fy] = CELL(i), x = W * fx, y = H * fy, s = W * 0.26, here = !fresh || up.includes(i);
    if (!here) { round(c, x - s / 2, y - s / 2, s, s, 18, "#e2dcfa"); fit(c, "mất", x, y, s * 0.8, 36, "#4a4470"); continue; }
    catPic(c, x, y, s, i);
    if (!fresh && sel.includes(i)) { c.lineWidth = 12; c.strokeStyle = "#5b3fd6"; c.strokeRect(x - s / 2, y - s / 2, s, s);
      disc(c, x + s * 0.34, y - s * 0.34, 25, "#5b3fd6"); fit(c, "✓", x + s * 0.34, y - s * 0.33, 40, 34); }
    if (!fresh && up.includes(i)) { disc(c, x - s * 0.34, y + s * 0.34, 27, "#1466b8"); cloud(c, x - s * 0.34, y + s * 0.34, 34, "#fff"); }
  }
  fit(c, fresh ? up.length + " ảnh về lại máy" : sel.length ? "chọn " + sel.length + " ảnh · vuốt lên mây" : "giữ một ảnh để chọn", W / 2, H * 0.92, W * 0.9, 36, "#3a2a7a");
}

export const BINS = [["cs", "Có sẵn", "#ffe9a8"], ["ht", "Học online", "#cfe8ff"], ["dm", "Đám mây", "#d8f5df"]];
export const BINY = (i) => 0.3 + i * 0.255;
export const WALL = [["#2b2350", "Đêm"], ["#0f5a63", "Biển"], ["#8a2f52", "Hồng"]];
export function screen(c, W, H, { placed = {}, wall = 0, now = "" } = {}) {
  c.fillStyle = WALL[wall][0]; c.fillRect(0, 0, W, H);
  status(c, W, H);
  fit(c, now ? "Xếp: " + APP_NAME(now) : "Màn hình của tớ", W / 2, H * 0.12, W * 0.86, 46, "#fff");
  BINS.forEach(([id, name, bg], i) => {
    const y = H * BINY(i);
    round(c, W * 0.05, y - H * 0.115, W * 0.9, H * 0.23, 32, bg);
    fit(c, name, W / 2, y - H * 0.075, W * 0.8, 36, INK);
    Object.keys(placed).filter((a) => placed[a] === id).forEach((a, k) => icon(c, a, W * (0.3 + k * 0.4), y + H * 0.012, 88));
  });
}
