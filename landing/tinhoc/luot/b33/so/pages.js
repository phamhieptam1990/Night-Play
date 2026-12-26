/* Trang sổ bài 33: tờ vẽ dựng trên giá, đúng ý bài gốc. */
import { drawScene } from "../../core/draw-so.js";
import { makeDoc, obj } from "../../core/draw-model.js";
import { draft, posterStart, posterDoc, ORDERS, product, sketch, mapDoc, PLACES } from "../docs.js";
import { JOBS, TOOLS } from "../acts2.js";

const full = { asked: ["sell", "who", "where"] };
const GOOD = () => {
  const l = posterStart().filter((o) => o.id !== "deco");
  Object.assign(l[0], { x: 50, y: 64, w: 62, h: 62 });
  Object.assign(l[1], { x: 50, y: 20, w: 90, h: 20 });
  return posterDoc(l);
};
/* bốn sản phẩm trong một tờ */
const grid = (docs) => makeDoc(100, 76, docs.flatMap((d, i) => [obj("group", { x: 27 + (i % 2) * 46, y: 20 + Math.floor(i / 2) * 36,
  w: 44, h: 35, base: [d.w, d.h], items: d.layers.map((o) => ({ ...o, x: o.x - d.w / 2, y: o.y - d.h / 2 })) })]), "#eef4ff");

export const PAGES = [
  { id: "design", kind: "steps", name: "Thiết kế đồ hoạ", sub: "Cùng một đơn, ba lần hỏi.", scene: drawScene((n) => draft({ asked: full.asked.slice(0, n) })),
    steps: [{ line: "Chọn, tạo, sắp xếp hình, chữ, màu.", state: 0 }, { line: "Bán gì? Có nội dung.", state: 1 },
      { line: "Cho ai? Chọn màu, giọng.", state: 2 }, { line: "Treo đâu? Chọn cỡ. Thông điệp tới nơi.", state: 3 }] },
  { id: "goods", kind: "compare", name: "Sản phẩm", line: "Sản phẩm đồ hoạ để nhìn.", sub: "Chọn một món.", keepName: true,
    items: ORDERS.filter((o) => o.yes).map((o) => ({ id: o.id, name: o.name, short: { logo: "Logo", poster: "Áp phích", flyer: "Tờ rơi", cover: "Bìa", web: "Web" }[o.id],
      line: { logo: "Logo: dấu nhận ra quán.", poster: "Áp phích: báo tin lớn.", flyer: "Tờ rơi: phát tận tay.", cover: "Bìa sách: mời mở ra đọc.", web: "Trang web cũng cần thiết kế." }[o.id] })),
    scene: drawScene((id) => (ORDERS.find((o) => o.id === id) || ORDERS[0]).art()) },
  { id: "layout", kind: "compare", name: "Bố cục", line: "Mắt nhìn khối to, ở trên trước.", sub: "So hai cách xếp.", keepName: true,
    items: [{ id: "bad", name: "Rối", line: "Trang trí to che hết: khách không đọc được." }, { id: "good", name: "Rõ", line: "Tiêu đề rõ, hình lớn, chữ ngắn." }],
    scene: drawScene((id) => (id === "good" ? GOOD() : posterDoc(posterStart()))) },
  { id: "soft", kind: "compare", name: "Phần mềm", line: "Mỗi phần mềm một thế mạnh.", sub: "Chọn một phần mềm.", keepName: true,
    items: TOOLS.map((t) => ({ id: t.id, name: t.name, short: { ai: "Ai", ps: "Ps", id: "Id", cad: "CAD" }[t.id], line: `${t.name}: ${t.job}.` })),
    scene: drawScene((id) => {
      const tool = id || "ai", job = JOBS.find((j) => j.tool === tool);
      return product(job, tool);
    }),
    why: { text: "Logo hợp vectơ (nét khi phóng), ảnh chụp là bitmap (lưới điểm ảnh).", view: { yaw: 0.35, pitch: 0.2 } } },
  { id: "traits", kind: "steps", name: "Tố chất", sub: "Ba bản phác cho một khách.", scene: drawScene((n) => sketch(n)),
    steps: [{ line: "Sáng tạo: nghĩ ra nhiều cách.", state: 0 }, { line: "Cảm nhận cái đẹp: biết bản nào hợp.", state: 1 },
      { line: "Kiên nhẫn: nghe khách, sửa tiếp.", state: 2 }] },
  { id: "jobs", kind: "compare", name: "Học, tìm việc", line: "Có nhiều lối vào nghề.", sub: "Thông tin đổi theo năm.", keepName: true,
    items: PLACES.map((p) => ({ id: p.id, name: p.name, short: p.short, line: p.text })),
    scene: drawScene((id) => mapDoc(id ? [id] : [], id)) },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề", q: "Dàn trang sách, tạp chí thì dùng?", options: ["InDesign", "AutoCAD", "Bảng tính"], answer: 0,
    after: "InDesign để dàn trang; AutoCAD cho bản vẽ kĩ thuật.",
    scene: drawScene((s) => product(JOBS[2], s ? "id" : "ps"), { run: (draw, later, done) => { draw(1); later(900, done); } }) },
  { id: "quiz2", kind: "quiz", name: "Gặp trong đề", q: "Thiết kế đồ hoạ làm gì?", options: ["Chỉ vẽ tay", "Sắp xếp để truyền tin", "Chỉ chọn màu"], answer: 1,
    after: "Tạo, chọn, sắp xếp các thành phần để truyền thông điệp.",
    scene: drawScene((s) => draft({ asked: s ? full.asked : [] }), { run: (draw, later, done) => { draw(1); later(900, done); } }) },
];
export const ENTRIES = [
  { id: "design", label: "Thiết kế" }, { id: "goods", label: "Sản phẩm" }, { id: "layout", label: "Bố cục" }, { id: "soft", label: "Phần mềm" },
  { id: "traits", label: "Tố chất" }, { id: "jobs", label: "Học, việc", key: "tuyển sinh việc làm trường" }, { id: "quiz1", label: "Đề 1" }, { id: "quiz2", label: "Đề 2" },
];
