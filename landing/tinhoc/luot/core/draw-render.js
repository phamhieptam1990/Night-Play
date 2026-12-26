/* Bàn vẽ: vẽ tờ giấy ra SVG (bàn thao tác, tệp .svg), ra canvas (ảnh chia sẻ, cảnh 3D của sổ) và ra bitmap (lưới điểm ảnh). */
import { pathOf } from "./draw-geo.js";

const NS = "http://www.w3.org/2000/svg";
export const FONT = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
export function svg(tag, attrs = {}, kids = []) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  kids.forEach((c) => e.append(c));
  return e;
}
const move = (o) => `translate(${o.x} ${o.y})${o.rot ? ` rotate(${o.rot})` : ""}`;

const zoom = (o) => `scale(${o.w / o.base[0]} ${o.h / o.base[1]})`;

export function node(o) {
  if (o.type === "group") {
    const g = svg("g", { transform: `${move(o)} ${zoom(o)}`, "data-id": o.id });
    o.items.forEach((c) => !c.hidden && g.append(node(c)));
    return g;
  }
  if (o.type === "text") {
    /* chữ tô bằng currentColor để cổng đo tương phản ẩn được chữ */
    const t = svg("text", { transform: move(o), "text-anchor": "middle", "dominant-baseline": "central", "font-size": o.size || o.h * 0.8,
      "font-weight": o.weight || 900, "font-family": FONT, fill: "currentColor", "data-id": o.id });
    t.style.color = o.fill;
    t.textContent = o.text;
    return t;
  }
  const a = { d: pathOf(o), transform: move(o), fill: o.fill || "none", "data-id": o.id };
  if (o.rule) a["fill-rule"] = o.rule;
  if (o.sw && o.stroke && o.stroke !== "none") Object.assign(a, { stroke: o.stroke, "stroke-width": o.sw, "stroke-linejoin": "round", "stroke-linecap": "round" });
  return svg("path", a);
}
/* vẽ lại toàn bộ tờ vào thẻ <svg> có sẵn */
export function renderInto(root, doc) {
  root.setAttribute("viewBox", `0 0 ${doc.w} ${doc.h}`);
  root.textContent = "";
  if (doc.bg !== "none") root.append(svg("rect", { x: 0, y: 0, width: doc.w, height: doc.h, fill: doc.bg }));
  for (const o of doc.layers) if (!o.hidden) root.append(node(o));
  return root;
}
/* một thẻ <svg> mới của tờ (hình minh hoạ tĩnh) */
export function picture(doc, label = "") {
  const s = renderInto(svg("svg", label ? { role: "img", "aria-label": label } : { "aria-hidden": "true" }), doc);
  s.classList.add("art");
  return s;
}
export function toSVGText(doc) {
  const s = renderInto(svg("svg", { width: doc.w * 8, height: doc.h * 8 }), doc);
  s.querySelectorAll("text").forEach((t) => { t.setAttribute("fill", t.style.color); t.removeAttribute("style"); });
  s.querySelectorAll("[data-id]").forEach((e) => e.removeAttribute("data-id"));
  return new XMLSerializer().serializeToString(s);
}
export function downloadSVG(doc, name) {
  const url = URL.createObjectURL(new Blob([toSVGText(doc)], { type: "image/svg+xml" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name + ".svg";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
/* vẽ tờ lên canvas 2D tại (x,y) với k điểm ảnh cho một đơn vị tờ */
export function paint(g, doc, x = 0, y = 0, k = 1) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  if (doc.bg !== "none") { g.fillStyle = doc.bg; g.fillRect(0, 0, doc.w, doc.h); }
  for (const o of doc.layers) one(g, o);
  g.restore();
}
function one(g, o) {
  if (o.hidden) return;
  g.save();
  g.translate(o.x, o.y);
  g.rotate(((o.rot || 0) * Math.PI) / 180);
  if (o.type === "group") {
    g.scale(o.w / o.base[0], o.h / o.base[1]);
    o.items.forEach((c) => one(g, c));
  } else if (o.type === "text") {
    g.fillStyle = o.fill; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `${o.weight || 900} ${o.size || o.h * 0.8}px ${FONT}`;
    g.fillText(o.text, 0, 0);
  } else {
    const p = new Path2D(pathOf(o));
    if (o.fill && o.fill !== "none") { g.fillStyle = o.fill; g.fill(p, o.rule || "nonzero"); }
    if (o.sw && o.stroke && o.stroke !== "none") {
      g.strokeStyle = o.stroke; g.lineWidth = o.sw; g.lineJoin = g.lineCap = "round"; g.stroke(p);
    }
  }
  g.restore();
}
/* tờ thành ảnh bitmap rộng n điểm ảnh */
export function bitmap(doc, n = 24) {
  const c = document.createElement("canvas");
  c.width = n;
  c.height = Math.round((n * doc.h) / doc.w);
  paint(c.getContext("2d", { willReadFrequently: true }), doc, 0, 0, n / doc.w);
  return c;
}
/* ảnh chụp giả / hình vẽ -> các ô vuông màu (mỗi điểm ảnh một đối tượng), đặt trong khung (x, y, w) của tờ khác.
   fix(r,g,b) -> [r,g,b] để chỉnh sáng từng điểm ảnh như phần mềm sửa ảnh. */
export function pixelObjs(doc, n, { x = 50, y = 50, w = 80, fix, gap = 0 } = {}) {
  const c = bitmap(doc, n), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, k = w / c.width, out = [];
  const x0 = x - w / 2, y0 = y - (c.height * k) / 2;
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) {
    const p = (j * c.width + i) * 4;
    if (d[p + 3] < 100) continue;
    const rgb = [d[p], d[p + 1], d[p + 2]], col = fix ? fix(...rgb) : rgb;
    out.push({ id: `px${i}-${j}`, type: "rect", x: x0 + (i + 0.5) * k, y: y0 + (j + 0.5) * k, w: k * (1 - gap) + 0.15, h: k * (1 - gap) + 0.15,
      fill: `rgb(${col.map((v) => Math.min(255, Math.round(v))).join(",")})`, stroke: "none", sw: 0, rot: 0 });
  }
  return out;
}
