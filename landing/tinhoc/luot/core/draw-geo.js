/* Bàn vẽ (draw-*): hình học. Đối tượng: { id, type, x, y (tâm), w, h, rot (độ), fill, stroke, sw, hidden, lock, name, rule }
   type: rect{round 0..1} · ellipse · star{n, ratio, round} · poly{pts:[[x,y]] trong -0.5..0.5, open?}
         group{items, base:[w,h]} (cụm nhiều hình quanh tâm (0,0), co theo w,h; dùng cho Group của b15) ·
         path{nodes:[{x,y,ix,iy,ox,oy,kind}] trong -0.5..0.5, open?} (điểm neo, b14) · text{text, size} · raw{d} (vẽ trong khung 100x100 quanh tâm)
   Thêm loại hình mới (ghép hình của b13...): registerShape("ten", (o) => "M... Z" quanh tâm (0,0), đã tính w,h). */
const SHAPES = {};
export const registerShape = (type, fn) => (SHAPES[type] = fn);
const R = (v) => Math.round(v * 100) / 100;

function poly(pts, open) {
  return "M" + pts.map((p) => R(p[0]) + " " + R(p[1])).join("L") + (open ? "" : "Z");
}
/* đa giác bo góc: mỗi đỉnh cắt một đoạn rồi nối bằng đường cong bậc hai */
function rounded(pts, k) {
  if (!k) return poly(pts);
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  let d = "";
  pts.forEach((p, i) => {
    const a = mix(p, pts[(i + pts.length - 1) % pts.length], k / 2), b = mix(p, pts[(i + 1) % pts.length], k / 2);
    d += (i ? "L" : "M") + R(a[0]) + " " + R(a[1]) + "Q" + R(p[0]) + " " + R(p[1]) + " " + R(b[0]) + " " + R(b[1]);
  });
  return d + "Z";
}
export function starPoints(n, ratio, w, h) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? ratio : 1;
    return [(Math.cos(a) * r * w) / 2, (Math.sin(a) * r * h) / 2];
  });
}
registerShape("rect", (o) => {
  const a = o.w / 2, b = o.h / 2, r = Math.min(a, b) * Math.max(0, Math.min(1, o.round || 0));
  if (!r) return poly([[-a, -b], [a, -b], [a, b], [-a, b]]);
  return `M${R(-a + r)} ${R(-b)}H${R(a - r)}A${R(r)} ${R(r)} 0 0 1 ${R(a)} ${R(-b + r)}V${R(b - r)}A${R(r)} ${R(r)} 0 0 1 ${R(a - r)} ${R(b)}` +
    `H${R(-a + r)}A${R(r)} ${R(r)} 0 0 1 ${R(-a)} ${R(b - r)}V${R(-b + r)}A${R(r)} ${R(r)} 0 0 1 ${R(-a + r)} ${R(-b)}Z`;
});
registerShape("ellipse", (o) => {
  const a = R(o.w / 2), b = R(o.h / 2);
  return `M${-a} 0A${a} ${b} 0 1 1 ${a} 0A${a} ${b} 0 1 1 ${-a} 0Z`;
});
registerShape("star", (o) => rounded(starPoints(o.n || 5, o.ratio ?? 0.45, o.w, o.h), o.round || 0));
registerShape("poly", (o) => poly(o.pts.map((p) => [p[0] * o.w, p[1] * o.h]), o.open));
registerShape("path", (o) => {
  const P = (x, y) => R(x * o.w) + " " + R(y * o.h), n = o.nodes;
  const seg = (a, b) => "C" + P(a.ox ?? a.x, a.oy ?? a.y) + " " + P(b.ix ?? b.x, b.iy ?? b.y) + " " + P(b.x, b.y);
  let d = "M" + P(n[0].x, n[0].y);
  for (let i = 1; i < n.length; i++) d += seg(n[i - 1], n[i]);
  return o.open ? d : d + seg(n[n.length - 1], n[0]) + "Z";
});
registerShape("raw", (o) => o.d);
registerShape("group", (o) => SHAPES.rect({ w: o.w, h: o.h }));
registerShape("text", (o) => poly([[-o.w / 2, -o.h / 2], [o.w / 2, -o.h / 2], [o.w / 2, o.h / 2], [-o.w / 2, o.h / 2]]));

export const pathOf = (o) => (SHAPES[o.type] || SHAPES.rect)(o);
/* điểm (x,y) của tờ -> toạ độ trong đối tượng (bỏ dời và xoay) */
export function toLocal(o, x, y) {
  const a = (-(o.rot || 0) * Math.PI) / 180, dx = x - o.x, dy = y - o.y;
  return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
}
export function toDocPoint(o, lx, ly) {
  const a = ((o.rot || 0) * Math.PI) / 180;
  return [o.x + lx * Math.cos(a) - ly * Math.sin(a), o.y + lx * Math.sin(a) + ly * Math.cos(a)];
}
/* khung chữ nhật thẳng bao đối tượng: [x0, y0, x1, y1] */
export function bounds(o) {
  const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => toDocPoint(o, (i * o.w) / 2, (j * o.h) / 2));
  const xs = c.map((p) => p[0]), ys = c.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
let probe = null;
/* trúng đối tượng? pad = nới thêm (đơn vị tờ) cho ngón tay */
export function hitObj(o, x, y, pad = 0) {
  const [lx, ly] = toLocal(o, x, y);
  if (o.type === "text" || o.type === "group" || (o.type === "raw" && pad)) return Math.abs(lx) <= o.w / 2 + pad && Math.abs(ly) <= o.h / 2 + pad;
  probe ||= document.createElement("canvas").getContext("2d");
  const p = new Path2D(pathOf(o));
  if (o.fill && o.fill !== "none" && probe.isPointInPath(p, lx, ly, o.rule || "nonzero")) return true;
  probe.lineWidth = Math.max(o.sw || 0, 1) + pad * 2;
  return probe.isPointInStroke(p, lx, ly);
}
