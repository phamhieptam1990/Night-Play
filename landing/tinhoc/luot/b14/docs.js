/* Bài 14: tách trà, làn khói, các đường dẫn chữ, thiệp khai trương. */
import { obj, makeDoc } from "../core/draw-model.js";
import { anchor, pathObj, ruler, through } from "../core/draw-bezier.js";
import { glyphs, straight, textWidth } from "../core/draw-textpath.js";
import { catLayers } from "../core/draw-cat.js";

export const INK = "#1d2a55", SMOKE = "#7a6bd8", BLUE = "#1c5fc4";
export const paper = (layers, w = 100, h = 100, bg = "#f3f7ff") => makeDoc(w, h, layers, bg);
const k = 0.5523;

/* tách trà ở đáy tờ, miệng tách tại y = 76 */
export const cup = (x = 50, y = 76) => [
  obj("ellipse", { id: "saucer", x, y: y + 17, w: 52, h: 8, fill: "#ffd79a", stroke: "#a86a12", sw: 1, lock: true }),
  obj("ellipse", { id: "ear", x: x + 19, y: y + 6, w: 14, h: 12, fill: "none", stroke: "#1d9a8c", sw: 3.4, lock: true }),
  obj("poly", { id: "cup", x, y: y + 8, w: 36, h: 16, pts: [[-0.5, -0.5], [0.5, -0.5], [0.3, 0.5], [-0.3, 0.5]], fill: "#2fb6a8", stroke: "#146a61", sw: 1.2, lock: true }),
  obj("ellipse", { id: "tea", x, y, w: 36, h: 6, fill: "#f2a93b", stroke: "#146a61", sw: 1.2, lock: true }),
];
export const smokeStart = () => through([[50, 70], [50, 44], [50, 14]]);
export const archStart = () => [anchor(14, 72, 14, 72, 16, 44), anchor(50, 30, 30, 30, 70, 30), anchor(86, 72, 84, 44, 86, 72)];
export const addStart = () => [anchor(12, 60, 12, 60, 24, 28), anchor(50, 50, 38, 34, 62, 66), anchor(88, 40, 76, 72, 88, 40)];

export const PATHS = {
  arc: { name: "Vòng cung", open: true, make: () => [anchor(9, 66, 9, 66, 22, 22), anchor(91, 66, 78, 22, 91, 66)] },
  wave: { name: "Lượn sóng", open: true, make: () => [anchor(8, 52, 8, 52, 24, 24), anchor(50, 50, 36, 68, 64, 32), anchor(92, 48, 76, 76, 92, 48)] },
  circle: { name: "Đường tròn", open: false, make: () => {
    const x = 50, y = 50, r = 31, c = r * k;
    return [anchor(x - r, y, x - r, y + c, x - r, y - c), anchor(x, y - r, x - c, y - r, x + c, y - r), anchor(x + r, y, x + r, y - c, x + r, y + c),
      anchor(x, y + r, x + c, y + r, x - c, y + r)];
  } },
};
export const TEXTS = ["CHÚC MỪNG", "KHAI TRƯƠNG", "TRÀ NÓNG THƠM"];
export const INKS = [{ c: "#1d2a55", n: "đen" }, { c: "#c2255c", n: "đỏ" }, { c: "#1c5fc4", n: "lam" }, { c: "#0b7a55", n: "lục" }];

/* chữ trên đường; vòng tròn thì off = 0 là chữ nằm giữa đỉnh vòng */
export function onPath(nodes, { text, off = 0, size = 9, fill = INK, open = true }) {
  const offset = open ? off : 0.25 - textWidth(text, size) / 2 / ruler(nodes, false).length + off;
  return glyphs(nodes, { text, offset, size, fill, open });
}
export const loose = (text, fill = INK, y = 12) => straight({ text, fill, size: 9, x: 50, y });
export const guide = (nodes, open = true, o = {}) => pathObj(nodes, { id: "path", open, stroke: "#7d93c4", sw: 1.1, lock: true, ...o });
/* đoạn thẳng nối điểm neo với tay cầm */
export const stick = (id, x0, y0, x1, y1) => pathObj([anchor(x0, y0), anchor(x1, y1)], { id, stroke: "#d6336c", sw: 0.8, lock: true });
export const num = (i, x, y) => [obj("ellipse", { id: "nb" + i, x, y, w: 8, h: 8, fill: "#ffcf3d", stroke: INK, sw: 0.7, lock: true }),
  obj("text", { id: "nt" + i, x, y, w: 5, h: 6, text: String(i), size: 5.6, fill: INK, lock: true })];

export function card(c) {
  const p = PATHS[c.shape], nodes = p.make(), ink = INKS[c.col % INKS.length].c, shift = c.shape === "circle" ? 0 : 6;
  nodes.forEach((n) => { n.y -= shift; n.iy -= shift; n.oy -= shift; });
  const cat = catLayers("happy", { x: 50, y: c.shape === "circle" ? 50 : 66, s: c.shape === "circle" ? 0.42 : 0.5 });
  return paper([obj("rect", { id: "frame", x: 50, y: 50, w: 94, h: 94, round: 0.1, fill: "#fff7e3", stroke: "#e9a94f", sw: 2.4, lock: true }), ...cat,
    ...onPath(nodes, { text: TEXTS[c.txt % TEXTS.length], off: c.off || 0, size: 9.5, fill: ink, open: p.open }),
    obj("text", { id: "sub", x: 50, y: 91, w: 60, h: 8, text: "quán trà Mèo Mây", size: 6, fill: INK, lock: true })], 100, 100, "#dff0ff");
}
