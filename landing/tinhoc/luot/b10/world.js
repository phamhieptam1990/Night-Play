/* Thư viện buổi sáng: tường tím nhạt, cửa sổ tròn nắng, giá sách nhiều màu, sàn gỗ sáng. */
import { makeRoom, STEP, light } from "../core/phone-room.js";

const BOOK = ["#ff8a65", "#ffd65a", "#5cc9a7", "#6a9bff", "#f06ba8", "#9b7ae8"];

function decor(b, i, w, floor) {
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 2.0);
    b.box(x, floor + 2.6, -2.7, 2.4, 4.6, 0.2, "#e8a86a", { r: 0.06 });
    for (let row = 0; row < 4; row++) {
      const y = floor + 0.8 + row * 1.1;
      b.box(x, y - 0.42, -2.45, 2.26, 0.1, 0.42, "#c98650", { r: 0.02 });
      for (let k = 0; k < 8; k++) {
        const h = 0.55 + ((k * 7 + row * 3 + i) % 4) * 0.08;
        b.box(x - 0.95 + k * 0.27, y - 0.37 + h / 2, -2.45, 0.2, h, 0.28, BOOK[(k + row * 2 + i + (s > 0 ? 3 : 0)) % 6], { r: 0.03 });
      }
    }
    b.ball(x, floor + 5.25, -2.4, 0.32, "#5cc9a7");
    b.cyl(x, floor + 5.0, -2.4, 0.2, 0.14, 0.25, "#d96f4e");
  }
  /* cửa sổ tròn giữa hai giá */
  b.torus(0, floor + 8.6, -2.6, 1.15, 0.14, "#fff3dd", { seg: 36 });
  b.cyl(0, floor + 8.6, -2.72, 1.1, 1.1, 0.06, "#bfe9ff", { rx: Math.PI / 2, seg: 36 });
  b.ball(0.35, floor + 8.95, -2.62, 0.28, "#ffd23f", { glow: 1 });
  b.box(0, floor + 8.6, -2.55, 2.2, 0.08, 0.05, "#fff3dd", { r: 0 });
  b.box(0, floor + 8.6, -2.55, 0.08, 2.2, 0.05, "#fff3dd", { r: 0 });
}

export const ROOM = makeRoom({ wall: "#c3b2f5", floor: ["#f2cd9a", "#e8bc84"], base: "#f6d9ae", rail: "#ffcf6b", decor });
export { STEP, light };
export const bay = ROOM.bay;
