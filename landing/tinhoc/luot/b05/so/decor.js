/* Đồ đạc hai bên phòng (lộ ra ở màn rộng, nằm sau cột chữ): cửa sổ đêm, kệ sách, tranh, chậu cây, rèm. */
import { plant } from "../props.js";

const BOOKS = ["#ff8a65", "#ffd36b", "#4fd0b0", "#8fa8ff", "#d58cff"];

export function decor(ctx, trim, seed) {
  const b = ctx.b;
  let s = seed * 97 + 13;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const z = -2.5;
  const window_ = (x, y, w, h, curtain) => {
    b.box(x, y, z, w, h, 0.05, "#1d2f6e", { r: 0, glow: 0.55 });
    for (const [dx, dy, sw, sh] of [[0, h / 2, w + 0.2, 0.14], [0, -h / 2, w + 0.34, 0.18], [-w / 2, 0, 0.14, h], [w / 2, 0, 0.14, h], [0, 0, 0.07, h]])
      b.box(x + dx, y + dy, z + 0.05, sw, sh, 0.1, trim);
    b.ball(x + w * 0.22, y + h * 0.22, z + 0.06, 0.15, "#fff3c4", { glow: 1 });
    for (const sx of [-1, 1]) b.box(x + sx * (w / 2 + 0.2), y, z + 0.1, 0.34, h + 0.3, 0.14, curtain, { r: 0.12 });
  };
  const shelf = (x, y) => {
    b.box(x, y, z + 0.2, 2.2, 0.12, 0.45, trim);
    let px = x - 0.95;
    while (px < x + 0.9) {
      const w = 0.13 + rnd() * 0.12, h = 0.45 + rnd() * 0.4;
      b.box(px + w / 2, y + 0.06 + h / 2, z + 0.2, w, h, 0.3, BOOKS[(rnd() * 5) | 0], { r: 0.02, glow: 0.12 });
      px += w + 0.03;
    }
  };
  const picture = (x, y, color) => {
    b.box(x, y, z + 0.02, 1.25, 1.0, 0.07, trim);
    b.box(x, y, z + 0.07, 1.05, 0.8, 0.02, color, { r: 0, glow: 0.3 });
    b.ball(x - 0.2, y + 0.1, z + 0.08, 0.14, "#fff3c4", { glow: 0.6, kz: 0.3 });
    b.cone(x + 0.15, y - 0.17, z + 0.09, 0.3, 0.42, "#2f7f6c", { seg: 4, kz: 0.2 });
  };
  /* mỗi trang xếp một kiểu cho khỏi giống nhau */
  const flip = seed % 2 ? 1 : -1;
  window_(flip * -4.4, 3.5, 1.5, 2.1, BOOKS[seed % 5]);
  window_(flip * 8.6, 4.2, 1.7, 2.0, BOOKS[(seed + 2) % 5]);
  shelf(flip * -7, 3.1);
  shelf(flip * -7.6, 5.0);
  shelf(flip * 4.6, 4.5);
  picture(flip * 4.3, 2.3, BOOKS[(seed + 1) % 5]);
  picture(flip * -10, 3.8, BOOKS[(seed + 3) % 5]);
  plant(b, flip * -3.5, -1.9, 1.35);
  plant(b, flip * 6.4, -1.8, 1.8);
  plant(b, flip * -8.8, -1.6, 1.5);
  b.box(flip * 3.7, 0.55, -1.9, 1.3, 1.1, 0.8, "#8a5f74", { r: 0.1 });
  b.box(flip * 3.7, 1.14, -1.9, 1.45, 0.1, 0.9, trim);
  b.ball(flip * 3.5, 1.36, -1.85, 0.17, "#4fd0b0", { glow: 0.2 });
  b.box(0, 0.015, 0.1, 5.2, 0.03, 2.6, BOOKS[(seed + 4) % 5], { r: 0.01 });
  b.box(0, 0.022, 0.1, 4.8, 0.03, 2.2, "#5a4a7a", { r: 0.01 });
}
