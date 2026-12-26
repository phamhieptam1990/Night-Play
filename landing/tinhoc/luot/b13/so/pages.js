/* Trang sổ bài 13: tờ vẽ dựng trên giá, hình ghép tính đúng như trong bài. */
import { drawScene } from "../../core/draw-so.js";
import { tray, mold, cookie, label, starObj, result, DOUGH } from "../docs.js";
import { knifeParts } from "../acts3.js";

const SQ = { t: "square", x: 40, y: 52, r: 25 }, RO = { t: "circle", x: 66, y: 36, r: 23 };
const ghost = { fill: "rgba(0,0,0,0)", stroke: "#4b63a8", sw: 0.9, lock: true };
const before = (swap) => {
  const low = swap ? RO : SQ, high = swap ? SQ : RO;
  return tray([mold("a", low, { fill: DOUGH, stroke: "#9a5b10" }), mold("b", high, { fill: "rgba(74,168,255,.55)" })]);
};
const after = (op, swap) => tray([...cookie("c", result(swap ? RO : SQ, swap ? SQ : RO, op)), mold("a", SQ, ghost), mold("b", RO, ghost)]);
const steps = (op) => drawScene((n) => (n === 2 ? after(op) : before()));
const star = (v) => tray([starObj({ n: v === "corners" ? 8 : 5, ratio: v === "ratio" ? 0.75 : 0.45, round: v === "round" ? 0.8 : 0 }, { y: 48 })], 100, 96);
const op = (id, name, one, two, last) => ({ id, kind: "steps", name, sub: one, scene: steps(id), steps: [{ line: two, state: 1 }, { line: last, state: 2 }] });

export const PAGES = [
  { id: "star", kind: "compare", name: "Ngôi sao", line: "Sao chỉnh được ba thứ.", sub: "Chọn một cái.", keepName: true,
    items: [{ id: "corners", name: "Corners", line: "Corners: số đỉnh. Đây là 8." }, { id: "ratio", name: "Tỉ lệ", line: "Tỉ lệ bán kính lớn: cánh mập." },
      { id: "round", name: "Rounded", line: "Rounded: đỉnh cong tròn." }],
    scene: drawScene((v) => star(v || "corners")) },
  op("union", "Union", "Hợp hai hình.", "Hai hình chồng nhau.", "Thành một hình liền."),
  op("inter", "Giao", "Intersection.", "Hai hình chồng nhau.", "Chỉ còn phần chung."),
  { id: "diff", kind: "compare", name: "Trừ", line: "Difference: hình dưới trừ hình trên.", sub: "Chọn hình nằm dưới.", keepName: true,
    items: [{ id: "sq", name: "Vuông ở dưới", short: "Vuông", line: "Vuông bị khuyết phần tròn che." },
      { id: "ro", name: "Tròn ở dưới", short: "Tròn", line: "Tròn bị khuyết: ra hình trăng." }],
    scene: drawScene((v) => after("diff", v === "ro")) },
  { id: "cut", kind: "steps", name: "Cut Path", sub: "Cắt nét viền.", scene: drawScene((n) => (n === 2 ? tray(knifeParts("cut")) : before())),
    steps: [{ line: "Hình vuông nằm dưới.", state: 1 }, { line: "Viền hình dưới đứt thành sợi, không tô.", state: 2 }] },
  { id: "split", kind: "compare", name: "Chia, loại", line: "Exclusion và Division.", sub: "Chọn một cái.", keepName: true,
    items: [{ id: "excl", name: "Exclusion", line: "Bỏ phần chung, giữ hai phần còn lại." }, { id: "div", name: "Division", line: "Hình dưới vỡ thành mảnh theo viền trên." }],
    scene: drawScene((v) => tray(knifeParts(v || "excl"))) },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề", q: "Khoét lỗ tròn trên hình vuông, dùng phép nào?", options: ["Union", "Difference", "Intersection"], answer: 1,
    after: "Difference: vuông ở dưới trừ tròn ở trên.",
    scene: drawScene((s) => (s ? after("diff") : before()), { run: (draw, later, done) => { draw(1); later(900, done); } }) },
];
export const ENTRIES = [
  { id: "star", label: "Ngôi sao", key: "corners rounded" }, { id: "union", label: "Union", key: "hợp" }, { id: "inter", label: "Giao", key: "intersection" },
  { id: "diff", label: "Trừ", key: "difference" }, { id: "cut", label: "Cut Path" }, { id: "split", label: "Chia, loại", key: "exclusion division" },
  { id: "quiz1", label: "Đề" },
];
