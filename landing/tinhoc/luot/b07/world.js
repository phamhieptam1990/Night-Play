/* Phòng riêng của em: tường xanh tím, hai kệ đồ, tranh mèo, ổ cắm sạc. */
import { makeRoom, STEP, light } from "../core/phone-room.js";

const BOOK = ["#ffd65a", "#ff8fab", "#8fd0ff", "#b8f08a", "#ffb067"];

function decor(b, i, w, floor) {
  for (const side of [-1, 1]) {
    const x = side * (w / 2 - 1.7);
    /* kệ sách */
    b.box(x, floor + 3.4, -2.6, 2.4, 0.14, 0.5, "#8a5a3c", { r: 0.04 });
    for (let k = 0; k < 6; k++) b.box(x - 0.9 + k * 0.3, floor + 3.9 + (k % 3) * 0.05, -2.6, 0.24, 0.85 + (k % 3) * 0.12, 0.36, BOOK[(k + i) % 5], { r: 0.04 });
    /* tranh mèo */
    b.box(x, floor + 5.1, -2.72, 1.3, 1.1, 0.08, "#fff6e6", { r: 0.06 });
    b.ball(x, floor + 4.98, -2.64, 0.3, "#f2a54a", { kz: 0.3 });
    for (const s of [-1, 1]) b.cone(x + s * 0.2, floor + 5.3, -2.64, 0.11, 0.24, "#f2a54a", { rz: -s * 0.3 });
    /* đệm ngồi */
    b.ball(x, floor + 0.22, -1.4, 0.6, side > 0 ? "#ff8fab" : "#ffd65a", { ky: 0.4 });
  }
}

export const ROOM = makeRoom({ wall: "#8d9fe0", floor: ["#e6b882", "#d7a670"], base: "#edc797", rail: "#f4cd74", decor });
export { STEP, light };
export const bay = ROOM.bay;
