/* Bài 12: các tờ vẽ (logo Mèo Mây, biển quán, ảnh bánh, các lớp kính, huy hiệu). */
import { obj, makeDoc } from "../core/draw-model.js";
import { catLayers } from "../core/draw-cat.js";
import { pixelObjs, paint, bitmap } from "../core/draw-render.js";

export const INK = "#1d2a55";
const R = (x, y, w, h, fill, o = {}) => obj("rect", { x, y, w, h, fill, ...o });
const E = (x, y, w, h, fill, o = {}) => obj("ellipse", { x, y, w, h, fill, ...o });
const T = (x, y, text, size, fill = INK, o = {}) => obj("text", { x, y, w: text.length * size * 0.56, h: size * 1.25, text, size, fill, ...o });

/* cảnh 1: hai con mèo giống hệt nhau, A lưu lưới điểm, B lưu công thức */
export const oneCat = () => makeDoc(56, 56, catLayers("happy", { x: 28, y: 28, s: 0.56 }), "#ffffff");
export const PIXELS = 22;
export function twins() {
  const a = pixelObjs(oneCat(), PIXELS, { x: 50, y: 34, w: 56 });
  return makeDoc(100, 128, [R(50, 34, 62, 60, "#ffffff", { round: 0.12, stroke: INK, sw: 1 }), R(50, 98, 62, 56, "#ffffff", { round: 0.12, stroke: INK, sw: 1 }),
    ...a, ...catLayers("happy", { x: 50, y: 98, s: 0.56 }), T(11, 12, "A", 11), T(11, 76, "B", 11)], "#dff0ff");
}
/* vẽ phần quanh điểm (x, y) của tờ twins phóng to z lần lên canvas kính lúp cạnh d */
let cache = null;
export function lensPaint(g, d, x, y, z, perUnit) {
  cache ||= { small: bitmap(oneCat(), PIXELS), doc: twins() };
  const k = perUnit * z;
  g.save();
  g.fillStyle = "#dff0ff";
  g.fillRect(0, 0, d, d);
  g.translate(d / 2 - x * k, d / 2 - y * k);
  if (y < 66) {
    g.fillStyle = "#ffffff";
    g.fillRect(19 * k, 4 * k, 62 * k, 60 * k);
    g.imageSmoothingEnabled = false;
    g.drawImage(cache.small, 22 * k, 6 * k, 56 * k, 56 * k);
  } else paint(g, { ...cache.doc, bg: "none", layers: cache.doc.layers.filter((o) => o.y > 66) }, 0, 0, k);
  g.restore();
}

/* cảnh 3: mặt tiền quán, biển làm ở bàn nào thì ra thế ấy */
const photo = () => makeDoc(100, 80, [R(50, 40, 100, 80, "#8fb8d8"), R(50, 66, 100, 30, "#c98d52"), E(50, 52, 56, 34, "#f2c27a"), E(50, 40, 40, 24, "#ffe2a8"),
  E(38, 36, 7, 8, INK), E(62, 36, 7, 8, INK), E(50, 26, 12, 12, "#e0436b")], "none");
const logo = () => makeDoc(100, 100, catLayers("happy", { s: 0.96 }), "none");
const house = (inside) => makeDoc(100, 100, [R(50, 50, 100, 100, "#cfeaff"), R(50, 93, 100, 14, "#ffd79a"), R(50, 66, 80, 46, "#fff4dc", { stroke: INK, sw: 0.8 }),
  R(70, 73, 18, 32, "#2fb6a8"), R(33, 68, 30, 20, "#8fd4ff", { stroke: INK, sw: 0.8 }), R(50, 30, 66, 40, "#ffffff", { stroke: INK, sw: 1.4, round: 0.1 }), ...inside,
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => E(14 + i * 12, 52, 13, 9, i % 2 ? "#ffffff" : "#ff6b6b"))], "#cfeaff");
export function storefront(order, desk) {
  const ok = desk === order.desk;
  if (order.id === "cake") {
    const fix = ok ? (r, g, b) => [r * 1.12 + 18, g * 1.12 + 18, b * 1.12 + 14] : (r, g, b) => [r * 0.55, g * 0.55, b * 0.62];
    return house([...pixelObjs(photo(), ok ? 46 : 46, { x: 50, y: 30, w: 46, fix })]);
  }
  if (desk === "ink") return house(catLayers("happy", { x: 33, y: 30, s: 0.36 }).concat(T(64, 30, "MÈO MÂY", 7)));
  return house([...pixelObjs(logo(), 11, { x: 33, y: 30, w: 34 }), T(65, 30, "MÈO MÂY", 7, "#7b86a8")]);
}
export const ORDERS = [
  { id: "sign", desk: "ink", ask: "Biển to trước quán", good: "Vectơ: biển to mấy vẫn nét.", bad: "Logo bitmap phóng to: biển vỡ ô vuông!" },
  { id: "cake", desk: "gimp", ask: "Ảnh chụp bánh bị tối", good: "GIMP chỉnh sáng từng điểm ảnh.", bad: "Inkscape dựng hình, không hợp chỉnh ảnh: vẫn tối." },
  { id: "cup", desk: "ink", ask: "Logo in từ ly tới bạt", good: "Một tệp vectơ in mọi cỡ.", bad: "In lên bạt là răng cưa hết!" },
];

/* cảnh 4: các tấm kính */
export const GLASS = {
  sky: { name: "nền trời", make: () => [R(50, 50, 100, 100, "#8fd4ff")] },
  hill: { name: "đồi", make: () => [E(30, 96, 86, 56, "#3ecf8e"), E(86, 100, 70, 46, "#2bb574")] },
  star: { name: "ngôi sao", make: () => [obj("star", { x: 70, y: 28, w: 34, h: 34, fill: "#ffcf3d", stroke: INK, sw: 1.6 })] },
  cat: { name: "mèo", make: () => catLayers("happy", { x: 36, y: 58, s: 0.52, cloud: "#ffffff" }) },
};
export const GLASS_START = ["star", "sky", "hill", "cat"];
export const stackDoc = (ids, off = []) => makeDoc(100, 100, ids.filter((id) => !off.includes(id)).flatMap((id) => GLASS[id].make()), "#ffffff");

/* cảnh 5: huy hiệu tô và viền */
export const badge = (fill, stroke) => makeDoc(100, 100, [E(50, 50, 84, 84, fill, { stroke, sw: stroke === "none" ? 0 : 8 }),
  ...catLayers("happy", { x: 50, y: 50, s: 0.56 })], "#eef4ff");

/* cảnh 6 */
export const badgeStart = () => [E(50, 50, 80, 80, "#ffffff", { id: "base", name: "hình tròn nền", stroke: "#174a9c", sw: 3, lockRatio: true })];
