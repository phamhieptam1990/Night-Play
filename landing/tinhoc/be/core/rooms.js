/* Bốn phòng của căn nhà: tường, sàn và đồ trang trí (mỗi phòng một lưới). Gốc toạ độ phòng ở giữa mép sàn, phòng rộng RW cao RH sâu RD. */
import { shape, group, at } from "./world.js";

export const RW = 3.6, RH = 2.8, RD = 2.2;
export const ROOMS = [
  { x: -1.86, y: 2.98 }, { x: 1.86, y: 2.98 }, { x: -1.86, y: 0 }, { x: 1.86, y: 0 },
];
const WALL = ["#ffe08f", "#ffc1d8", "#bfe6ff", "#cbd4ff"];

function frame(b, wall, floor) {
  b.box(0, -0.07, 0, RW, 0.14, RD, floor, { r: 0.03 });
  b.box(0, RH / 2, -RD / 2 - 0.05, RW, RH, 0.1, wall, { r: 0.02 });
  for (const s of [-1, 1]) b.box(s * (RW / 2 + 0.01), RH / 2, -0.05, 0.1, RH, RD, wall, { r: 0.02 });
}
const DECOR = [
  /* góc bàn học: cửa sổ, đèn bàn, giá sách */
  (b) => {
    b.box(-1.0, 1.85, -1.06, 0.95, 0.85, 0.05, "#fff", { r: 0.02 });
    b.box(-1.0, 1.85, -1.03, 0.8, 0.7, 0.03, "#7fd0ff", { glow: 0.4 });
    b.box(-1.0, 1.85, -1.0, 0.05, 0.7, 0.03, "#fff");
    for (let i = 0; i < 6; i++) b.box(0.55 + i * 0.16, 2.05 + (i % 2) * 0.03, -0.96, 0.12, 0.42 + (i % 3) * 0.06, 0.2, ["#ff6f7f", "#4cb2fa", "#3ec46d", "#a98bff"][i % 4], { r: 0.02 });
    b.box(1.0, 1.78, -0.96, 1.2, 0.08, 0.3, "#c88a52", { r: 0.02 });
  },
  /* phòng vẽ: vệt màu, tranh dây phơi */
  (b) => {
    for (const [c, x, y, r] of [["#ff5d73", -1.2, 2.2, 0.2], ["#ffc53d", -0.82, 1.98, 0.12], ["#4cb2fa", 1.25, 2.25, 0.16], ["#3ec46d", 1.02, 1.95, 0.1]]) b.ball(x, y, -1.08, r, c, { kz: 0.15 });
    b.box(0, 2.42, -1.02, 2.0, 0.025, 0.025, "#35436e", { r: 0.008 });
    for (let i = -1; i <= 1; i++) b.box(i * 0.55, 2.14, -1.02, 0.36, 0.46, 0.03, ["#fff", "#fff3b0", "#d8f7e0"][i + 1], { rz: i * 0.07, r: 0.02 });
  },
  /* sân vườn: mặt trời, mây, hàng rào */
  (b) => {
    b.ball(1.15, 2.25, -1.08, 0.3, "#ffd23f", { kz: 0.2, glow: 0.8 });
    for (const [x, y, r] of [[-1.1, 2.2, 0.22], [-0.82, 2.27, 0.28], [-0.52, 2.18, 0.2]]) b.ball(x, y, -1.08, r, "#fff", { kz: 0.2, glow: 0.3 });
    for (let i = 0; i < 12; i++) b.box(-1.65 + i * 0.3, 0.38, -0.98, 0.14, 0.76, 0.07, "#fff6e6", { r: 0.05 });
    b.box(0, 0.5, -1.02, 3.5, 0.09, 0.05, "#fff6e6", { r: 0.02 });
  },
  /* phòng khách: tranh, sofa, thảm */
  (b) => {
    /* tranh treo lệch trái, chừa tường cho món đồ ở giữa */
    b.box(-0.98, 2.18, -1.06, 0.94, 0.66, 0.06, "#c88a52", { r: 0.02 });
    b.box(-0.98, 2.18, -1.02, 0.78, 0.5, 0.03, "#bfe6ff", { glow: 0.3 });
    b.cone(-1.12, 2.08, -0.99, 0.2, 0.26, "#3ec46d", { kz: 0.15 });
    b.ball(-0.77, 2.28, -0.99, 0.08, "#ffc53d", { kz: 0.2 });
    b.box(0, 0.38, -0.76, 2.3, 0.4, 0.62, "#ff8f7a", { r: 0.14 });
    b.box(0, 0.74, -0.98, 2.3, 0.58, 0.24, "#ff7a66", { r: 0.11 });
    for (const s of [-1, 1]) b.box(s * 1.22, 0.5, -0.76, 0.3, 0.6, 0.66, "#ff7a66", { r: 0.12 });
    b.cyl(0, 0.01, 0.3, 1.2, 1.2, 0.02, "#8fa5ff", { seg: 30 });
  },
];
const FLOOR = ["#e8b378", "#e3a97f", "#8fd06a", "#d9a06c"];

export function makeRoom(i) {
  const g = group(shape((b) => { frame(b, WALL[i], FLOOR[i]); DECOR[i](b); }));
  g.position.set(ROOMS[i].x, ROOMS[i].y, 0);
  return g;
}
export function makeShell() {
  const top = 2.98 + RH;
  return group(shape((b) => {
    b.box(0, -0.32, 0.1, 8.1, 0.34, 2.9, "#7ecb5f", { r: 0.14 });
    b.box(0, 2.89, 0, 7.55, 0.2, 2.35, "#fff6e6", { r: 0.05 });
    b.box(0, top + 0.08, 0, 7.55, 0.16, 2.35, "#fff6e6", { r: 0.05 });
    const slope = Math.atan2(1.25, 3.9), len = Math.hypot(1.25, 3.9) + 0.15;
    for (const s of [-1, 1]) b.box(s * 1.95, top + 0.77, 0, len, 0.28, 2.6, "#ff6f61", { rz: -s * slope, r: 0.1 });
    b.box(2.3, top + 1.05, -0.3, 0.45, 0.8, 0.45, "#c9734f", { r: 0.06 });
    b.ball(0, top + 0.55, 0.9, 0.34, "#fff6e6", { kz: 0.3 });
    b.ball(0, top + 0.55, 1.0, 0.22, "#4cb2fa", { kz: 0.25, glow: 0.4 });
  }));
}
export function place(o, x, y, z) { return at(o, x, y, z); }
