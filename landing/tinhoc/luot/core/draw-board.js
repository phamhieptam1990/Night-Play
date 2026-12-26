/* Bàn vẽ chạm được: chọn, kéo, co, xoay. Tay nắm là nút HTML to (48px) nằm NGOÀI vật để ngón không che; kéo giữ nguyên độ lệch
   (vật không nhảy vào đầu ngón), vật nhỏ được nhấc lên trên ngón khi kéo bằng tay.
   createBoard(host, { doc, label, select: true, move: true, handles: ["scale","rotate"], square: () => bool, onSelect(o), onChange(o, việc), onTap(p, o) })
   -> { doc, svg, get sel, pick(id), render(), setDoc(d), setOverlay(fn), at(clientX, clientY), screen(x, y) }
   setView([x, y, rộng, cao] | null): phóng tờ vào một vùng (như phóng to để sửa điểm neo); at/screen tính theo vùng đó.
   setOverlay(fn): tay nắm riêng (điểm neo, ghép hình...). fn(board) -> [{ key, label, x, y (toạ độ tờ), shape: "sq"|"circle"|"diamond", drag(x, y), end?() }] */
import { el, announce } from "./ui.js";
import { sfx } from "./sound.js";
import { renderInto, svg } from "./draw-render.js";
import { find, pickAt } from "./draw-model.js";
import { toDocPoint } from "./draw-geo.js";

const ICON = {
  scale: "M5 5l14 14M5 5v6M5 5h6M19 19v-6M19 19h-6",
  rotate: "M19 12a7 7 0 1 1-2.2-5.1M19 4v4h-4",
};

export function createBoard(host, opts) {
  let doc = opts.doc, sel = null, overlay = null, view = null;
  const cfg = { select: true, move: true, handles: ["scale", "rotate"], ...opts };
  const paper = el("div", { class: "paper" });
  const art = svg("svg", { class: "art", role: "application", "aria-label": cfg.label || "Bàn vẽ", tabindex: "0", "data-k": "board" });
  const marks = svg("svg", { class: "marks", "aria-hidden": "true" });
  const grips = el("div", { class: "grips" });
  paper.append(art, marks);
  host.classList.add("board");
  host.append(paper, grips);

  /* tờ giữ đúng tỉ lệ, to nhất có thể trong khung */
  function size() {
    const W = host.clientWidth - 16, H = host.clientHeight - 16;
    if (W <= 0 || H <= 0) return;
    const k = Math.min(W / doc.w, H / doc.h);
    Object.assign(paper.style, { width: Math.floor(doc.w * k) + "px", height: Math.floor(doc.h * k) + "px" });
    render();
  }
  const frame = () => view || [0, 0, doc.w, doc.h];
  const unit = () => (art.getBoundingClientRect().width || 1) / frame()[2];
  function at(cx, cy) {
    const r = art.getBoundingClientRect(), [x, y, w, h] = frame();
    return [x + ((cx - r.left) / r.width) * w, y + ((cy - r.top) / r.height) * h];
  }
  function screen(x, y) {
    const r = art.getBoundingClientRect(), h = host.getBoundingClientRect(), [vx, vy, vw, vh] = frame();
    return [r.left - h.left + ((x - vx) / vw) * r.width, r.top - h.top + ((y - vy) / vh) * r.height];
  }
  function render() {
    renderInto(art, doc);
    if (view) art.setAttribute("viewBox", view.join(" "));
    marks.setAttribute("viewBox", frame().join(" "));
    marks.textContent = "";
    const o = sel && find(doc, sel);
    if (o && !o.hidden) {
      const k = unit(), box = { x: -o.w / 2 - 3 / k, y: -o.h / 2 - 3 / k, width: o.w + 6 / k, height: o.h + 6 / k };
      const t = `translate(${o.x} ${o.y}) rotate(${o.rot || 0})`;
      marks.append(svg("rect", { ...box, transform: t, fill: "none", stroke: "#fff", "stroke-width": 4 / k }));
      marks.append(svg("rect", { ...box, transform: t, fill: "none", stroke: "#0b4fb3", "stroke-width": 2 / k, "stroke-dasharray": `${6 / k} ${4 / k}` }));
    }
    drawGrips(o);
  }
  /* chọn phía đặt tay nắm: góc nào còn chỗ thì dùng, khỏi bị ép đè lên vật khi vật nằm sát mép */
  function spot(o, h) {
    const tries = h === "scale" ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[0, -1], [0, 1]];
    let best = null;
    for (const [i, j] of tries) {
      const p = toDocPoint(o, (i * o.w) / 2, (j * o.h) / 2), [x, y] = screen(p[0], p[1]), cx = x + i * 22, cy = y + j * 34;
      const got = { x: p[0], y: p[1], out: [i, j] };
      if (cx >= 22 && cx <= host.clientWidth - 22 && cy >= 22 && cy <= host.clientHeight - 22) return got;
      best ||= got;
    }
    return best;
  }
  /* tay nắm: giữ nguyên nút cũ (đang kéo dở không bị mất con trỏ) */
  function drawGrips(o) {
    const list = [];
    if (overlay) list.push(...overlay(api));
    else if (o && !o.hidden) {
      for (const h of cfg.handles) list.push({ key: h, label: h === "scale" ? "Kéo để co giãn" : "Kéo để xoay", icon: ICON[h], ...spot(o, h) });
    }
    const W = host.clientWidth, H = host.clientHeight, keys = new Set(list.map((g) => "g-" + g.key));
    [...grips.children].forEach((b) => !keys.has(b.dataset.k) && b.remove());
    for (const g of list) {
      let b = grips.querySelector(`[data-k="g-${g.key}"]`);
      if (!b) {
        b = el("button", { type: "button", class: "grip " + (g.shape || ""), "data-k": "g-" + g.key });
        if (g.icon) b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${g.icon}"/></svg>`;
        grab(b);
        grips.append(b);
      }
      b.g = g;
      b.setAttribute("aria-label", g.label);
      let [x, y] = screen(g.x, g.y);
      if (g.out) { x += g.out[0] * 22; y += g.out[1] * 34; }
      /* đang kéo thì tay nắm ở nguyên phía đã chọn */
      b.style.left = Math.max(2, Math.min(W - 50, x - 24)) + "px";
      b.style.top = Math.max(2, Math.min(H - 50, y - 24)) + "px";
    }
  }
  function change(o, what) {
    render();
    cfg.onChange?.(o, what);
  }
  function scaleBy(o, sx, sy, from) {
    const min = 6, sq = cfg.square?.() || o.type === "star" || o.type === "text" || o.lockRatio;
    if (sq) sx = sy = Math.max(sx, sy);
    let w = Math.max(min, Math.min(doc.w * 1.1, from.w * sx)), h = Math.max(min, Math.min(doc.h * 1.1, from.h * sy));
    if (cfg.square?.() && (o.type === "rect" || o.type === "ellipse")) w = h = Math.max(w, h);
    o.w = w; o.h = h;
    if (o.type === "text") o.size = (from.size || from.h * 0.8) * (h / from.h);
  }
  function grab(b) {
    let from = null;
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      const o = sel && find(doc, sel), p = at(e.clientX, e.clientY);
      from = { p, o: o && { ...o }, gx: b.g.x, gy: b.g.y, out: b.g.out || [1, 1] };
    });
    b.addEventListener("pointermove", (e) => {
      if (!from) return;
      const p = at(e.clientX, e.clientY), o = sel && find(doc, sel), g = b.g;
      /* điểm kéo đi đúng quãng ngón tay đi, không nhảy vào đầu ngón */
      const nx = from.gx + (p[0] - from.p[0]), ny = from.gy + (p[1] - from.p[1]);
      if (g.drag) { g.drag(nx, ny); render(); return; }
      if (!o || !from.o) return;
      if (g.key === "rotate") {
        const a = Math.atan2(p[1] - o.y, p[0] - o.x) - Math.atan2(from.p[1] - o.y, from.p[0] - o.x);
        o.rot = Math.round(((from.o.rot || 0) + (a * 180) / Math.PI) / 5) * 5;
      } else {
        const a = (-(from.o.rot || 0) * Math.PI) / 180, dx = p[0] - from.p[0], dy = p[1] - from.p[1];
        const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
        scaleBy(o, 1 + (2 * lx * from.out[0]) / from.o.w, 1 + (2 * ly * from.out[1]) / from.o.h, from.o);
      }
      change(o, g.key);
    });
    const end = () => {
      if (!from) return;
      from = null;
      b.g.end?.();
      sfx.tick();
    };
    b.addEventListener("pointerup", end);
    b.addEventListener("pointercancel", end);
    b.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault(); e.stopPropagation();
      const g = b.g, o = sel && find(doc, sel);
      if (g.drag) { g.drag(g.x + d[0] * 3, g.y + d[1] * 3); g.end?.(); render(); }
      else if (o) {
        if (g.key === "rotate") o.rot = (o.rot || 0) + (d[0] - d[1]) * 15;
        else scaleBy(o, 1 + (d[0] + d[1]) * 0.1, 1 + (d[0] + d[1]) * 0.1, { ...o });
        change(o, g.key);
      }
    });
  }
  let drag = null;
  art.addEventListener("pointerdown", (e) => {
    const p = at(e.clientX, e.clientY), k = unit();
    const o = cfg.select ? pickAt(doc, p[0], p[1], 20 / k) : null;
    cfg.onTap?.(p, o);
    if (!cfg.select) return;
    api.pick(o?.id || null, true);
    if (!o || !cfg.move) return;
    art.setPointerCapture(e.pointerId);
    const small = e.pointerType === "touch" && Math.min(o.w, o.h) * k < 48;
    drag = { id: o.id, dx: o.x - p[0], dy: o.y - p[1], start: [e.clientX, e.clientY], lift: small ? 40 / k : 0, on: false };
  });
  art.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (!drag.on && Math.hypot(e.clientX - drag.start[0], e.clientY - drag.start[1]) < 6) return;
    drag.on = true;
    const p = at(e.clientX, e.clientY), o = find(doc, drag.id);
    if (!o) return;
    o.x = Math.max(0, Math.min(doc.w, p[0] + drag.dx));
    o.y = Math.max(0, Math.min(doc.h, p[1] + drag.dy - drag.lift));
    change(o, "move");
  });
  const drop = () => { if (drag?.on) sfx.tick(); drag = null; };
  art.addEventListener("pointerup", drop);
  art.addEventListener("pointercancel", drop);
  /* bàn phím: Enter đổi vật đang chọn, mũi tên dời, +/- co, [ ] xoay */
  art.addEventListener("keydown", (e) => {
    const free = doc.layers.filter((o) => !o.hidden && !o.lock);
    if (e.key === "Enter" && cfg.select && free.length) {
      e.preventDefault();
      const i = free.findIndex((o) => o.id === sel);
      return api.pick(free[(i + 1) % free.length].id);
    }
    const o = sel && find(doc, sel);
    if (!o) return;
    const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
    if (d && cfg.move) { o.x += d[0]; o.y += d[1]; }
    else if (e.key === "+" || e.key === "=") scaleBy(o, 1.1, 1.1, { ...o });
    else if (e.key === "-") scaleBy(o, 0.9, 0.9, { ...o });
    else if (e.key === "[" || e.key === "]") o.rot = (o.rot || 0) + (e.key === "]" ? 15 : -15);
    else return;
    e.preventDefault(); e.stopPropagation();
    change(o, "key");
  });
  const api = {
    host, svg: art, at, screen, render,
    get doc() { return doc; },
    get sel() { return sel; },
    pick(id, quiet) {
      sel = id;
      render();
      const o = id && find(doc, id);
      if (o) { if (!quiet) sfx.tick(); announce("Đang chọn " + (o.name || "hình")); }
      cfg.onSelect?.(o || null);
    },
    setDoc(d) { doc = d; sel = null; view = null; size(); },
    setView(v) { view = v; render(); },
    setOverlay(fn) { overlay = fn; render(); },
  };
  const watch = new ResizeObserver(size);
  watch.observe(host);
  size();
  return api;
}
