/* Bài 33: các tờ vẽ của quán trà hư cấu Mèo Mây (dựng bằng hình của bàn vẽ). */
import { obj, makeDoc } from "../core/draw-model.js";
import { catLayers } from "../core/draw-cat.js";
import { pixelObjs } from "../core/draw-render.js";

export const INK = "#1d2a55";
const R = (x, y, w, h, fill, o = {}) => obj("rect", { x, y, w, h, fill, ...o });
const E = (x, y, w, h, fill, o = {}) => obj("ellipse", { x, y, w, h, fill, ...o });
const T = (x, y, text, size, fill = INK, o = {}) => obj("text", { x, y, w: Math.max(10, text.length * size * 0.56), h: size * 1.25, text, size, fill, ...o });
const L = (x, y, w, h, pts, stroke = INK, sw = 2, o = {}) => obj("poly", { x, y, w, h, pts, open: true, fill: "none", stroke, sw, ...o });
const line = (x0, y0, x1, y1, stroke = INK, sw = 1.5) =>
  L((x0 + x1) / 2, (y0 + y1) / 2, Math.abs(x1 - x0) || 1, Math.abs(y1 - y0) || 1,
    [[x0 <= x1 ? -0.5 : 0.5, y0 <= y1 ? -0.5 : 0.5], [x0 <= x1 ? 0.5 : -0.5, y0 <= y1 ? 0.5 : -0.5]], stroke, sw);

/* ly trà sữa */
export function cup(x, y, s, tea = "#f2b46a") {
  const at = (type, dx, dy, w, h, o) => obj(type, { x: x + dx * s, y: y + dy * s, w: w * s, h: h * s, ...o, sw: (o.sw || 0) * s });
  return [
    at("poly", 0, 4, 34, 40, { fill: "#ffffff", stroke: INK, sw: 2, pts: [[-0.5, -0.5], [0.5, -0.5], [0.34, 0.5], [-0.34, 0.5]] }),
    at("poly", 0, 10, 30, 28, { fill: tea, pts: [[-0.5, -0.5], [0.5, -0.5], [0.36, 0.5], [-0.36, 0.5]] }),
    at("rect", 8, -24, 5, 24, { fill: "#e0436b", rot: 18 }),
    ...[[-7, 16], [1, 19], [9, 15], [-2, 12]].map(([dx, dy]) => at("ellipse", dx, dy, 6, 6, { fill: INK })),
  ];
}

/* cảnh 1: bản nháp đổi theo câu đã hỏi khách */
export function draft(S) {
  const sell = S.asked.includes("sell"), who = S.asked.includes("who"), where = S.asked.includes("where");
  const layers = [R(50, 62.5, 100, 125, who ? "#bfeaff" : "#2b2650")];
  if (who) for (const [x, y, c] of [[9, 7, "#ffcf3d"], [91, 36, "#ff6b6b"], [10, 84, "#3ecf8e"], [91, 120, "#9b6bff"]]) {
    layers.push(obj("star", { x, y, w: 14, h: 14, n: 5, fill: c }));
  }
  if (!who) layers.push(obj("poly", { x: 50, y: 61, w: 80, h: 62, fill: "none", stroke: "#e2b84d", sw: 2.5, pts: [[0, -0.5], [0.5, 0], [0, 0.5], [-0.5, 0]] }));
  const big = where ? 15 : 8.5, col = who ? INK : "#f4d67a";
  layers.push(T(50, where ? 22 : 20, sell ? "TRÀ MÈO MÂY" : "SANG TRỌNG", where ? 11.5 : big, col));
  if (sell) layers.push(...cup(50, where ? 68 : 62, where ? 1.15 : 0.9));
  else layers.push(obj("star", { x: 50, y: 62, w: 44, h: 44, n: 8, ratio: 0.72, fill: "#e2b84d" }), E(50, 62, 16, 16, "#fff3c4"));
  layers.push(T(50, where ? 101 : 98, sell ? (who ? "Ly nhỏ sau giờ học" : "Trà sữa thủ công") : "Đẳng cấp · Tinh tế", where ? 8 : 6, col));
  if (where) layers.push(T(50, 114, sell ? "Ghé quán nha!" : "Quý phái", 7.5, col));
  return makeDoc(100, 125, layers, "#ffffff");
}

/* cảnh 2: thẻ đơn hàng */
const card = (inner) => makeDoc(100, 80, [R(50, 40, 96, 76, "#ffffff", { round: 0.16, stroke: "#2456a6", sw: 1.4 }), ...inner], "none");
export const ORDERS = [
  { id: "logo", name: "Logo quán", yes: true, art: () => card([...catLayers("happy", { x: 50, y: 40, s: 0.62 })]) },
  { id: "poster", name: "Áp phích khai trương", yes: true, art: () => card([R(50, 40, 46, 66, "#bfeaff"), T(50, 18, "KHAI TRƯƠNG", 5.6), ...cup(50, 46, 0.6), T(50, 66, "Thứ bảy", 5)]) },
  { id: "song", name: "Bản nhạc cho quán", yes: false, why: "Bản nhạc để nghe, không phải sản phẩm đồ hoạ.",
    art: () => card([...[24, 32, 40, 48, 56].map((y) => line(12, y, 88, y, INK, 0.8)),
      ...[[26, 52], [46, 40], [66, 46]].flatMap(([x, y]) => [E(x, y, 10, 8, INK), line(x + 4.6, y, x + 4.6, y - 24, INK, 1.6)])]) },
  { id: "flyer", name: "Tờ rơi giảm giá", yes: true, art: () => card([R(50, 40, 76, 56, "#fff0b8", { rot: -5 }), T(48, 26, "MUA 2", 11), T(52, 42, "tặng topping", 7, "#a8163f"), ...cup(74, 56, 0.36)]) },
  { id: "code", name: "Mã nguồn máy tính tiền", yes: false, why: "Mã nguồn là việc của người làm phần mềm.",
    art: () => card([R(50, 40, 80, 56, "#10233f", { round: 0.14 }), T(36, 26, "tong = 0", 6.5, "#8fe6ff"), T(46, 40, "for mon in don:", 6.5, "#ffcf3d"), T(52, 54, "tong += gia", 6.5, "#9df0c0")]) },
  { id: "cover", name: "Bìa sách công thức", yes: true, art: () => card([R(52, 40, 46, 64, "#ff8a5c", { round: 0.08 }), R(32, 40, 8, 64, "#b4431a"), T(55, 22, "101 MÓN", 6.6, "#ffffff"), ...cup(55, 48, 0.55)]) },
  { id: "web", name: "Trang web của quán", yes: true, art: () => card([R(50, 40, 82, 60, "#e8f4ff", { round: 0.1, stroke: INK, sw: 1.2 }), R(50, 15, 82, 10, "#174a9c"), ...[18, 24, 30].map((x) => E(x, 15, 4, 4, "#ffcf3d")),
    ...catLayers("happy", { x: 30, y: 44, s: 0.3 }), R(65, 36, 36, 6, INK), R(65, 48, 36, 4, "#7b8fc0"), R(58, 58, 22, 9, "#3ecf8e", { round: 1 })]) },
];

/* cảnh 3: bốn khối áp phích (mỗi khối là một cụm, kéo và co được) */
const group = (id, name, x, y, w, h, items, o = {}) => obj("group", { id, name, x, y, w, h, base: [w, h], items, ...o });
export const posterStart = () => [
  group("pic", "hình", 30, 98, 34, 34, catLayers("happy", { x: 0, y: 0, s: 0.36 }).concat()),
  group("info", "giờ mở cửa", 72, 108, 34, 11, [R(0, 0, 34, 11, "#fff0b8", { round: 0.4 }), T(0, 0, "7 giờ đến 21 giờ", 3.6)]),
  group("deco", "ngôi sao", 50, 40, 62, 62, [obj("star", { x: 0, y: 0, w: 62, h: 62, n: 8, ratio: 0.62, fill: "#c92a2a" }), T(0, 0, "WOW", 13, "#ffffff")]),
  group("title", "tiêu đề", 50, 26, 40, 9, [R(0, 0, 40, 9, "#ffffff", { round: 0.5 }), T(0, 0, "TRÀ MÈO MÂY", 4.6)]),
];
export const posterDoc = (layers) => makeDoc(100, 125, layers, "#bfeaff");

/* cảnh 4: sản phẩm của từng đơn khi làm bằng từng phần mềm */
const logoArt = () => makeDoc(100, 100, catLayers("happy", { s: 0.92 }), "none");
const photoSrc = () => makeDoc(100, 80, [R(50, 40, 100, 80, "#8fb8d8"), R(50, 66, 100, 30, "#c98d52"), E(50, 52, 56, 34, "#f2c27a"), E(50, 40, 40, 24, "#ffe2a8"),
  E(38, 36, 7, 8, INK), E(62, 36, 7, 8, INK), E(50, 26, 12, 12, "#e0436b")], "none");
const outline = (layers) => layers.map((o) => ({ ...o, fill: "none", stroke: INK, sw: 0.7 }));
export function product(order, tool) {
  const ok = tool === order.tool, base = [];
  if (order.id === "logo") {
    if (tool === "ai") return makeDoc(100, 100, logoArt().layers);
    if (tool === "ps") return makeDoc(100, 100, pixelObjs(logoArt(), 16, { w: 100, gap: 0.05 }));
    if (tool === "id") return makeDoc(100, 100, [R(50, 50, 80, 94, "#f4f6fc", { stroke: INK, sw: 0.8 }), ...catLayers("sad", { x: 30, y: 28, s: 0.3 }),
      ...[20, 28, 36].map((y) => R(68, y, 30, 3, "#8b98bd")), ...[52, 60, 68, 76, 84].map((y) => R(50, y, 66, 3, "#8b98bd"))]);
    return makeDoc(100, 100, outline(logoArt().layers));
  }
  if (order.id === "photo") {
    const lift = ok ? (r, g, b) => [r * 1.12 + 18, g * 1.12 + 18, b * 1.12 + 14] : (r, g, b) => [r * 0.55, g * 0.55, b * 0.62];
    if (tool === "ps") return makeDoc(100, 100, pixelObjs(photoSrc(), 40, { w: 96, fix: lift }), "#dfe6f5");
    if (tool === "ai") return makeDoc(100, 100, photoSrc().layers.map((o, i) => ({ ...o, y: o.y + 10, fill: ["#586a86", "#6b4a2c", "#86683f", "#8d7a58", INK, INK, "#7a2a44"][i] })), "#dfe6f5");
    if (tool === "id") return makeDoc(100, 100, [R(50, 50, 84, 94, "#ffffff", { stroke: INK, sw: 0.8 }), R(50, 14, 64, 6, INK),
      ...pixelObjs(photoSrc(), 24, { y: 46, w: 62, fix: lift }), ...[76, 84].map((y) => R(50, y, 64, 3, "#8b98bd"))], "#dfe6f5");
    return makeDoc(100, 100, outline(photoSrc().layers.map((o) => ({ ...o, y: o.y + 10 }))), "#dfe6f5");
  }
  if (order.id === "menu") {
    const neat = tool === "id";
    const off = [[0, 0, -9], [4, 3, 11], [-3, -2, -6], [2, 5, 14], [-5, 1, -12], [3, -4, 8]];
    for (let i = 0; i < 6; i++) {
      const [dx, dy, rot] = neat ? [0, 0, 0] : off[i], x = 20 + (i % 3) * 30 + dx, y = 27 + Math.floor(i / 3) * 46 + dy;
      if (tool === "cad") { base.push(R(x, y, 26, 40, "none", { stroke: INK, sw: 0.7 }), line(x - 13, y - 20, x + 13, y + 20, INK, 0.5)); continue; }
      base.push(R(x, y, 26, 40, "#ffffff", { stroke: INK, sw: 0.8, rot }), R(x, y - 13, neat ? 20 : 22, 5, "#174a9c", { rot }),
        ...[0, 8, 16].map((k) => R(x + (neat ? 0 : (k % 16 ? 4 : -3)), y - 2 + k, 20, 2.6, "#8b98bd", { rot })), ...(neat ? [T(x, y + 17.5, String(i + 1), 4)] : []));
    }
    return makeDoc(100, 100, base, "#dfe6f5");
  }
  const wob = tool === "cad" ? 0 : 5;
  const walls = [[8, 14, 92, 14], [92, 14, 92, 86], [92, 86, 8, 86], [8, 86, 8, 14], [8, 46, 62, 46], [62, 46, 62, 66]];
  walls.forEach(([a, b, c, d], i) => base.push(line(a, b + (i % 2 ? wob : 0), c + (i % 3 ? -wob : wob), d - (i % 2 ? 0 : wob), INK, 2.4)));
  base.push(R(34, 30, 34, 12, tool === "cad" ? "#ffd79a" : "#c9b4d8", { stroke: INK, sw: 1, rot: tool === "cad" ? 0 : 13 }), T(34, 30, "quầy", 6),
    E(28, 68, 14, 14, "#8fd4ff", { stroke: INK, sw: 1 }), E(48, 68, 14, 14, "#8fd4ff", { stroke: INK, sw: 1 }), T(78, 30, "bếp", 6));
  if (tool === "cad") base.push(line(8, 94, 92, 94, "#0b5d84", 0.8), line(8, 91, 8, 97, "#0b5d84", 0.8), line(92, 91, 92, 97, "#0b5d84", 0.8));
  return makeDoc(100, 100, base, "#ffffff");
}

/* cảnh 5: ba bản phác */
export function sketch(n) {
  const c = [["#ffcf5c", "#8f1238"], ["#c8f0d8", "#0f3a80"], ["#ffd3c2", "#5c1f7a"]][n];
  return makeDoc(60, 80, [R(30, 40, 60, 80, c[0]), n === 1 ? obj("star", { x: 30, y: 46, w: 46, h: 46, n: 6, fill: "#ffffff" }) : E(30, 46, 44, 44, "#ffffff"),
    ...(n === 2 ? catLayers("happy", { x: 30, y: 46, s: 0.38 }) : cup(30, 46, 0.7)), T(30, 12, "MÈO MÂY", 8, c[1]), T(30, 72, "Bản " + (n + 1), 7)], "none");
}

/* cảnh 6: bản đồ lối vào nghề */
export const PLACES = [
  { id: "uni", x: 24, y: 24, name: "Đại học, cao đẳng", short: "Đại học",
    text: "Ngành mĩ thuật, kiến trúc, thiết kế đồ hoạ, công nghệ thông tin." },
  { id: "school", x: 76, y: 24, name: "Trường nghề, trung tâm", short: "Trường nghề", text: "Trung tâm và trường dạy nghề dạy phần mềm đồ hoạ, thực hành nhiều." },
  { id: "self", x: 24, y: 74, name: "Tự học", short: "Tự học", text: "Tự học qua mạng, tập làm sản phẩm, giữ lại thành hồ sơ." },
  { id: "jobs", x: 76, y: 74, name: "Trang việc làm", short: "Việc làm", text: "Tìm tin tuyển bằng công cụ tìm kiếm hoặc trang việc làm." },
];
export function mapDoc(seen, cur) {
  const layers = [R(50, 50, 100, 100, "#c8f0c8"), E(12, 50, 16, 24, "#8fd4ff"), E(88, 52, 14, 20, "#8fd4ff")];
  for (const p of PLACES) {
    const on = seen.includes(p.id);
    layers.push(line(50, 50, p.x, p.y, on ? "#d9480f" : "#ffffff", on ? 4 : 3));
  }
  layers.push(obj("star", { x: 50, y: 50, w: 22, h: 22, fill: "#ffcf3d", stroke: INK, sw: 1.2 }));
  for (const p of PLACES) {
    const roof = { uni: "#9b6bff", school: "#ff8a5c", self: "#4aa8ff", jobs: "#e0436b" }[p.id];
    if (cur === p.id) layers.push(E(p.x, p.y, 36, 36, "none", { stroke: "#d9480f", sw: 2 }));
    layers.push(R(p.x, p.y + 3, 22, 16, "#ffffff", { stroke: INK, sw: 1 }),
      obj("poly", { x: p.x, y: p.y - 9, w: 28, h: 10, fill: roof, stroke: INK, sw: 1, pts: [[0, -0.5], [0.5, 0.5], [-0.5, 0.5]] }),
      R(p.x, p.y + 6, 6, 10, roof), R(p.x, p.y + 17.5, p.short.length * 3.6 + 5, 8, "#ffffff", { round: 0.6 }), T(p.x, p.y + 17.5, p.short, 5.6));
    if (seen.includes(p.id)) layers.push(E(p.x + 12, p.y - 8, 9, 9, "#12704a", { stroke: "#fff", sw: 1 }),
      L(p.x + 12, p.y - 8, 5, 4, [[-0.5, 0], [-0.1, 0.5], [0.5, -0.5]], "#ffffff", 1.4));
  }
  return makeDoc(100, 100, layers);
}
