/* Cảnh 3: bố cục (kéo, co khối rồi để khách liếc 2 giây). Cảnh 4: chọn đồ nghề trên tường cho từng đơn. */
import { el } from "../core/ui.js";
import { createBoard } from "../core/draw-board.js";
import { obj, pickAt, order } from "../core/draw-model.js";
import { guest, art } from "../core/draw-ui.js";
import { posterStart, posterDoc, product } from "./docs.js";

/* khách thấy gì trước: khối to, ở cao, không bị che */
export function glance(layers) {
  const doc = posterDoc(layers);
  return layers.map((o) => {
    let seen = 0, all = 0;
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
      const x = o.x + ((i - 3) / 7) * o.w, y = o.y + ((j - 3) / 7) * o.h;
      if (x < 0 || y < 0 || x > doc.w || y > doc.h) { all++; continue; }
      const top = pickAt(doc, x, y);
      if (top) { all++; if (top.id === o.id) seen++; }
    }
    const part = all ? seen / all : 0;
    return { id: o.id, name: o.name, part, score: o.w * o.h * part * part * (1.5 - o.y / doc.h) };
  }).sort((a, b) => b.score - a.score);
}
export function verdict(layers) {
  const r = glance(layers), at = (id) => r.find((x) => x.id === id);
  const top = r.slice(0, 2).map((x) => x.id);
  if ((at("deco")?.score || 0) > Math.min(at("title").score, at("pic").score)) return { ok: false, top, text: "“Cô chỉ thấy chữ WOW. Quán gì vậy?”" };
  if (at("title").part < 0.9) return { ok: false, top, text: "“Tên quán bị che mất rồi.”" };
  if (!top.includes("title")) return { ok: false, top, text: "“Tên quán bé quá, cô không kịp đọc.”" };
  if (!top.includes("pic")) return { ok: false, top, text: "“Chẳng thấy hình gì bắt mắt.”" };
  return { ok: true, top, text: "“Thấy mèo, thấy Trà Mèo Mây. Được!”" };
}

export const layoutAct = {
  title: "Xếp bố cục áp phích",
  reset(S) { S.layers = null; },
  render(api) {
    const S = api.S;
    S.layers ||= posterStart();
    const host = el("div", {}), peek = guest("think", "“Cô chỉ liếc 2 giây thôi nha.”");
    api.world.append(peek, host);
    const board = createBoard(host, { doc: posterDoc(S.layers), label: "Áp phích: chạm một khối, kéo để dời, dùng tay nắm để co", handles: ["scale"],
      onSelect: () => tools(), onChange: () => { clearMarks(); api.save(); } });
    const say = (mood, text) => {
      const next = guest(mood, text);
      peek.replaceChildren(...next.children);
    };
    function clearMarks() {
      if (!board.doc.layers.some((o) => o.id.startsWith("mk"))) return;
      board.doc.layers = board.doc.layers.filter((o) => !o.id.startsWith("mk"));
      board.render();
    }
    function show() {
      clearMarks();
      board.pick(null, true);
      const v = verdict(S.layers), marks = [];
      v.top.forEach((id, i) => {
        const o = S.layers.find((x) => x.id === id), x = Math.max(8, Math.min(92, o.x - o.w / 2 + 4)), y = Math.max(8, Math.min(117, o.y - o.h / 2));
        marks.push(obj("ellipse", { id: "mk" + i, x, y, w: 13, h: 13, fill: "#14243f", stroke: "#fff", sw: 1.6, lock: true }),
          obj("text", { id: "mkt" + i, x, y, w: 9, h: 11, text: String(i + 1), size: 9, fill: "#ffffff", lock: true }));
      });
      board.doc.layers = [...S.layers, ...marks];
      board.render();
      say(v.ok ? "happy" : "sad", v.text);
      api.say(v.ok ? "Bố cục tốt: mắt đi đúng hình, đúng chữ." : "Số 1, 2 là thứ khách thấy trước.");
      v.ok ? (api.good(), api.finish()) : api.bad();
    }
    function resize(k) {
      const o = S.layers.find((x) => x.id === board.sel);
      if (!o) return;
      clearMarks();
      o.w = Math.max(10, Math.min(90, o.w * k));
      o.h = Math.max(4, Math.min(90, o.h * k));
      board.render();
      api.save();
    }
    function front() {
      clearMarks();
      order({ layers: S.layers }, board.sel, "top");
      board.doc.layers = S.layers;
      board.render();
      api.save();
    }
    function tools() {
      const has = !!board.sel;
      api.bar(null, [{ k: "small", label: "Nhỏ lại", off: !has, fn: () => resize(0.82) }, { k: "big", label: "To hơn", off: !has, fn: () => resize(1.22) },
        { k: "front", label: "Lên trên", off: !has, fn: front }, { k: "redo", label: "Xếp lại", tone: "back", fn: api.rewind },
        { k: "look", label: "Khách liếc 2 giây", tone: "main", wide: true, fn: show }]);
    }
    api.say("Kéo từng khối, chỉnh to nhỏ. Rồi cho khách liếc.");
    tools();
  },
};

export const TOOLS = [{ id: "ai", name: "Illustrator", job: "vẽ vectơ" }, { id: "ps", name: "Photoshop", job: "sửa ảnh" },
  { id: "id", name: "InDesign", job: "dàn trang" }, { id: "cad", name: "AutoCAD", job: "bản vẽ kĩ thuật" }];
export const JOBS = [
  { id: "logo", tool: "ai", ask: "Logo in từ cốc tới biển", good: "Vectơ: phóng cỡ nào cũng nét.",
    bad: { ps: "Ảnh bitmap: phóng to là vỡ ô vuông.", id: "InDesign hợp dàn trang hơn là vẽ logo.", cad: "AutoCAD hợp bản vẽ kĩ thuật, không hợp làm logo." } },
  { id: "photo", tool: "ps", ask: "Ảnh chụp bánh bị tối", good: "Ảnh bitmap: chỉnh sáng từng điểm ảnh.",
    bad: { ai: "Vẽ lại bằng mảng màu: hết là ảnh bánh.", id: "Ảnh vào trang rồi vẫn tối thui.", cad: "Chỉ còn mấy đường viền." } },
  { id: "menu", tool: "id", ask: "Cuốn thực đơn 6 trang", good: "InDesign xếp nhiều trang ngay hàng.",
    bad: { ai: "Từng trang một nơi, lệch lung tung.", ps: "Sáu ảnh rời, lề mỗi tờ một kiểu.", cad: "Chỉ ra khung kẻ, không có món nào." } },
  { id: "plan", tool: "cad", ask: "Mặt bằng kê quầy mới", good: "AutoCAD: tường thẳng, có đường đo.",
    bad: { ai: "Tường xiêu, thợ không dám kê quầy.", ps: "Photoshop hợp sửa ảnh, khó vẽ cho đúng số đo.", id: "InDesign để dàn trang, không hợp vẽ mặt bằng." } },
];

export const toolAct = {
  title: "Chọn đồ nghề cho đơn",
  reset(S) { S.job = 0; S.tool = null; },
  render(api) {
    const S = api.S, job = JOBS[Math.min(S.job, JOBS.length - 1)], done = S.job >= JOBS.length;
    if (done) {
      api.world.append(guest("happy", "“Bản vẽ này y như kiến trúc sư làm!”"), art(product(JOBS[3], "cad"), "Mặt bằng quầy đã vẽ đúng"));
      api.say("Mỗi đơn một đồ nghề. Giỏi là dùng phối hợp.");
      api.bar("Kiến trúc sư cũng vẽ bản thiết kế cho công trình.", [{ k: "back", label: "Làm lại 4 đơn", tone: "back", fn: api.rewind }]);
      return api.finish();
    }
    const ok = S.tool === job.tool;
    api.world.append(el("p", { class: "tag", text: `Đơn ${S.job + 1}/4: ${job.ask}` }),
      S.tool ? art(product(job, S.tool), ok ? "Sản phẩm đạt: " + job.good : "Sản phẩm lỗi: " + job.bad[S.tool], ok ? "good" : "bad")
        : guest("wow", "“" + job.ask + ", làm giúp cô!”", true));
    api.say(!S.tool ? "Lấy đồ nghề nào trên tường?" : ok ? "✓ " + job.good : "✕ " + job.bad[S.tool]);
    const list = TOOLS.map((t) => ({ k: "t-" + t.id, label: `${t.name}\n${t.job}`, tone: "two", aria: `${t.name}, ${t.job}`, on: S.tool === t.id,
      fn: () => { S.tool = t.id; t.id === job.tool ? api.good() : api.bad(); api.render(); } }));
    if (ok) list.length = 0;
    if (ok) list.push({ k: "nextjob", label: S.job === 3 ? "Xong cả 4 đơn" : "Đơn tiếp theo", tone: "main", wide: true, fn: () => { S.job++; S.tool = null; api.render(); } });
    api.bar(null, list);
  },
};
