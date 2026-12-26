/* Cảnh 5: tô (Fill) và viền (Stroke, giữ Shift). Cảnh 6: tự ghép huy hiệu quán từ tròn, chữ nhật, sao; công cụ Nút; Ctrl. */
import { el, announce } from "../core/ui.js";
import { createBoard } from "../core/draw-board.js";
import { makeDoc, obj, find, add, remove, order, COLORS, colorName } from "../core/draw-model.js";
import { toDocPoint, toLocal, starPoints, bounds } from "../core/draw-geo.js";
import { downloadSVG } from "../core/draw-render.js";
import { art, guest } from "../core/draw-ui.js";
import { sfx } from "../core/sound.js";
import { badge, badgeStart } from "./docs.js";
import { sharePhoto, shareClip, savePNG } from "./share.js";

const WANT = { fill: "#ffcf3d", stroke: "#ff6b6b" };
const PAL = COLORS.filter((c) => c.n !== "đen");

export const fillAct = {
  title: "Tô ruột và viền",
  reset(S) { S.fill = "#ffffff"; S.line = "none"; S.shift = false; },
  render(api) {
    const S = api.S, ok = S.fill === WANT.fill && S.line === WANT.stroke;
    api.world.append(guest(ok ? "happy" : "think", ok ? "“Ruột vàng, viền đỏ. Chuẩn!”" : "“Cô muốn ruột vàng, viền đỏ.”"),
      art(badge(S.fill, S.line), `Huy hiệu: tô ${colorName(S.fill)}, viền ${colorName(S.line)}`),
      el("p", { class: "tag", text: `Tô: ${colorName(S.fill)} · Viền: ${colorName(S.line)}` }));
    const paint = (c, asLine) => { if (asLine) S.line = c; else S.fill = c; api.render(); };
    api.say(ok ? "Fill là màu ruột, Stroke là màu đường viền." : S.shift ? "Đang giữ Shift: chạm màu là đổi viền." : "Chạm màu để tô. Giữ lâu: đổi viền.");
    api.bar(null, PAL.map((c) => {
      return { k: "c-" + c.n, label: c.n, dot: c.c, fn: () => paint(c.c, S.shift) };
    }).concat([{ k: "shift", label: "⇧ Shift", on: S.shift, fn: () => { S.shift = !S.shift; api.render(); } },
      { k: "nostroke", label: "Bỏ viền", fn: () => paint("none", true) }]));
    /* giữ lâu một màu = tô viền */
    PAL.forEach((c) => {
      const b = document.querySelector(`#bar [data-k="c-${c.n}"]`);
      let t = 0, long = false;
      b.addEventListener("pointerdown", () => { long = false; t = setTimeout(() => { long = true; sfx.clack(1); paint(c.c, true); }, 520); });
      const stop = () => clearTimeout(t);
      b.addEventListener("pointerup", stop);
      b.addEventListener("pointerleave", stop);
      b.addEventListener("pointercancel", stop);
      b.addEventListener("click", (e) => { if (long) e.stopImmediatePropagation(); }, true);
      b.addEventListener("contextmenu", (e) => e.preventDefault());
    });
    if (ok) api.finish();
  },
};

export const SHAPE = [{ id: "ellipse", name: "Tròn" }, { id: "rect", name: "Chữ nhật" }, { id: "star", name: "Sao" }];
const ICONS = {
  pick: '<path d="M6 4l12 8-6 1.5L9 20z"/>', ellipse: '<circle cx="12" cy="12" r="8"/>', rect: '<rect x="4" y="6" width="16" height="12" rx="1"/>',
  star: '<path d="M12 3l2.6 5.8 6.4.7-4.8 4.3 1.4 6.3-5.6-3.3-5.6 3.3 1.4-6.3L3 9.500l6.400-.700z"/>', node: '<path d="M5 18C8 6 16 6 19 18"/><path d="M3 16h4v4H3zM17 16h4v4h-4z"/>',
};

/* đổi một hình thành hình có điểm kéo được (công cụ Nút) */
export function toNodes(o) {
  if (o.type === "rect") Object.assign(o, { type: "poly", pts: [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] });
  if (o.type === "star") {
    Object.assign(o, { type: "poly", pts: starPoints(o.n || 5, o.ratio ?? 0.45, 1, 1) });
  }
  if (o.type === "ellipse") {
    const k = 0.276, n = (x, y, ix, iy, ox, oy) => ({ x, y, ix, iy, ox, oy, kind: "smooth" });
    Object.assign(o, { type: "path", nodes: [n(0, -0.5, -k, -0.5, k, -0.5), n(0.5, 0, 0.5, -k, 0.5, k), n(0, 0.5, k, 0.5, -k, 0.5), n(-0.5, 0, -0.5, k, -0.5, -k)] });
  }
  return o;
}
/* phóng tờ vào hình đang sửa để các điểm neo cách nhau đủ cho ngón tay */
function editNodes(board, o) {
  toNodes(o);
  const [x0, y0, x1, y1] = bounds(o), s = Math.max(x1 - x0, y1 - y0) * 1.25;
  board.setView([(x0 + x1 - s) / 2, (y0 + y1 - s) / 2, s, s]);
  board.setOverlay(nodeGrips(o.id));
}
/* tay nắm ở từng điểm neo của hình đang chọn */
function nodeGrips(id) {
  return (board) => {
    const o = find(board.doc, id);
    if (!o || (!o.pts && !o.nodes)) return [];
    const list = o.pts || o.nodes.map((p) => [p.x, p.y]);
    return list.map((p, i) => {
      const [x, y] = toDocPoint(o, p[0] * o.w, p[1] * o.h);
      return { key: "n" + i, label: "Điểm neo " + (i + 1), x, y, shape: o.nodes ? "sq" : "diamond",
        drag(nx, ny) {
          const [lx, ly] = toLocal(o, nx, ny), ux = lx / o.w, uy = ly / o.h;
          if (o.pts) o.pts[i] = [ux, uy];
          else {
            const q = o.nodes[i], dx = ux - q.x, dy = uy - q.y;
            for (const [a, b] of [["x", "y"], ["ix", "iy"], ["ox", "oy"]]) { q[a] += dx; q[b] += dy; }
          }
        },
        end() { board.onNode?.(); } };
    });
  };
}

export const badgeAct = (hooks) => ({
  title: "Ghép huy hiệu quán",
  reset(S) { S.badge = null; S.tool = "pick"; S.ctrl = false; S.sel = ""; S.done = false; },
  render(api) {
    const S = api.S;
    S.badge ||= badgeStart();
    const doc = makeDoc(100, 100, S.badge, "#eef4ff");
    const kinds = () => new Set(S.badge.filter((o) => o.id !== "base").map((o) => o.kind));
    if (S.done) {
      api.world.append(art(doc, "Huy hiệu quán của em"));
      api.say("SVG là tệp vectơ: phóng không vỡ, mở lại vẫn sửa.");
      api.bar("Gửi bạn huy hiệu của em.", [{ k: "svg", label: "Lưu SVG", tone: "main", fn: () => downloadSVG(doc, "huy-hieu-meo-may") },
        { k: "png", label: "Lưu PNG", fn: () => savePNG(doc) }, { k: "photo", label: "Ảnh khoe", fn: () => sharePhoto(doc) },
        { k: "clip", label: "Clip phóng to", fn: () => shareClip(doc) }, { k: "so", label: "Sổ tay", fn: hooks.openBook },
        { k: "back", label: "Sửa tiếp", tone: "back", fn: () => { S.done = false; api.render(); } }]);
      return api.finish();
    }
    const host = el("div", {});
    api.world.append(host);
    const shape = SHAPE.find((s) => s.id === S.tool), picking = S.tool === "pick";
    const board = createBoard(host, { doc, label: "Huy hiệu: chọn công cụ rồi chạm hoặc kéo trên giấy", select: !shape, move: picking,
      handles: picking ? ["scale", "rotate"] : [], square: () => S.ctrl,
      onSelect: (o) => { S.sel = o?.id || ""; if (S.tool === "node" && o) { editNodes(board, o); api.save(); } else if (S.tool === "node") { board.setView(null); board.setOverlay(null); } tools(); },
      onChange: () => api.save() });
    board.onNode = () => { api.say("Công cụ Nút (N): kéo điểm, hình đổi dáng."); S.noded = true; api.save(); };
    function put(type, a, b) {
      let w = b ? Math.abs(b[0] - a[0]) : 30, h = b ? Math.abs(b[1] - a[1]) : type === "rect" ? 18 : 30;
      if (S.ctrl) w = h = Math.max(w, h);
      const color = PAL[(S.badge.length - 1) % 5].c;
      const o = obj(type, { id: "s" + Date.now().toString(36), x: b ? (a[0] + b[0]) / 2 : a[0], y: b ? (a[1] + b[1]) / 2 : a[1], w: Math.max(8, w), h: Math.max(8, h),
        fill: color, stroke: "#1d2a55", sw: 1.6, kind: type, name: SHAPE.find((s) => s.id === type).name });
      S.badge.push(o);
      S.sel = o.id;
      board.render();
      sfx.clack(1);
      announce("Thêm " + o.name);
      tell(o);
      tools();
      api.save();
    }
    function tell(o) {
      if (S.ctrl && o && (o.kind === "rect" || o.kind === "ellipse")) return api.say(o.kind === "rect" ? "Giữ Ctrl: ra hình vuông." : "Giữ Ctrl: ra hình tròn đều.");
      const k = kinds();
      api.say(k.size === 3 ? "Đủ tròn, chữ nhật, sao. Xong chưa?" : `Huy hiệu cần đủ 3 loại hình. Còn ${3 - k.size}.`);
    }
    /* đang cầm công cụ vẽ: kéo từ góc này sang góc kia, hoặc chạm một cái */
    if (shape) {
      let from = null;
      board.svg.addEventListener("pointerdown", (e) => { e.preventDefault(); board.svg.setPointerCapture(e.pointerId); from = [board.at(e.clientX, e.clientY), e.clientX, e.clientY]; });
      board.svg.addEventListener("pointerup", (e) => {
        if (!from) return;
        const dragged = Math.hypot(e.clientX - from[1], e.clientY - from[2]) > 16;
        put(shape.id, from[0], dragged ? board.at(e.clientX, e.clientY) : null);
        from = null;
      });
      board.svg.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); put(shape.id, [50, 50], null); } });
    }
    function tools() {
      const sel = S.sel && find(board.doc, S.sel), mine = sel && sel.id !== "base";
      const set = (t) => () => { S.tool = t; api.render(); };
      const list = [{ id: "pick", name: "Chọn" }, ...SHAPE, { id: "node", name: "Nút (N)" }].map((t) => ({ k: "tool-" + t.id, icon: ICONS[t.id], aria: "Công cụ " + t.name,
        tone: "tool", on: S.tool === t.id, fn: set(t.id) }));
      list.push({ k: "ctrl", label: "Ctrl", on: S.ctrl, aria: "Giữ phím Ctrl", fn: () => { S.ctrl = !S.ctrl; api.render(); } });
      list.push({ k: "color", label: "Màu", off: !sel, dot: sel?.fill, fn: () => {
        sel.fill = PAL[(PAL.findIndex((c) => c.c === sel.fill) + 1) % PAL.length].c;
        board.render(); api.say("Màu mới: " + colorName(sel.fill) + "."); tools(); api.save();
      } });
      list.push({ k: "del", label: "Xoá", off: !mine, fn: () => { S.badge.splice(S.badge.indexOf(sel), 1); S.sel = ""; api.render(); } });
      list.push({ k: "done", label: "Xong huy hiệu", tone: "main", off: kinds().size < 3, fn: () => { S.done = true; api.good(); api.render(); } });
      const names = { pick: "Chọn: kéo để dời, tay nắm để co, xoay.", node: "Nút (N): chạm hình, kéo điểm neo.", ellipse: "Tròn: chạm hoặc kéo trên giấy.",
        rect: "Chữ nhật: chạm hoặc kéo trên giấy.", star: "Sao: chạm hoặc kéo trên giấy." };
      api.bar(names[S.tool], list);
    }
    if (S.tool === "node" && find(doc, S.sel)) editNodes(board, find(doc, S.sel));
    else if (picking && find(doc, S.sel)) requestAnimationFrame(() => board.pick(S.sel, true));
    tell(find(doc, S.sel));
    tools();
  },
});
