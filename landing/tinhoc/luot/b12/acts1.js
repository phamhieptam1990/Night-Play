/* Cảnh 1: kính lúp trên hai con mèo giống nhau (bitmap và vectơ). Cảnh 2: vẽ một nét rồi xem máy nhớ gì. */
import { el, announce } from "../core/ui.js";
import { createBoard } from "../core/draw-board.js";
import { makeDoc, obj } from "../core/draw-model.js";
import { pixelObjs } from "../core/draw-render.js";
import { sfx } from "../core/sound.js";
import { twins, lensPaint, INK } from "./docs.js";

export const lensAct = {
  title: "Kính lúp hai con mèo",
  reset(S) { S.zoom = 2; S.saw = []; },
  render(api) {
    const S = api.S, host = el("div", {});
    api.world.append(host);
    const board = createBoard(host, { doc: twins(), label: "Hai con mèo A và B. Kéo kính lúp bằng ngón tay hoặc phím mũi tên", select: false });
    const lens = el("button", { type: "button", class: "lens", "data-k": "lens", "aria-label": "Kính lúp. Dùng phím mũi tên để dời" }, [el("canvas", {})]);
    host.append(lens);
    const canvas = lens.firstChild;
    let at = S.at || [50, 34], grab = null;
    function draw() {
      const r = board.svg.getBoundingClientRect();
      if (!r.width) return;
      const d = Math.round(Math.max(96, Math.min(r.width * 0.56, r.height * 0.42))), dpr = Math.min(2, devicePixelRatio || 1);
      const [x, y] = board.screen(at[0], at[1]);
      Object.assign(lens.style, { width: d + "px", height: d + "px", left: x - d / 2 + "px", top: y - d / 2 + "px" });
      canvas.width = canvas.height = Math.round(d * dpr);
      lensPaint(canvas.getContext("2d"), canvas.width, at[0], at[1], S.zoom, (r.width / board.doc.w) * dpr);
    }
    function moveTo(x, y) {
      at = S.at = [Math.max(14, Math.min(86, x)), Math.max(10, Math.min(120, y))];
      draw();
      judge();
    }
    function judge() {
      const which = at[1] < 66 ? "a" : "b";
      if (S.zoom === 8 && Math.abs(at[0] - 50) < 24 && !S.saw.includes(which)) {
        S.saw.push(which);
        api.save();
      }
      if (S.zoom < 8) api.say(S.saw.length === 2 ? "Phóng to logo 8 lần: chỉ A toang!" : "Phóng to logo 8 lần. Toang chưa?");
      else if (S.saw.length === 2) {
        api.say("A là bitmap: vỡ ô. B là vectơ: vẫn nét.");
        api.finish();
      } else api.say(which === "a" ? "A toang: ra ô vuông! Kéo sang B." : "B vẫn nét. Kéo sang A xem.");
    }
    /* kéo được từ kính hoặc chạm chỗ nào trên tờ; bằng ngón tay thì kính nhấc lên trên ngón cho khỏi che */
    const follow = (e) => {
      if (grab === null) return;
      const p = board.at(e.clientX, e.clientY);
      moveTo(p[0], p[1] - grab);
    };
    for (const node of [lens, board.svg]) {
      node.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        node.setPointerCapture(e.pointerId);
        const r = board.svg.getBoundingClientRect();
        grab = e.pointerType === "touch" ? (lens.offsetHeight * 0.42 * board.doc.h) / r.height : 0;
        follow(e);
      });
      node.addEventListener("pointermove", follow);
      node.addEventListener("pointerup", () => { grab = null; sfx.tick(); });
      node.addEventListener("pointercancel", () => (grab = null));
    }
    lens.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
      if (!d) return;
      e.preventDefault(); e.stopPropagation();
      moveTo(at[0] + d[0], at[1] + d[1]);
    });
    new ResizeObserver(() => requestAnimationFrame(draw)).observe(host);
    api.bar(null, [2, 4, 8].map((z) => ({ k: "z" + z, label: `Phóng ${z} lần`, on: S.zoom === z, fn: () => { S.zoom = z; api.render(); } }))
      .concat([{ k: "goa", label: "Soi mèo A", fn: () => moveTo(41, 29) }, { k: "gob", label: "Soi mèo B", fn: () => moveTo(41, 93) }]));
    requestAnimationFrame(() => { draw(); judge(); });
  },
};

const SAMPLE = [[18, 66], [30, 38], [48, 30], [62, 48], [72, 64], [84, 34]];
/* dãy điểm trên tờ -> một đối tượng đường (poly hở) */
export function stroke(pts) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  const w = Math.max(1, Math.max(...xs) - x0), h = Math.max(1, Math.max(...ys) - y0), x = x0 + w / 2, y = y0 + h / 2;
  return obj("poly", { x, y, w, h, open: true, pts: pts.map((p) => [(p[0] - x) / w, (p[1] - y) / h]), fill: "none", stroke: "#0b5fd0", sw: 5 });
}
const N = 20;
function bitmapDoc(pts) {
  const src = makeDoc(100, 100, [stroke(pts)], "none"), px = pixelObjs(src, N, { w: 100, gap: 0.1 });
  const grid = [];
  for (let i = 1; i < N; i++) {
    grid.push(obj("rect", { x: i * 5, y: 50, w: 0.25, h: 100, fill: "#b9c6e4" }), obj("rect", { x: 50, y: i * 5, w: 100, h: 0.25, fill: "#b9c6e4" }));
  }
  return { doc: makeDoc(100, 100, [...grid, ...px], "#ffffff"), count: px.length };
}
function vectorDoc(pts) {
  const dots = pts.map((p, i) => obj("rect", { x: p[0], y: p[1], w: 4.6, h: 4.6, fill: i ? "#ffffff" : "#ffcf3d", stroke: INK, sw: 1 }));
  return makeDoc(100, 100, [stroke(pts), ...dots], "#ffffff");
}
/* phóng 4 lần quanh điểm thứ hai của nét */
const zoomed = (doc, p) => makeDoc(100, 100, [obj("group", { x: 50 - (p[0] - 50) * 4, y: 50 - (p[1] - 50) * 4, w: 400, h: 400, base: [100, 100],
  items: doc.layers.map((o) => ({ ...o, x: o.x - 50, y: o.y - 50 })) })], "#ffffff");

export const memoryAct = {
  title: "Máy nhớ gì",
  reset(S) { S.pts = null; S.mem = ""; S.big = false; S.seen = []; },
  render(api) {
    const S = api.S, host = el("div", {});
    api.world.append(host);
    if (!S.pts) {
      const board = createBoard(host, { doc: makeDoc(100, 100, [], "#ffffff"), label: "Tờ trắng: vuốt ngón tay để vẽ một nét", select: false });
      let pts = null;
      board.svg.addEventListener("pointerdown", (e) => { e.preventDefault(); board.svg.setPointerCapture(e.pointerId); pts = [board.at(e.clientX, e.clientY)]; });
      board.svg.addEventListener("pointermove", (e) => {
        if (!pts) return;
        const p = board.at(e.clientX, e.clientY).map((v) => Math.max(3, Math.min(97, v))), last = pts[pts.length - 1];
        if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 9) return;
        pts.push(p);
        board.doc.layers = [stroke(pts)];
        board.render();
      });
      const end = () => {
        if (!pts) return;
        if (pts.length > 2) { S.pts = pts.slice(0, 14).map((p) => p.map(Math.round)); sfx.tick(); api.render(); }
        else { board.doc.layers = []; board.render(); api.say("Vuốt dài thêm một chút nha."); }
        pts = null;
      };
      board.svg.addEventListener("pointerup", end);
      board.svg.addEventListener("pointercancel", end);
      api.say("Vuốt ngón tay trên giấy, vẽ một nét.");
      api.bar("Chưa biết vẽ gì? Lấy nét mẫu cũng được.", [{ k: "sample", label: "Vẽ nét mẫu", tone: "main", fn: () => { S.pts = SAMPLE; api.render(); } }]);
      return;
    }
    const bmp = bitmapDoc(S.pts);
    const doc = S.mem === "bit" ? bmp.doc : S.mem === "vec" ? vectorDoc(S.pts) : makeDoc(100, 100, [stroke(S.pts)], "#ffffff");
    createBoard(host, { doc: S.big ? zoomed(doc, S.pts[1]) : doc, select: false,
      label: S.mem === "bit" ? "Lưới ô vuông màu" : S.mem === "vec" ? "Nét vẽ với các điểm mốc" : "Nét em vừa vẽ" });
    let note = "Cùng một nét, hai cách nhớ.";
    if (S.mem === "bit") {
      api.say("Bitmap nhớ màu của từng ô trong lưới.");
      note = `Lưới ${N} x ${N} ô, ${bmp.count} ô có màu lam.`;
    } else if (S.mem === "vec") {
      api.say("Vectơ nhớ công thức: đường đi, nét, màu.");
      note = `Đi qua ${S.pts.length} điểm, bắt đầu (${S.pts[0].join("; ")}), nét dày 5, màu lam.`;
    } else api.say("Máy nhớ nét này bằng cách nào?");
    if (S.big && S.mem) api.say(S.mem === "bit" ? "Phóng to: ô to ra, mép răng cưa." : "Phóng to: tính lại từ công thức, vẫn mịn.");
    const look = (m) => () => { S.mem = m; if (!S.seen.includes(m)) S.seen.push(m); api.render(); };
    api.bar(note, [{ k: "bit", label: "Bitmap nhớ", on: S.mem === "bit", fn: look("bit") }, { k: "vec", label: "Vectơ nhớ", on: S.mem === "vec", fn: look("vec") },
      { k: "zoom", label: "Phóng 4 lần", on: S.big, fn: () => { S.big = !S.big; if (S.big && S.mem) S.zoomed = true; api.render(); } },
      { k: "again", label: "Vẽ lại", tone: "back", fn: api.rewind }]);
    if (S.seen.length === 2 && S.zoomed) api.finish();
  },
};
