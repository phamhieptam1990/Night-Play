/* Ghép hai hình (b13): phép toán trên đa giác, đúng hình học dù hình bị dời đi đâu. Đường tròn được chia thành nhiều cạnh nhỏ.
   Hình là mảng đỉnh [[x,y]] (toạ độ tờ). Kết quả là các vòng kín; vòng ngược chiều là lỗ thủng. */
export const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const ccw = (p) => (area(p) >= 0 ? p : [...p].reverse());

export function inside(p, [x, y]) {
  let odd = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, ay] = p[i], [bx, by] = p[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd;
  }
  return odd;
}
/* chèn mọi giao điểm vào cả hai đa giác (dùng chung một điểm nên nối lại khớp tuyệt đối) */
function cutBoth(A, B) {
  const ca = A.map(() => []), cb = B.map(() => []);
  A.forEach((a, i) => {
    const a2 = A[(i + 1) % A.length], rx = a2[0] - a[0], ry = a2[1] - a[1];
    B.forEach((b, j) => {
      const b2 = B[(j + 1) % B.length], sx = b2[0] - b[0], sy = b2[1] - b[1], den = rx * sy - ry * sx;
      if (Math.abs(den) < 1e-12) return;
      const t = ((b[0] - a[0]) * sy - (b[1] - a[1]) * sx) / den, u = ((b[0] - a[0]) * ry - (b[1] - a[1]) * rx) / den;
      if (t < 0 || t >= 1 || u < 0 || u >= 1) return;
      const pt = [a[0] + rx * t, a[1] + ry * t];
      pt.cut = true;
      ca[i].push([t, pt]);
      cb[j].push([u, pt]);
    });
  });
  const join = (P, c) => P.flatMap((p, i) => [p, ...c[i].sort((x, y) => x[0] - y[0]).map((e) => e[1])]);
  return [join(A, ca), join(B, cb)];
}
const edges = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
const mid = ([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const key = (p) => p[0].toFixed(5) + "," + p[1].toFixed(5);

function chain(list) {
  const from = new Map();
  for (const e of list) {
    if (key(e[0]) === key(e[1])) continue;
    const k = key(e[0]);
    from.has(k) ? from.get(k).push(e) : from.set(k, [e]);
  }
  const loops = [];
  for (const start of from.values()) {
    while (start.length) {
      let e = start.pop();
      const loop = [e[0]], first = key(e[0]);
      while (e && key(e[1]) !== first && loop.length < 2000) { loop.push(e[1]); e = from.get(key(e[1]))?.pop(); }
      if (loop.length > 2 && Math.abs(area(loop)) > 0.05) loops.push(loop);
    }
  }
  return loops;
}
/* xê hình B một chút xíu để hai cạnh không bao giờ trùng khít nhau */
const nudge = (p) => p.map(([x, y]) => [x + 0.0013, y + 0.0007]);
/* op: "union" | "inter" | "diff" (A trừ B) | "excl" */
export function bool(a, b, op) {
  if (op === "excl") return [...bool(a, b, "diff"), ...bool(b, a, "diff")];
  const [A, B] = cutBoth(ccw(a), ccw(nudge(b)));
  const rawA = ccw(a), rawB = ccw(nudge(b));
  const inB = (e) => inside(rawB, mid(e)), inA = (e) => inside(rawA, mid(e));
  const ea = edges(A), eb = edges(B);
  if (op === "union") return chain([...ea.filter((e) => !inB(e)), ...eb.filter((e) => !inA(e))]);
  if (op === "inter") return chain([...ea.filter(inB), ...eb.filter(inA)]);
  return chain([...ea.filter((e) => !inB(e)), ...eb.filter(inA).map(([p, q]) => [q, p])]);
}
/* gom vòng ngoài với các lỗ của nó thành từng miếng rời */
export function pieces(loops) {
  const outer = loops.filter((l) => area(l) > 0).map((l) => [l]);
  for (const h of loops.filter((l) => area(l) < 0)) outer.find((p) => inside(p[0], h[0]))?.push(h);
  return outer;
}
/* Division: hình dưới A bị cắt thành mảnh theo đường viền hình trên B */
export const divide = (a, b) => [...pieces(bool(a, b, "inter")), ...pieces(bool(a, b, "diff"))];
/* Cut Path: đường viền của hình dưới A bị cắt đứt ở các chỗ giao; trả các sợi (đường hở), không giao thì một vòng kín */
export function cutPath(a, b) {
  const [A] = cutBoth(ccw(a), ccw(nudge(b)));
  const cuts = A.map((p, i) => (p.cut ? i : -1)).filter((i) => i >= 0);
  if (!cuts.length) return [{ pts: A, closed: true }];
  return cuts.map((from, k) => {
    const to = cuts[(k + 1) % cuts.length], pts = [A[from]];
    for (let i = (from + 1) % A.length; ; i = (i + 1) % A.length) { pts.push(A[i]); if (i === to) break; }
    return { pts, closed: false };
  });
}
export const loopsD = (loops, dx = 0, dy = 0) => loops.map((l) => "M" + l.map((p) => (p[0] - dx).toFixed(2) + " " + (p[1] - dy).toFixed(2)).join("L") + "Z").join("");
export const lineD = (pts, dx = 0, dy = 0) => "M" + pts.map((p) => (p[0] - dx).toFixed(2) + " " + (p[1] - dy).toFixed(2)).join("L");
export const boxOf = (pts) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
