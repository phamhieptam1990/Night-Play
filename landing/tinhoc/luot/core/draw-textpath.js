/* Chữ chạy theo đường (b14, Put on Path): mỗi chữ cái là một đối tượng chữ đặt và xoay theo đường, nên đổi chữ, màu, cỡ thì vẫn là chữ.
   Bàn vẽ SVG và canvas đều vẽ được bằng draw-render sẵn có. */
import { obj } from "./draw-model.js";
import { FONT } from "./draw-render.js";
import { ruler } from "./draw-bezier.js";

let g = null;
function widths(text, size) {
  g ||= document.createElement("canvas").getContext("2d");
  g.font = `900 100px ${FONT}`;
  return Array.from(text.normalize("NFC"), (c) => [c, (g.measureText(c).width * size) / 100]);
}
export const textWidth = (text, size) => widths(text, size).reduce((s, w) => s + w[1], 0);
/* offset 0..1: trượt chữ từ đầu đường đến sát cuối đường (vòng kín thì chạy quanh). lift: nhấc chữ lên khỏi đường */
export function glyphs(nodes, { text, offset = 0, size = 8, fill = "#1d2a55", open = true, lift = size * 0.55 }) {
  const r = ruler(nodes, open), list = widths(text, size), total = list.reduce((s, w) => s + w[1], 0);
  /* đường ngắn hơn câu chữ thì thu chữ lại cho đủ chỗ */
  const k = Math.min(1, r.length / total);
  let s = offset * (open ? r.length - total * k : r.length);
  const out = [];
  list.forEach(([c, w], i) => {
    w *= k;
    const at = open ? s + w / 2 : (((s + w / 2) % r.length) + r.length) % r.length;
    s += w;
    if (c === " ") return;
    const p = r.at(at), a = (p.a * Math.PI) / 180;
    out.push(obj("text", { id: "g" + i, text: c, size: size * k, fill, rot: p.a, x: p.x + Math.sin(a) * lift * k, y: p.y - Math.cos(a) * lift * k, w, h: size }));
  });
  return out;
}
/* chữ thẳng hàng như trước khi đặt lên đường (Remove from Path) */
export function straight({ text, size = 8, fill = "#1d2a55", x = 50, y = 50 }) {
  return obj("text", { text, size, fill, x, y, w: textWidth(text, size), h: size * 1.25 });
}
