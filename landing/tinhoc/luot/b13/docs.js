/* Bài 13: hình khuôn, bánh, bóng đổ. Mọi miếng bánh tính bằng core/draw-bool (đúng hình học khi dời hình). */
import { obj, makeDoc } from "../core/draw-model.js";
import { starPoints } from "../core/draw-geo.js";
import { bool, inside, loopsD, boxOf } from "../core/draw-bool.js";
import { catLayers } from "../core/draw-cat.js";

export const INK = "#1d2a55", CRUST = "#9a5b10", DOUGH = "#ffe3a6", GOLD = "#ffbe45";
export const OPS = [{ id: "union", name: "Union", vi: "hợp" }, { id: "inter", name: "Intersection", vi: "giao" }, { id: "diff", name: "Difference", vi: "trừ" }];
export const opName = (id) => ({ union: "Union", inter: "Intersection", diff: "Difference", excl: "Exclusion", div: "Division", cut: "Cut Path" })[id] || "";

/* sao bo tròn thành đa giác (mỗi góc một cung bậc hai), khớp hình bàn vẽ đang vẽ */
function starPoly(n, ratio, round, r) {
  const p = starPoints(n, ratio, r * 2, r * 2);
  if (!round) return p;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return p.flatMap((v, i) => {
    const a = mix(v, p[(i + p.length - 1) % p.length], round / 2), b = mix(v, p[(i + 1) % p.length], round / 2);
    return Array.from({ length: 7 }, (_, k) => mix(mix(a, v, k / 6), mix(v, b, k / 6), k / 6));
  });
}
/* shape = { t: "square"|"circle"|"star", x, y, r, n?, ratio?, round? } */
export function polyOf(s) {
  if (s.t === "square") return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [s.x + i * s.r, s.y + j * s.r]);
  if (s.t === "star") return starPoly(s.n || 5, s.ratio ?? 0.45, s.round || 0, s.r).map(([x, y]) => [s.x + x, s.y + y]);
  return Array.from({ length: 96 }, (_, i) => [s.x + s.r * Math.cos((i * Math.PI) / 48), s.y + s.r * Math.sin((i * Math.PI) / 48)]);
}
/* miếng bánh từ các vòng: một đối tượng kéo được, lỗ thủng nhìn xuyên xuống khay */
export function cake(id, loops, o = {}, dx = 0, dy = 0) {
  const [x0, y0, x1, y1] = boxOf(loops.flat()), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return obj("raw", { id, x: cx + dx, y: cy + dy, w: x1 - x0, h: y1 - y0, d: loopsD(loops, cx, cy), rule: "evenodd", fill: GOLD, stroke: CRUST, sw: 1.4, ...o });
}
/* hạt đường rắc trên bánh: chỉ rơi vào chỗ còn bánh */
export function sprinkles(loops, dx = 0, dy = 0) {
  const out = [], col = ["#ff5f8a", "#ffffff", "#2fbf86", "#4a86ff"];
  if (!loops.length) return out;
  const [x0, y0, x1, y1] = boxOf(loops.flat());
  let k = 0;
  for (let y = y0 + 5; y < y1 - 2; y += 9) for (let x = x0 + 5 + (k % 2) * 4; x < x1 - 2; x += 10, k++) {
    const ok = [[0, 0], [2.2, 0], [-2.2, 0], [0, 2.2], [0, -2.2]].every(([i, j]) => loops.filter((l) => inside(l, [x + i, y + j])).length % 2);
    if (ok) out.push(obj("rect", { id: "s" + k, x: x + dx, y: y + dy, w: 3.6, h: 1.4, round: 1, rot: (k * 47) % 180, fill: col[k % 4], lock: true }));
  }
  return out;
}
export const shadowOf = (loops, id = "sh", dx = 1.6, dy = 2.4) => cake(id, loops, { fill: "rgba(30,42,90,.34)", stroke: "none", sw: 0, lock: true }, dx, dy);
export const cookie = (id, loops) => (loops.length ? [shadowOf(loops, id + "sh"), cake(id, loops, { lock: true }), ...sprinkles(loops)] : []);
/* khuôn: viền chỉ đường, hình mờ; movable = kéo được */
export function mold(id, s, { fill = "rgba(74,168,255,.3)", stroke = "#1c5fc4", lock = false, sw = 1.3 } = {}) {
  const o = { id, x: s.x, y: s.y, w: s.r * 2, h: s.r * 2, fill, stroke, sw, lock, name: s.t === "square" ? "khối vuông" : s.t === "star" ? "khuôn sao" : "khuôn tròn" };
  if (s.t === "star") return obj("star", { ...o, n: s.n, ratio: s.ratio, round: s.round });
  return obj(s.t === "square" ? "rect" : "ellipse", o);
}
export const label = (id, x, y, text, size = 6, fill = INK) => obj("text", { id, x, y, text, size, fill, w: text.length * size * 0.6, h: size * 1.3, lock: true });
/* khay bột: nền tờ vẽ */
export const tray = (layers, w = 100, h = 92) => makeDoc(w, h, [obj("rect", { id: "tray", x: w / 2, y: h / 2, w: w - 4, h: h - 4, round: 0.12, fill: "#f3f7ff",
  stroke: "#9fb6e0", sw: 1.2, lock: true }), ...layers], "#dce8ff");

export const starObj = (S, o = {}) => obj("star", { id: "star", x: 50, y: 50, w: 72, h: 72, n: S.n, ratio: S.ratio, round: S.round, fill: GOLD, stroke: CRUST, sw: 1.8,
  name: "ngôi sao", ...o });

/* bóng đổ khách đưa: a đứng yên, b là khuôn kéo tới đích at bằng phép op */
export const SHADOWS = {
  moon: { name: "Trăng khuyết", a: { t: "circle", x: 46, y: 50, r: 30 }, b: { t: "circle", r: 28 }, at: [62, 40], start: [78, 72], op: "diff" },
  cloud: { name: "Đám mây", a: { t: "circle", x: 38, y: 52, r: 22 }, b: { t: "circle", r: 28 }, at: [60, 44], start: [76, 68], op: "union" },
  leaf: { name: "Chiếc lá", a: { t: "circle", x: 36, y: 46, r: 30 }, b: { t: "circle", r: 30 }, at: [64, 46], start: [68, 66], op: "inter" },
  bite: { name: "Bánh cắn dở", a: { t: "square", x: 46, y: 52, r: 27 }, b: { t: "circle", r: 18 }, at: [73, 27], start: [30, 72], op: "diff" },
};
export const result = (a, b, op) => bool(polyOf(a), polyOf(b), op);
/* hai miếng giống nhau tới đâu (0..1): đếm ô lưới */
export function alike(p, q, step = 1.5) {
  let both = 0, any = 0;
  const has = (loops, pt) => loops.filter((l) => inside(l, pt)).length % 2 === 1;
  for (let x = 0.7; x < 100; x += step) for (let y = 0.7; y < 100; y += step) {
    const a = has(p, [x, y]), b = has(q, [x, y]);
    if (a || b) any++;
    if (a && b) both++;
  }
  return any ? both / any : 0;
}
export const face = (x, y, s, mood = "happy") => catLayers(mood, { x, y, s }).map((o) => ({ ...o, lock: true }));
