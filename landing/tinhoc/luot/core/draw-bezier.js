/* Đường Bézier bậc ba (b14). Điểm neo { x, y, ix, iy, ox, oy, kind: "corner"|"smooth" } theo toạ độ tờ; i = tay cầm vào, o = tay cầm ra. */
import { obj } from "./draw-model.js";

export const anchor = (x, y, ix = x, iy = y, ox = x, oy = y, kind = "smooth") => ({ x, y, ix, iy, ox, oy, kind });
/* đối tượng đường để bàn vẽ và canvas vẽ được (khung 1x1 đặt ở gốc tờ) */
export const pathObj = (nodes, o = {}) => obj("path", { x: 0, y: 0, w: 1, h: 1, nodes, open: true, fill: "none", stroke: "#1d2a55", sw: 1.6, ...o });

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/* bốn điểm xác định đoạn thứ i: hai điểm neo và hai tay cầm */
export function four(nodes, i) {
  const a = nodes[i], b = nodes[(i + 1) % nodes.length];
  return [[a.x, a.y], [a.ox, a.oy], [b.ix, b.iy], [b.x, b.y]];
}
export function cubic([p, q, r, s], t) {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * p[k] + 3 * u * u * t * q[k] + 3 * u * t * t * r[k] + t * t * t * s[k]);
}
export const segments = (nodes, open = true) => nodes.length - (open ? 1 : 0);
/* chỗ trên đường gần (x, y) nhất */
export function nearest(nodes, x, y, open = true) {
  let best = { d: Infinity, seg: 0, t: 0.5 };
  for (let i = 0; i < segments(nodes, open); i++) {
    const c = four(nodes, i);
    for (let k = 0; k <= 60; k++) {
      const p = cubic(c, k / 60), d = Math.hypot(p[0] - x, p[1] - y);
      if (d < best.d) best = { d, seg: i, t: k / 60 };
    }
  }
  return best;
}
/* thêm điểm neo tại t của đoạn i (de Casteljau): hình không đổi chút nào. Trả chỉ số điểm mới */
export function split(nodes, i, t) {
  const a = nodes[i], b = nodes[(i + 1) % nodes.length], [p, q, r, s] = four(nodes, i);
  const pq = lerp(p, q, t), qr = lerp(q, r, t), rs = lerp(r, s, t), l = lerp(pq, qr, t), m = lerp(qr, rs, t), c = lerp(l, m, t);
  [a.ox, a.oy] = pq;
  [b.ix, b.iy] = rs;
  nodes.splice(i + 1, 0, anchor(c[0], c[1], l[0], l[1], m[0], m[1], "smooth"));
  return i + 1;
}
export function moveNode(n, x, y) {
  const dx = x - n.x, dy = y - n.y;
  n.x = x; n.y = y; n.ix += dx; n.iy += dy; n.ox += dx; n.oy += dy;
}
/* which = "i" | "o". Điểm trơn: tay cầm kia luôn thẳng hàng (giữ độ dài riêng). Điểm góc: hai tay cầm độc lập. */
export function moveHandle(n, which, x, y) {
  n[which + "x"] = x; n[which + "y"] = y;
  if (n.kind !== "smooth") return;
  const other = which === "i" ? "o" : "i", len = Math.hypot(n[other + "x"] - n.x, n[other + "y"] - n.y), d = Math.hypot(x - n.x, y - n.y);
  if (!d || !len) return;
  n[other + "x"] = n.x - ((x - n.x) / d) * len;
  n[other + "y"] = n.y - ((y - n.y) / d) * len;
}
export function setKind(n, kind) {
  n.kind = kind;
  if (kind !== "smooth") return;
  const li = Math.hypot(n.ix - n.x, n.iy - n.y), lo = Math.hypot(n.ox - n.x, n.oy - n.y);
  if (!li || !lo) return;
  let dx = (n.ox - n.x) / lo - (n.ix - n.x) / li, dy = (n.oy - n.y) / lo - (n.iy - n.y) / li;
  const d = Math.hypot(dx, dy) || 1;
  dx /= d; dy /= d;
  n.ix = n.x - dx * li; n.iy = n.y - dy * li; n.ox = n.x + dx * lo; n.oy = n.y + dy * lo;
}
/* đường thành chuỗi điểm có độ dài cộng dồn; at(s) -> { x, y, a (độ) } */
export function ruler(nodes, open = true) {
  const pts = [[nodes[0].x, nodes[0].y, 0]];
  for (let i = 0; i < segments(nodes, open); i++) {
    const c = four(nodes, i);
    for (let k = 1; k <= 50; k++) {
      const p = cubic(c, k / 50), last = pts[pts.length - 1];
      pts.push([p[0], p[1], last[2] + Math.hypot(p[0] - last[0], p[1] - last[1])]);
    }
  }
  const length = pts[pts.length - 1][2];
  return {
    length,
    at(s) {
      let j = 1;
      while (j < pts.length - 1 && pts[j][2] < s) j++;
      const a = pts[j - 1], b = pts[j], t = (s - a[2]) / (b[2] - a[2] || 1);
      return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, a: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
    },
  };
}
/* nét vẽ tay -> ít điểm neo trơn: giữ vài điểm cách đều rồi đặt tay cầm theo hai điểm bên cạnh */
export function fromStroke(pts, count = 4) {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = len[len.length - 1], keep = [];
  for (let k = 0, j = 0; k < count; k++) {
    const s = (L * k) / (count - 1);
    while (j < pts.length - 1 && len[j] < s) j++;
    keep.push(pts[j]);
  }
  return through(keep);
}
/* đường trơn đi qua các điểm cho trước */
export function through(p) {
  return p.map((q, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], end = i === 0 || i === p.length - 1;
    const tx = (b[0] - a[0]) / (end ? 3 : 6), ty = (b[1] - a[1]) / (end ? 3 : 6);
    return anchor(q[0], q[1], q[0] - tx, q[1] - ty, q[0] + tx, q[1] + ty);
  });
}
