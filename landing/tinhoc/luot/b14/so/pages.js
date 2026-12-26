/* Trang sổ bài 14: tờ vẽ dựng trên giá. Điểm neo vẽ như Inkscape: vuông = trơn, thoi = góc. */
import { drawScene } from "../../core/draw-so.js";
import { obj } from "../../core/draw-model.js";
import { pathObj, anchor, split } from "../../core/draw-bezier.js";
import { paper, PATHS, onPath, loose, guide, stick, num, archStart, addStart } from "../docs.js";
import { boxLayers, boxStart } from "../acts2.js";

const dot = (n, i, id = "a") => obj("rect", { id: id + i, x: n.x, y: n.y, w: n.kind === "corner" ? 5.4 : 6, h: n.kind === "corner" ? 5.4 : 6,
  rot: n.kind === "corner" ? 45 : 0, fill: "#0b4fb3", stroke: "#ffffff", sw: 1.2 });
const knob = (id, x, y) => obj("ellipse", { id, x, y, w: 5.6, h: 5.6, fill: "#ffffff", stroke: "#d6336c", sw: 1.6 });
const line = (nodes, extra = []) => [pathObj(nodes, { id: "c", stroke: "#1c5fc4", sw: 2.6 }), ...extra, ...nodes.map((n, i) => dot(n, i))];
const nodesDoc = (step) => {
  const n = addStart();
  if (step > 1) split(n, 0, 0.5);
  return paper(line(n));
};
const kinds = (kind) => {
  const n = archStart();
  if (kind === "corner") Object.assign(n[1], { kind: "corner", ix: 36, iy: 58, ox: 64, oy: 58 });
  const m = n[1];
  return paper(line(n, [stick("si", m.x, m.y, m.ix, m.iy), stick("so", m.x, m.y, m.ox, m.oy), knob("hi", m.ix, m.iy), knob("ho", m.ox, m.oy)]));
};
const four = (step) => {
  const [a, b] = [anchor(18, 74, 18, 74, 24, 24), anchor(82, 74, 76, 24, 82, 74)], out = [pathObj([a, b], { id: "c", stroke: "#1c5fc4", sw: 2.6 }), dot(a, 0), dot(b, 1)];
  if (step > 1) out.push(stick("s1", a.x, a.y, a.ox, a.oy), stick("s2", b.x, b.y, b.ix, b.iy), knob("h1", a.ox, a.oy), knob("h2", b.ix, b.iy));
  return paper(out.concat(num(1, a.x, a.y + 10), num(4, b.x, b.y + 10), step > 1 ? [...num(2, a.ox, a.oy - 10), ...num(3, b.ix, b.iy - 10)] : []));
};
const words = (v) => {
  const n = PATHS.arc.make();
  return paper([guide(n), ...(v === "off" ? [loose("CHÚC MỪNG")] : onPath(n, { text: "CHÚC MỪNG", off: v === "move" ? 1 : 0.5 }))]);
};
const CUP = [[24, 26], [74, 26], [64, 78], [34, 78]];
const hand = (p) => p.map(([x, y], i) => obj("rect", { id: "k" + i, x, y, w: 5, h: 5, rot: 45, fill: "#0b4fb3", stroke: "#ffffff", sw: 1.1 }));

export const PAGES = [
  { id: "node", kind: "steps", name: "Điểm neo", sub: "Đường dựng từ điểm neo.", scene: drawScene((n) => nodesDoc(n)),
    steps: [{ line: "Ba điểm neo dựng nên đường.", state: 1 }, { line: "Thêm một điểm: hình chưa đổi.", state: 2 }] },
  { id: "kind", kind: "compare", name: "Trơn, góc", line: "Hai tay cầm thẳng hàng hay rời.", sub: "Inkscape: vuông là trơn, thoi là góc.", keepName: true,
    items: [{ id: "smooth", name: "Điểm trơn", short: "Trơn", line: "Trơn: tay cầm thẳng hàng, đường liền." },
      { id: "corner", name: "Điểm góc", short: "Góc", line: "Góc: tay cầm rời nhau, đường gấp." }],
    scene: drawScene((v) => kinds(v || "smooth")) },
  { id: "bezier", kind: "steps", name: "Bézier", sub: "Một đoạn, 4 điểm.", scene: drawScene((n) => four(n)),
    steps: [{ line: "Hai điểm mút: 1 và 4.", state: 1 }, { line: "Thêm hai điểm điều khiển: 2 và 3.", state: 2 }] },
  { id: "topath", kind: "compare", name: "Object to Path", line: "Đổi hình khối thành đường.", sub: "Chọn trước hay sau.", keepName: true,
    items: [{ id: "box", name: "Trước", line: "Hình khối: kéo góc thì cả hình co." }, { id: "path", name: "Sau", line: "Đường: kéo từng điểm neo riêng." }],
    scene: drawScene((v) => (v === "path" ? paper([...boxLayers(CUP, true), ...hand(CUP)]) : paper(boxLayers(boxStart(), false)))) },
  { id: "onpath", kind: "compare", name: "Put on Path", line: "Chữ chạy theo đường.", sub: "Chọn một cái.", keepName: true,
    items: [{ id: "on", name: "Đặt lên", line: "Put on Path: chữ uốn theo đường." }, { id: "move", name: "Dịch chữ", short: "Dịch", line: "Dịch chữ dọc theo đường." },
      { id: "off", name: "Gỡ ra", line: "Remove from Path: chữ thẳng lại." }],
    scene: drawScene((v) => words(v || "on")),
    why: { text: "Chữ trên đường vẫn là chữ: đổi được nội dung, cỡ và màu.", view: { yaw: 0.35, pitch: 0.2 } } },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề", q: "Trong Inkscape, điểm góc vẽ hình gì?", options: ["Tròn", "Vuông", "Thoi"], answer: 2,
    after: "Hình thoi là điểm góc.",
    scene: drawScene((s) => kinds(s ? "corner" : "smooth"), { run: (draw, later, done) => { draw(1); later(900, done); } }) },
];
export const ENTRIES = [
  { id: "node", label: "Điểm neo" }, { id: "kind", label: "Trơn, góc", key: "smooth corner" }, { id: "bezier", label: "Bézier", key: "tay cầm" },
  { id: "topath", label: "Thành đường", key: "object to path" }, { id: "onpath", label: "Chữ cong", key: "put on path remove" }, { id: "quiz1", label: "Đề" },
];
