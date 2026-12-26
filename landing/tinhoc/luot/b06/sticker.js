/* Sticker 8×8: mã hoá thành 64 chữ số, vẽ ra ảnh cỡ bất kì, cân nặng bằng bộ nén thật của trình duyệt. */
import { urlBytes } from "./zip.js";

export const COLORS = ["", "#f7a13b", "#ff6f9c", "#22242e", "#ffffff", "#2fbf5b"];
export const NAMES = ["Tẩy", "Cam", "Hồng", "Đen", "Trắng", "Lục"];
export const CAT = "03000030" + "01300310" + "01111110" + "11511511" + "31132113" + "14444441" + "01444410" + "00111100";
export const SIZES = [64, 256, 512];

/* ảnh size×size; jpeg không có nền trong nên đổ nền trắng */
export function render(code, size, format = "png") {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (format === "jpeg") { g.fillStyle = "#ffffff"; g.fillRect(0, 0, size, size); }
  const s = size / 8;
  [...code].forEach((v, i) => {
    if (v === "0") return;
    g.fillStyle = COLORS[+v];
    g.fillRect((i % 8) * s, Math.floor(i / 8) * s, s, s);
  });
  return c;
}
export function weigh(code, size, format) {
  return urlBytes(render(code, size, format).toDataURL("image/" + format, 0.6));
}
