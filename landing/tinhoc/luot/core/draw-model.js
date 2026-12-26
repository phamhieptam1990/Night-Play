/* Bàn vẽ: tờ giấy { w, h, bg, layers: [đối tượng] } và các thao tác. Cuối mảng = trên cùng (vẽ sau nằm trên). */
import { hitObj } from "./draw-geo.js";

let serial = 0;
export const obj = (type, o = {}) => ({ id: o.id || "o" + ++serial, type, x: 50, y: 50, w: 30, h: 30, rot: 0, fill: "#ffcf5c", stroke: "none", sw: 0, ...o });
export const makeDoc = (w = 100, h = 100, layers = [], bg = "#ffffff") => ({ w, h, bg, layers });
export const cloneDoc = (d) => JSON.parse(JSON.stringify(d));
export const find = (d, id) => d.layers.find((o) => o.id === id);
export function add(d, o) { d.layers.push(o); return o; }
export function remove(d, id) { d.layers = d.layers.filter((o) => o.id !== id); }
/* how: "up" | "down" | "top" | "bottom". Trả về true nếu thứ tự đổi */
export function order(d, id, how) {
  const i = d.layers.findIndex((o) => o.id === id), n = d.layers.length;
  if (i < 0) return false;
  const to = how === "up" ? Math.min(n - 1, i + 1) : how === "down" ? Math.max(0, i - 1) : how === "top" ? n - 1 : 0;
  if (to === i) return false;
  const [o] = d.layers.splice(i, 1);
  d.layers.splice(to, 0, o);
  return true;
}
/* đối tượng trên cùng chạm được tại (x,y); pad nới vùng chạm */
export function pickAt(d, x, y, pad = 0) {
  for (const near of pad ? [0, pad] : [0]) {
    for (let i = d.layers.length - 1; i >= 0; i--) {
      const o = d.layers[i];
      if (!o.hidden && !o.lock && hitObj(o, x, y, near)) return o;
    }
  }
  return null;
}
/* bộ màu dùng chung: mỗi màu có tên chữ để người mù màu vẫn chọn được */
export const COLORS = [
  { c: "#ff6b6b", n: "đỏ" }, { c: "#ffcf3d", n: "vàng" }, { c: "#3ecf8e", n: "lục" },
  { c: "#4aa8ff", n: "lam" }, { c: "#9b6bff", n: "tím" }, { c: "#ffffff", n: "trắng" }, { c: "#1d2a55", n: "đen" },
];
export const colorName = (c) => COLORS.find((x) => x.c === c)?.n || (c === "none" ? "không" : c);
