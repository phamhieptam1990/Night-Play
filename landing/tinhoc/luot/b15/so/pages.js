/* Trang sổ bài 15: tờ vẽ dựng trên giá, đúng ý bài gốc. */
import { drawScene } from "../../core/draw-so.js";
import { makeDoc, obj } from "../../core/draw-model.js";
import { pixelObjs } from "../../core/draw-render.js";
import { flyer, backdrop, flags, part, group, bubbleItems, bandD, THEMES, T, INK } from "../../core/draw-flyer.js";

const t = THEMES[0];
const page = (layers, h = 130) => makeDoc(100, h, layers, "#ffffff");
const layout = (good) => page([backdrop(t), flags(t), ...(good
  ? [part("head", 50, 36, 90, 48), part("pic", 50, 85, 58, 40), part("txt", 36, 116, 56, 22), part("logo", 80, 115, 24, 24)]
  : [part("txt", 30, 26, 40, 16), part("logo", 74, 30, 22, 22), part("head", 30, 74, 34, 18), part("pic", 70, 104, 34, 26)])], 130);
const shape = (fill, d) => obj("raw", { x: 50, y: 37, w: 90, h: 60, d, fill, stroke: INK, sw: 1.4 });
const boolDoc = (id) => makeDoc(100, 76, id === "diff" ? [shape("#2fb6a8", bandD(-14, 86, 6, 14, 14))]
  : [group("b", bubbleItems("Union").map((o) => ({ ...o, x: o.x + 50, y: o.y + 38 })), 50, 38, 62, 40, { w: 93, h: 60 })], "#ffffff");
const stack = (n) => page([backdrop(t), flags(t), part("head", 50, 36, 86, 40), part("pic", 50, 92, 74, 50)].slice(0, n), 130);
const bunch = () => group("b", bubbleItems().map((o) => ({ ...o, x: o.x + 50, y: o.y + 40 })), 50, 40, 62, 40);
const exportDoc = (n) => {
  if (n === 1) return page([backdrop(t), flags(t), part("head", 50, 36, 86, 40), { ...bunch(), y: 94 },
    obj("rect", { x: 50, y: 92, w: 70, h: 46, fill: "none", stroke: "#0b4fb3", sw: 1.6 })], 130);
  const one = makeDoc(60, 40, [{ ...bunch(), x: 30, y: 20, w: 60 }], "#ffffff");
  return n === 2 ? makeDoc(60, 40, pixelObjs(one, 36, { x: 30, y: 20, w: 60 }), "#ffffff")
    : makeDoc(60, 44, [{ ...one.layers[0], y: 18, w: 52, h: 34 }, T(30, 40, "300 × 200 = 60 000", 4.6)], "#ffffff");
};
const zoomed = (grid, z) => {
  const src = makeDoc(100, 80, [{ ...bunch(), w: 90, h: 58 }], "#ffffff"), layers = grid ? pixelObjs(src, 60, { x: 50, y: 40, w: 100 }) : src.layers;
  return makeDoc(100, 80, [obj("group", { x: 50 - (34 - 50) * z, y: 40 - (38 - 40) * z, w: 100 * z, h: 80 * z, base: [100, 80],
    items: layers.map((o) => ({ ...o, x: o.x - 50, y: o.y - 40 })) })], "#ffffff");
};
const dots = (dpi) => {
  const src = makeDoc(100, 76, [T(50, 40, "Sá", 56, "#9c1f4f")], "#ffffff");
  return makeDoc(100, 76, pixelObjs(src, dpi === "72" ? 20 : 84, { x: 50, y: 38, w: 100 }), "#ffffff");
};

export const PAGES = [
  { id: "layout", kind: "compare", name: "Dàn trang", line: "Sắp chữ và hình đúng chỗ.", sub: "Chọn một tờ.", keepName: true,
    items: [{ id: "good", name: "Tờ dễ đọc", short: "Dễ đọc", line: "Khối chính to nhất, nằm trên đầu." },
      { id: "bad", name: "Tờ khó đọc", short: "Khó đọc", line: "Khối nào cũng nhỏ: chẳng biết đọc gì." }],
    scene: drawScene((id) => layout(id !== "bad")),
    why: { text: "Chia tờ rơi thành nhóm: nền, dây cờ, sách, chữ, bong bóng, nét đứt. Làm từng nhóm cho dễ.", view: { yaw: 0.3, pitch: 0.18 } } },
  { id: "bool", kind: "compare", name: "Ghép hình", line: "Union gộp, Difference trừ.", sub: "Chọn một phép.", keepName: true,
    items: [{ id: "union", name: "Union", line: "Union: nhiều hình thành một hình." },
      { id: "diff", name: "Difference", short: "Difference", line: "Hình dưới trừ phần hình trên chồng vào." }],
    scene: drawScene((id) => boolDoc(id || "union")) },
  { id: "group", kind: "steps", name: "Nhóm, lớp", sub: "Group gom; Ungroup tách.", scene: drawScene((n) => stack(n)),
    steps: [{ line: "Nền vẽ trước, nằm dưới.", state: 1 }, { line: "Vẽ dây cờ: nằm trên nền.", state: 2 }, { line: "Chữ vẽ sau: nằm trên nữa.", state: 3 },
      { line: "Group gom hình để dời, co giãn cùng lúc.", state: 4 }] },
  { id: "png", kind: "steps", name: "Xuất PNG", sub: "Rộng × cao là số điểm ảnh.", scene: drawScene((n) => exportDoc(n)),
    steps: [{ line: "Selection: chỉ xuất phần đang chọn.", state: 1 }, { line: "PNG là bitmap: toàn điểm ảnh.", state: 2 },
      { line: "300 × 200 = 60 000 điểm ảnh.", state: 3 }] },
  { id: "dpi", kind: "compare", name: "dpi và px", line: "Điểm ảnh trên mỗi inch.", sub: "Thường dùng từ 72 đến 600.", keepName: true,
    items: [{ id: "72", name: "72 dpi", line: "72 dpi: in ra thấy răng cưa." }, { id: "300", name: "300 dpi", line: "300 dpi: in nét." }],
    scene: drawScene((id) => dots(id || "300")),
    why: { text: "Tờ 4 × 6 inch in 300 dpi cần ảnh 1200 × 1800 điểm ảnh.", view: { yaw: -0.3, pitch: 0.18 } } },
  { id: "vecpng", kind: "compare", name: "Vectơ, PNG", line: "Phóng to thì khác nhau.", sub: "Chọn một loại.", keepName: true,
    items: [{ id: "vec", name: "Vectơ", line: "Vectơ: tính lại, vẫn nét, tệp nhỏ." }, { id: "png", name: "PNG", line: "PNG: phóng to thì vỡ hạt." }],
    scene: drawScene((id) => zoomed(id === "png", 4)) },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề", q: "Tờ rộng 4 inch, in 300 dpi cần ảnh rộng?", options: ["300 px", "1200 px", "1800 px"], answer: 1,
    after: "4 × 300 = 1200 px.", scene: drawScene((s) => (s ? layout(true) : flyer()), { run: (draw, later, done) => { draw(1); later(900, done); } }) },
];
export const ENTRIES = [
  { id: "layout", label: "Dàn trang" }, { id: "bool", label: "Ghép hình", key: "union difference" }, { id: "group", label: "Nhóm, lớp", key: "group ungroup" },
  { id: "png", label: "Xuất PNG", key: "selection" }, { id: "dpi", label: "dpi, px" }, { id: "vecpng", label: "Vectơ, PNG" }, { id: "quiz1", label: "Đề" },
];
