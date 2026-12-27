/* Món chọn cho vui ở cảnh 4: quả bóng nhỏ, chiếc tất lẻ. */
import { shape, group } from "../core/world.js";

export const ball = () => group(shape((b) => {
  b.ball(0, 0.36, 0, 0.36, "#ff5d73", { seg: 24 });
  b.torus(0, 0.36, 0, 0.355, 0.04, "#ffffff", { rx: Math.PI / 2 });
}));
export const sock = () => group(shape((b) => {
  b.cyl(0, 0.5, 0, 0.16, 0.15, 0.56, "#4cb2fa", { seg: 16 });
  b.cyl(0, 0.77, 0, 0.17, 0.17, 0.1, "#ffffff", { seg: 16 });
  b.ball(0.13, 0.18, 0, 0.18, "#4cb2fa", { kx: 1.6, ky: 0.85 });
}));
