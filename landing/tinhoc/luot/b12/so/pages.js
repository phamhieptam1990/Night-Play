/* Trang sổ bài 12: tờ vẽ dựng trên giá, đúng ý bài gốc. */
import { drawScene } from "../../core/draw-so.js";
import { makeDoc, obj } from "../../core/draw-model.js";
import { pixelObjs } from "../../core/draw-render.js";
import { oneCat, storefront, ORDERS, stackDoc, badge, GLASS_START } from "../docs.js";

/* một góc mắt mèo phóng z lần, cách nhớ lưới hoặc công thức */
const eye = (z, grid) => {
  const src = oneCat(), layers = grid ? pixelObjs(src, 22, { x: 28, y: 28, w: 56 }) : src.layers;
  return makeDoc(56, 42, [obj("group", { x: 28 - (21 - 28) * z, y: 21 - (23 - 28) * z, w: 56 * z, h: 56 * z, base: [56, 56],
    items: layers.map((o) => ({ ...o, x: o.x - 28, y: o.y - 28 })) })], "#ffffff");
};
const zooms = (grid) => ["1", "4", "8"].map((z) => ({ id: z, name: `Phóng ${z} lần`, short: `x${z}`,
  line: z === "1" ? (grid ? "Nhìn xa vẫn ra con mèo." : "Nhìn thường: một con mèo.") : grid ? "Lưới điểm ảnh: lộ từng ô vuông." : "Tính lại từ công thức: vẫn nét." }));
const shapes = (id) => {
  const S = (type, o) => obj(type, { fill: "#ffcf3d", stroke: "#1d2a55", sw: 1.6, ...o });
  if (id === "rect") return makeDoc(100, 76, [S("rect", { x: 30, y: 38, w: 46, h: 30 }), S("rect", { x: 76, y: 38, w: 30, h: 30, fill: "#8fd4ff" })]);
  if (id === "node") return makeDoc(100, 76, [S("poly", { x: 50, y: 38, w: 70, h: 40, pts: [[-0.5, 0.5], [-0.2, -0.5], [0.1, 0.1], [0.5, -0.4], [0.4, 0.5]] }),
    ...[[15, 58], [36, 18], [57, 42], [85, 22], [78, 58]].map(([x, y]) => obj("rect", { x, y, w: 6, h: 6, fill: "#fff", stroke: "#0b4fb3", sw: 1.4 }))]);
  return makeDoc(100, 76, Array.from({ length: 8 }, (_, i) => S("ellipse", { x: 50 + 19 * Math.sin((i * Math.PI) / 4), y: 38 - 19 * Math.cos((i * Math.PI) / 4),
    w: 13, h: 30, rot: i * 45, fill: "#ff8fb0" })).concat(S("ellipse", { x: 50, y: 38, w: 18, h: 18 })));
};

export const PAGES = [
  { id: "bitmap", kind: "compare", name: "Bitmap", line: "Lưới điểm ảnh, mỗi điểm một màu.", sub: "Ảnh chụp là loại này.", keepName: true,
    items: zooms(true), scene: drawScene((z) => eye(+(z || 1), true)) },
  { id: "vector", kind: "compare", name: "Vectơ", line: "Lưu bằng công thức của hình.", sub: "Logo nên dùng loại này.", keepName: true,
    items: zooms(false), scene: drawScene((z) => eye(+(z || 1), false)) },
  { id: "apps", kind: "compare", name: "Phần mềm", line: "Chọn theo việc, cả hai miễn phí.", sub: "Chọn một phần mềm.", keepName: true,
    items: [{ id: "ink", name: "Inkscape", line: "Inkscape: vẽ đồ hoạ vectơ." }, { id: "gimp", name: "GIMP", line: "GIMP: chỉnh ảnh bitmap." }],
    scene: drawScene((id) => storefront(ORDERS[id === "gimp" ? 1 : 0], id === "gimp" ? "gimp" : "ink")) },
  { id: "tools", kind: "compare", name: "Công cụ vẽ", line: "Hình có sẵn và công cụ Nút.", sub: "Chọn một cái.", keepName: true,
    items: [{ id: "rect", name: "Chữ nhật", line: "Giữ Ctrl thì ra hình vuông." }, { id: "node", name: "Nút (N)", line: "Kéo điểm neo để sửa đường." },
      { id: "flower", name: "Hoa 8 cánh", short: "Hoa", line: "Mỗi cánh xoay thêm 45 độ." }],
    scene: drawScene((id) => shapes(id || "flower")),
    why: { text: "Một vòng 360 độ chia 8 cánh là 45 độ. Cờ tỉ lệ 2 : 3, rộng 200 thì dài 300.", view: { yaw: 0.35, pitch: 0.2 } } },
  { id: "layers", kind: "steps", name: "Lớp", sub: "Từ dưới lên trên.", scene: drawScene((n) => stackDoc(["sky", "hill", "star", "cat"].slice(0, n))),
    steps: [{ line: "Vẽ nền trời trước.", state: 1 }, { line: "Vẽ đồi: che một phần trời.", state: 2 }, { line: "Vẽ sao: nằm trên.", state: 3 },
      { line: "Vẽ sau nằm trên cùng. Đổi thứ tự được.", state: 4 }] },
  { id: "paint", kind: "compare", name: "Tô và viền", line: "Fill là ruột, Stroke là viền.", sub: "Inkscape: giữ Shift đặt viền.", keepName: true,
    items: [{ id: "fill", name: "Chỉ tô (Fill)", short: "Fill", line: "Chạm ô màu: đổi màu ruột." },
      { id: "line", name: "Chỉ viền (Stroke)", short: "Stroke", line: "Shift rồi chạm màu: đổi màu viền." },
      { id: "both", name: "Cả hai", line: "Một hình có cả ruột và viền." }],
    scene: drawScene((id) => (id === "fill" ? badge("#ffcf3d", "none") : id === "line" ? badge("none", "#ff6b6b") : badge("#ffcf3d", "#ff6b6b"))) },
  { id: "svg", kind: "steps", name: "Tệp SVG", sub: "Inkscape lưu hình thành SVG.", scene: drawScene((n) => (n === 2 ? badge("#3ecf8e", "#1d2a55") : badge("#ffcf3d", "#ff6b6b"))),
    steps: [{ line: "SVG là tệp vectơ.", state: 1 }, { line: "Mở lại vẫn sửa được từng hình.", state: 2 }] },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề", q: "Logo in từ thẻ nhỏ tới biển lớn nên dùng?", options: ["Bitmap", "Vectơ", "Như nhau"], answer: 1,
    after: "Vectơ tính lại từ công thức nên không vỡ.",
    scene: drawScene((s) => storefront(ORDERS[0], s ? "ink" : "gimp"), { run: (draw, later, done) => { draw(1); later(900, done); } }) },
];
export const ENTRIES = [
  { id: "bitmap", label: "Bitmap" }, { id: "vector", label: "Vectơ" }, { id: "apps", label: "Phần mềm", key: "inkscape gimp" }, { id: "tools", label: "Công cụ" },
  { id: "layers", label: "Lớp" }, { id: "paint", label: "Tô, viền", key: "fill stroke shift" }, { id: "svg", label: "Tệp SVG" }, { id: "quiz1", label: "Đề" },
];
