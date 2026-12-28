/* Hình 2D của phòng khách (b14-b16): ảnh đại diện vô hại của bạn lạ, bong bóng tin nhắn, bàn tay dừng, giày, xoáy mờ, các hộp "nhận quà".
   Mọi hàm: (g, W, H); hàm "art(x, y, s)" vẽ trong ô vuông cạnh s tâm (x, y). */
import { heart, star, bitFace } from "./draw2d.js";

const INK = "#17305c";
export const oval = (g, x, y, rx, ry, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = c; g.fill(); };
export const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const line = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; };
const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); };

/* ảnh đại diện của bạn lạ: đám mây, dấu hỏi, ngôi sao */
export function ava(g, x, y, s, kind) {
  oval(g, x, y, s * 0.5, s * 0.5, { may: "#8fd0ff", hoi: "#b79bff", sao: "#7fdcb4" }[kind]);
  if (kind === "may") for (const [dx, dy, r] of [[-0.18, 0.06, 0.16], [0.03, -0.07, 0.21], [0.22, 0.07, 0.15], [0.02, 0.1, 0.18]]) oval(g, x + dx * s, y + dy * s, r * s, r * s, "#fff");
  else if (kind === "sao") star(g, x, y, s * 0.36, "#fff");
  else {
    line(g, "#fff", s * 0.12);
    g.beginPath(); g.arc(x, y - s * 0.12, s * 0.17, Math.PI, 0.45 * Math.PI); g.lineTo(x, y + s * 0.11); g.stroke();
    oval(g, x, y + s * 0.29, s * 0.07, s * 0.07, "#fff");
  }
}
export function house(g, x, y, s) {
  g.fillStyle = "#ff6f61"; path(g, [[x - s * 0.46, y - s * 0.02], [x, y - s * 0.44], [x + s * 0.46, y - s * 0.02]]); g.fill();
  box(g, x - s * 0.32, y - s * 0.05, s * 0.64, s * 0.46, s * 0.05, "#4cb2fa");
  box(g, x - s * 0.1, y + s * 0.14, s * 0.2, s * 0.27, s * 0.03, "#7a4a2a");
}
export function school(g, x, y, s) {
  box(g, x - s * 0.42, y - s * 0.1, s * 0.84, s * 0.5, s * 0.04, "#ffc53d");
  g.fillStyle = "#ff6f61"; path(g, [[x - s * 0.26, y - s * 0.08], [x, y - s * 0.32], [x + s * 0.26, y - s * 0.08]]); g.fill();
  for (const dx of [-0.3, 0.3]) box(g, x + dx * s - s * 0.07, y + s * 0.04, s * 0.14, s * 0.14, s * 0.02, "#fff");
  box(g, x - s * 0.09, y + s * 0.14, s * 0.18, s * 0.26, s * 0.03, "#7a4a2a");
  line(g, INK, s * 0.035); path(g, [[x, y - s * 0.3], [x, y - s * 0.48]]); g.stroke();
  g.fillStyle = "#3ec46d"; path(g, [[x, y - s * 0.48], [x + s * 0.2, y - s * 0.43], [x, y - s * 0.37]]); g.fill();
}
/* số điện thoại: ống nghe và ba chấm, không có chữ số thật */
export function phoneNo(g, x, y, s) {
  line(g, "#3ec46d", s * 0.17);
  g.beginPath(); g.arc(x + s * 0.12, y - s * 0.22, s * 0.34, 0.55 * Math.PI, 0.98 * Math.PI); g.stroke();
  for (const dx of [-0.24, 0, 0.24]) oval(g, x + dx * s, y + s * 0.3, s * 0.08, s * 0.08, INK);
}
export function keyArt(g, x, y, s, c = "#ffb300") {
  line(g, c, s * 0.12);
  g.beginPath(); g.arc(x - s * 0.22, y, s * 0.18, 0, 7); g.stroke();
  path(g, [[x - s * 0.04, y], [x + s * 0.42, y], [x + s * 0.42, y + s * 0.18]]); g.stroke();
  path(g, [[x + s * 0.22, y], [x + s * 0.22, y + s * 0.13]]); g.stroke();
}
export function camera(g, x, y, s) {
  box(g, x - s * 0.44, y - s * 0.24, s * 0.88, s * 0.6, s * 0.09, "#5b6aa8");
  box(g, x - s * 0.16, y - s * 0.36, s * 0.32, s * 0.16, s * 0.04, "#5b6aa8");
  oval(g, x, y + s * 0.06, s * 0.2, s * 0.2, "#fff"); oval(g, x, y + s * 0.06, s * 0.12, s * 0.12, "#4cb2fa");
}
/* bàn tay xoè "dừng": bốn ngón và ngón cái */
export function hand(g, x, y, s, c = "#ff9f43") {
  line(g, c, s * 0.15);
  [[-0.21, -0.28], [-0.05, -0.37], [0.11, -0.36], [0.26, -0.24]].forEach(([dx, dy]) => { path(g, [[x + dx * s * 0.8, y + s * 0.1], [x + dx * s, y + dy * s]]); g.stroke(); });
  path(g, [[x - s * 0.2, y + s * 0.24], [x - s * 0.4, y + s * 0.02]]); g.stroke();
  box(g, x - s * 0.27, y - s * 0.02, s * 0.54, s * 0.42, s * 0.18, c);
}
/* bước "rời ra": đôi chân đi xa khỏi màn hình */
export function walkAway(g, x, y, s) {
  box(g, x - s * 0.47, y - s * 0.3, s * 0.3, s * 0.5, s * 0.05, "#35436e");
  box(g, x - s * 0.43, y - s * 0.25, s * 0.22, s * 0.38, s * 0.03, "#8fd6ff");
  line(g, "#20a355", s * 0.1); path(g, [[x - s * 0.07, y - s * 0.05], [x + s * 0.4, y - s * 0.05]]); g.stroke();
  path(g, [[x + s * 0.23, y - s * 0.22], [x + s * 0.42, y - s * 0.05], [x + s * 0.23, y + s * 0.12]]); g.stroke();
  for (const [dx, dy] of [[0.02, 0.33], [0.27, 0.25]]) oval(g, x + dx * s, y + dy * s, s * 0.1, s * 0.065, "#ff9f43");
}
export function talk(g, x, y, s) {
  box(g, x - s * 0.44, y - s * 0.36, s * 0.88, s * 0.6, s * 0.18, "#4cb2fa");
  g.fillStyle = "#4cb2fa"; path(g, [[x - s * 0.22, y + s * 0.2], [x - s * 0.26, y + s * 0.42], [x + s * 0.02, y + s * 0.2]]); g.fill();
  heart(g, x, y - s * 0.07, s * 0.2, "#fff");
}
/* bong bóng tin nhắn của bạn lạ: ảnh đại diện bên trái, hình điều được hỏi bên phải */
export const askCard = (kind, icon) => (g, W, H) => {
  const h = H * 0.84;
  box(g, 0, 0, W, h, h * 0.3, "#ffffff");
  g.fillStyle = "#ffffff"; path(g, [[W * 0.14, h - 2], [W * 0.1, H], [W * 0.3, h - 2]]); g.fill();
  const s = Math.min(h * 0.68, W * 0.34);
  ava(g, W * 0.23, h / 2, s, kind);
  icon(g, W * 0.68, h / 2, Math.min(h * 0.82, W * 0.42));
};
/* màn chơi vui trên máy tính bảng */
export function gameScreen(g, W, H) {
  g.fillStyle = "#8fd6ff"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#6fcb6a"; g.fillRect(0, H * 0.72, W, H * 0.28);
  const s = Math.min(W, H);
  star(g, W * 0.24, H * 0.28, s * 0.12); star(g, W * 0.72, H * 0.45, s * 0.1); star(g, W * 0.54, H * 0.17, s * 0.08);
  oval(g, W * 0.42, H * 0.66, s * 0.14, s * 0.14, "#ff7a85");
  for (const k of [-1, 1]) oval(g, W * 0.42 + k * s * 0.05, H * 0.64, s * 0.022, s * 0.03, INK);
}
/* xoáy mờ: "hình làm em sợ" chỉ là vòng xoáy xám tím, không vẽ gì thật */
export function swirl(g, W, H) {
  g.fillStyle = "#5d5a86"; g.fillRect(0, 0, W, H);
  const s = Math.min(W, H);
  for (let k = 0; k < 3; k++) {
    line(g, ["rgba(40,36,78,.75)", "rgba(170,160,215,.5)", "rgba(30,28,60,.55)"][k], s * 0.09);
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const a = i * 0.21 + (k * Math.PI * 2) / 3, r = (i / 60) * s * 0.55;
      g[i ? "lineTo" : "moveTo"](W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r);
    }
    g.stroke();
  }
}
/* cửa sổ "nhận quà" nhấp nháy: kind qua | cup | cun; k = 0|1 đổi viền */
export const popup = (kind, k = 0) => (g, W, H) => {
  g.fillStyle = k ? "#ffd93b" : "#ff9f43"; g.fillRect(0, 0, W, H);
  box(g, W * 0.07, H * 0.07, W * 0.86, H * 0.86, W * 0.07, "#fff6dc");
  const x = W / 2, y = H * 0.47, s = Math.min(W, H) * 0.7;
  if (kind === "qua") {
    box(g, x - s * 0.34, y - s * 0.06, s * 0.68, s * 0.44, s * 0.05, "#a98bff");
    box(g, x - s * 0.4, y - s * 0.2, s * 0.8, s * 0.17, s * 0.04, "#8a6cf0");
    box(g, x - s * 0.07, y - s * 0.2, s * 0.14, s * 0.58, 2, "#ffd93b");
    for (const d of [-1, 1]) oval(g, x + d * s * 0.13, y - s * 0.29, s * 0.13, s * 0.09, "#ffb300");
  } else if (kind === "cup") {
    g.fillStyle = "#ffb300"; g.beginPath(); g.arc(x, y - s * 0.14, s * 0.3, 0, Math.PI); g.fill(); g.fillRect(x - s * 0.3, y - s * 0.3, s * 0.6, s * 0.17);
    box(g, x - s * 0.05, y + s * 0.1, s * 0.1, s * 0.2, 2, "#ffb300"); box(g, x - s * 0.22, y + s * 0.28, s * 0.44, s * 0.11, s * 0.03, "#c88a52");
    star(g, x, y - s * 0.1, s * 0.13, "#fff");
  } else {
    for (const d of [-1, 1]) oval(g, x + d * s * 0.3, y - s * 0.08, s * 0.13, s * 0.24, "#8a5a30");
    oval(g, x, y, s * 0.3, s * 0.28, "#e0a45c"); oval(g, x, y + s * 0.11, s * 0.17, s * 0.13, "#fff6dc"); oval(g, x, y + s * 0.05, s * 0.06, s * 0.045, INK);
    for (const d of [-1, 1]) oval(g, x + d * s * 0.12, y - s * 0.08, s * 0.045, s * 0.055, INK);
  }
  for (const [a, b] of [[0.17, 0.18], [0.83, 0.18], [0.17, 0.82], [0.83, 0.82]]) star(g, W * a, H * b, W * 0.07, k ? "#ff9f43" : "#ffc53d");
};
export const bitPhoto = (g, W, H) => {
  g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W * 0.08, H * 0.06); bitFace(g, W * 0.84, H * 0.76, "#bfe6ff"); g.restore();
};
