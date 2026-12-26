/* Tờ rơi "Hội đổi sách" của quán Mèo Mây (b15): từng cụm hình dựng bằng đối tượng của bàn vẽ, gom được thành nhóm.
   Tờ 100 x 150 (tỉ lệ 4 x 6 inch). part(id, x, y, w, h) -> đối tượng của một cụm đặt vừa khung; flyer(opts) -> tờ hoàn chỉnh. */
import { obj, makeDoc } from "./draw-model.js";
import { catLayers } from "./draw-cat.js";

export const INK = "#14243f";
export const THEMES = [
  { id: "sun", name: "nắng", bg: "#ffedb0", band: "#2fb6a8", title: "#9c1f4f" },
  { id: "sky", name: "trời", bg: "#d4efff", band: "#ff8a5c", title: "#14498f" },
  { id: "leaf", name: "lá", bg: "#dcf6d8", band: "#8a6cf0", title: "#135c3c" },
];
export const R = (x, y, w, h, fill, o = {}) => obj("rect", { x, y, w, h, fill, ...o });
export const E = (x, y, w, h, fill, o = {}) => obj("ellipse", { x, y, w, h, fill, ...o });
export const T = (x, y, text, size, fill = INK, o = {}) => obj("text", { x, y, w: text.length * size * 0.6, h: size * 1.25, text, size, fill, ...o });
/* gom nhiều đối tượng (toạ độ tờ) thành một nhóm quanh tâm (cx, cy) khổ w x h */
export function group(id, items, cx, cy, w, h, o = {}) {
  return obj("group", { id, x: cx, y: cy, w, h, base: [w, h], items: items.map((i) => ({ ...i, x: i.x - cx, y: i.y - cy })), ...o });
}
/* đặt một cụm vẽ sẵn (quanh (0,0), khổ bw x bh) vào khung, giữ tỉ lệ */
function fit(id, items, bw, bh, x, y, w, h) {
  const k = Math.min(w / bw, h / bh);
  return obj("group", { id, x, y, w: bw * k, h: bh * k, base: [bw, bh], items });
}
export const bookItems = () => [
  R(0, 12, 54, 10, "#2456a6", { round: 0.3, stroke: INK, sw: 1 }), R(-8, 12, 3, 10, "#ffcf5c"),
  R(3, 2, 48, 10, "#e0436b", { round: 0.3, stroke: INK, sw: 1 }), R(-12, 2, 3, 10, "#ffffff"),
  R(-2, -8, 42, 10, "#2fb6a8", { round: 0.3, stroke: INK, sw: 1 }), R(10, -8, 3, 10, "#ffffff"),
  obj("poly", { x: 9, y: -17, w: 14, h: 9, pts: [[-0.5, -0.5], [0.5, -0.2], [0.2, 0.5], [-0.3, 0.3]], fill: "#ffcf3d", stroke: INK, sw: 1 }),
];
export const headItems = (t) => [
  T(0, -8, "HỘI ĐỔI", 15, t.title), T(0, 9, "SÁCH", 17, t.title),
];
export const textItems = () => [T(0, -6, "Chủ nhật này", 8.4), T(0, 6, "quán Mèo Mây", 8.4)];
export const logoItems = () => catLayers("happy", { x: 0, y: 0, s: 0.3 });
/* dải cờ răng cưa: một đường zích zắc */
export function bandD(y0 = 0, w = 100, teeth = 8, h = 6, drop = 6) {
  let d = `M${-w / 2} ${y0}H${w / 2}V${y0 + h}`;
  const step = w / teeth;
  for (let i = 0; i < teeth; i++) {
    const x = w / 2 - i * step;
    d += `L${x - step / 2} ${y0 + h + drop}L${x - step} ${y0 + h}`;
  }
  return d + "Z";
}
export const flags = (t, x = 50, y = 6) => obj("raw", { id: "flags", x, y, w: 100, h: 14, d: bandD(-7, 100, 8, 6, 7), fill: t.band, stroke: INK, sw: 0.8 });
export const bubbleD = (w, h) => {
  const a = w / 2, b = h / 2, f = (v) => v.toFixed(2);
  return `M${f(-a * 0.35)} ${f(b * 0.93)}C${f(-a * 1.3)} ${f(b * 0.55)} ${f(-a * 1.3)} ${f(-b)} 0 ${f(-b)}` +
    `C${f(a * 1.3)} ${f(-b)} ${f(a * 1.3)} ${f(b * 0.75)} ${f(a * 0.05)} ${f(b)}L${f(-a * 0.72)} ${f(b * 1.55)}Z`;
};
export const bubbleItems = (text = "Mang sách tới!") => [
  obj("raw", { id: "bshape", x: 0, y: -2, w: 56, h: 26, d: bubbleD(54, 24), fill: "#ffffff", stroke: INK, sw: 1.4 }),
  T(0, -2, text, Math.min(7.4, 80 / text.length), "#9c1f4f", { id: "btext" }),
];
export const dashes = (y) => Array.from({ length: 9 }, (_, i) => R(10 + i * 10, y, 6, 1.4, INK, { id: "dash" + i }));
const PARTS = { head: [headItems, 70, 36], pic: [bookItems, 58, 42], txt: [textItems, 66, 24], logo: [logoItems, 30, 28] };
export function part(id, x, y, w, h, t = THEMES[0]) {
  const [make, bw, bh] = PARTS[id];
  return fit(id, make(t), bw, bh, x, y, w, h);
}
/* nền là một đối tượng như mọi đối tượng khác: đổi lớp là che được cả tờ */
export const backdrop = (t) => group("bg", [R(50, 75, 100, 150, t.bg), E(84, 126, 46, 46, "#ffffff", { id: "sun" }), E(10, 60, 24, 24, "#ffffff")], 50, 75, 100, 150);
export function flyer({ theme = THEMES[0], say = "Mang sách tới!" } = {}) {
  return makeDoc(100, 150, [backdrop(theme), flags(theme), part("head", 50, 32, 84, 40, theme), part("pic", 33, 80, 56, 46),
    fit("bubble", bubbleItems(say), 58, 38, 72, 66, 50, 32), ...dashes(108), part("txt", 38, 126, 66, 30), part("logo", 83, 132, 28, 28)], "#ffffff");
}
