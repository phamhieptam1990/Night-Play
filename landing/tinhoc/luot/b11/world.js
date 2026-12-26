/* Phòng lớp buổi chiều: tường xanh ngọc, hai ô cửa nắng, bảng ghim giấy màu, chậu cây. */
import { makeRoom, STEP, light } from "../core/phone-room.js";

const NOTE = ["#ffd65a", "#ff8fab", "#8fd0ff", "#b8f08a"];

function decor(b, i, w, floor) {
  for (const side of [-1, 1]) {
    const x = side * (w / 2 - 1.7);
    b.box(x, floor + 3.9, -2.7, 2.3, 2.6, 0.14, "#fff3dd", { r: 0.08 });
    b.box(x, floor + 3.9, -2.62, 2.0, 2.3, 0.06, "#ffd9a0", { r: 0.02 });
    b.ball(x + side * 0.45, floor + 4.5, -2.6, 0.32, "#ffcf3f", { glow: 1 });
    b.box(x, floor + 3.0, -2.57, 2.0, 0.5, 0.03, "#8fc978", { r: 0.02 });
    b.box(x, floor + 3.9, -2.55, 0.08, 2.3, 0.04, "#fff3dd", { r: 0 });
    b.box(x, floor + 3.9, -2.55, 2.0, 0.08, 0.04, "#fff3dd", { r: 0 });
    /* chậu cây */
    b.cyl(x, floor + 0.45, -1.5, 0.34, 0.24, 0.6, "#d96f4e", { seg: 16 });
    for (let k = 0; k < 6; k++) b.ball(x + Math.cos(k * 1.05) * 0.26, floor + 0.95 + (k % 3) * 0.17, -1.5 + Math.sin(k * 1.05) * 0.2, 0.24, k % 2 ? "#4fae6a" : "#6cc47c");
  }
  /* bảng ghim */
  b.box(0, floor + 7.9, -2.68, 4.4, 1.5, 0.1, "#c99760", { r: 0.06 });
  for (let k = 0; k < 6; k++) b.box(-1.7 + k * 0.68, floor + 7.9 + ((k + i) % 2 ? 0.2 : -0.2), -2.59, 0.5, 0.62, 0.03, NOTE[(k + i) % 4], { r: 0.02 });
}

export const ROOM = makeRoom({ wall: "#76bdb4", floor: ["#e0ac72", "#d09a60"], base: "#e8bd86", rail: "#f0c268", decor });
export { STEP, light };
export const bay = ROOM.bay;
