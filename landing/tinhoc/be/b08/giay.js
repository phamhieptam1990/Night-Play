/* Tờ giấy vẽ trong cảnh: canvas 2D làm bề mặt 3D, chỉ cập nhật khi có nét mới. Lớp màu, lớp phủ (bùn), lớp nét viền; hoàn tác 15 bước.
   Toạ độ (u, v) trong 0..1, gốc trên trái. Vẽ được bằng ngón tay, bút, chuột. */
import { shape, panel } from "../core/world.js";

export const N = 512, STEPS = 15;
export const make = () => Object.assign(document.createElement("canvas"), { width: N, height: N });
export const ctx2d = (c) => c.getContext("2d", { willReadFrequently: true });

/* tranh của một cảnh: còn nguyên khi xoay máy */
export const newArt = () => ({ base: make(), over: make(), lines: make(), undo: [] });
export function snapshot(art) {
  art.undo.push(ctx2d(art.base).getImageData(0, 0, N, N));
  if (art.undo.length > STEPS) art.undo.shift();
}
export function undo(art) {
  const d = art.undo.pop();
  if (d) ctx2d(art.base).putImageData(d, 0, 0);
  return !!d;
}
export function segment(canvas, a, b, color, width, erase) {
  const g = canvas.getContext("2d");
  g.save();
  if (erase) g.globalCompositeOperation = "destination-out";
  g.strokeStyle = color; g.lineWidth = width * N; g.lineCap = g.lineJoin = "round";
  g.beginPath(); g.moveTo(a[0] * N, a[1] * N); g.lineTo(b[0] * N + 0.01, b[1] * N); g.stroke();
  g.restore();
}
/* tô loang từ (u,v), dừng ở nét viền; trả true nếu màu chạm tới mép giấy */
export function flood(art, u, v, color) {
  const g = ctx2d(art.base), img = g.getImageData(0, 0, N, N), d = img.data;
  const wall = ctx2d(art.lines).getImageData(0, 0, N, N).data;
  const x0 = Math.min(N - 1, Math.max(0, Math.round(u * N))), y0 = Math.min(N - 1, Math.max(0, Math.round(v * N)));
  const c = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const seen = new Uint8Array(N * N), stack = [y0 * N + x0];
  let edge = false;
  if (wall[(y0 * N + x0) * 4 + 3] > 100) return false;
  while (stack.length) {
    const p = stack.pop();
    if (seen[p]) continue;
    const y = (p / N) | 0;
    let a = p, b = p;
    const open = (q) => !seen[q] && wall[q * 4 + 3] <= 100;
    while (a % N > 0 && open(a - 1)) a--;
    while (b % N < N - 1 && open(b + 1)) b++;
    if (a % N === 0 || b % N === N - 1 || y === 0 || y === N - 1) edge = true;
    for (let q = a; q <= b; q++) {
      seen[q] = 1;
      d[q * 4] = c[0]; d[q * 4 + 1] = c[1]; d[q * 4 + 2] = c[2]; d[q * 4 + 3] = 255;
      if (y > 0 && open(q - N)) stack.push(q - N);
      if (y < N - 1 && open(q + N)) stack.push(q + N);
    }
  }
  g.putImageData(img, 0, 0);
  return edge;
}
/* gộp ba lớp thành một canvas (để hiện và để lưu) */
export function compose(g, art, extra) {
  g.fillStyle = "#fffdf7";
  g.fillRect(0, 0, N, N);
  g.drawImage(art.base, 0, 0);
  g.drawImage(art.over, 0, 0);
  g.drawImage(art.lines, 0, 0);
  extra?.(g);
}

/* giấy cạnh s tại [x,y,z]; opts: stroke(a, b, đầu), end(), tap(u,v), extra(g) */
export function paper(ctx, art, s, at, opts) {
  ctx.add(shape((b) => {
    b.box(0, 0, -0.09, s + 0.2, s + 0.2, 0.1, "#c88a52", { r: 0.045 });
    b.box(0, s / 2 + 0.16, -0.06, 0.42, 0.16, 0.12, "#8a5a30", { r: 0.05 });
  }), ...at);
  const view = make(), sheet = panel(s, s, null, { px: N / s, alpha: false });
  ctx.add(sheet, ...at);
  let dirty = true, start = null, last = null;
  ctx.tick(() => {
    if (!dirty) return;
    dirty = false;
    compose(view.getContext("2d"), art, opts.extra);
    sheet.redraw((g, W, H) => g.drawImage(view, 0, 0, W, H));
  });
  const uv = (x, y) => {
    const p = ctx.world.onWall(x, y, at[2]);
    return p && [Math.max(0, Math.min(1, (p.x - at[0]) / s + 0.5)), Math.max(0, Math.min(1, 0.5 - (p.y - at[1]) / s))];
  };
  const it = ctx.touch.add({
    key: "giay", obj: sheet, r: s / 2, box: [s, s], label: "Tờ giấy vẽ", bob: false,
    move(w, e) {
      const to = uv(e.clientX, e.clientY);
      if (!to) return;
      const first = !last;
      if (first) last = (start && uv(...start)) || to;
      opts.stroke?.(last, to, first);
      last = to;
      dirty = true;
    },
    moveEnd() {
      if (last) opts.end?.();
      last = null;
    },
    tap() {
      /* bàn phím: chạm vào giữa giấy */
      const p = it.at ? uv(...it.at) : [0.5, 0.5];
      if (p) opts.tap?.(...p);
      dirty = true;
    },
  });
  it.el.addEventListener("pointerdown", (e) => { start = [e.clientX, e.clientY]; last = null; });
  /* robot kiểm thử: khung tờ giấy trên màn */
  ctx.probe(() => [ctx.world.stage.project(at[0] - s / 2, at[1] + s / 2, at[2]), ctx.world.stage.project(at[0] + s / 2, at[1] - s / 2, at[2])]);
  return { sheet, redraw: () => (dirty = true), view };
}
