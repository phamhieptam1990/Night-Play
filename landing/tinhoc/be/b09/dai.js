/* Dải bước: hàng ô tròn đầy dần bằng hình, để bé thấy thứ tự đã làm. */
import { panel } from "../core/world.js";

/* draws[i](g, W) vẽ hình bước i; trả paint(số bước đã xong) */
export function strip(ctx, draws, x, y, z, w = 0.66) {
  const list = draws.map((d, i) => ctx.add(panel(w, w, null, { px: 180 }), x + (i - (draws.length - 1) / 2) * (w + 0.1), y, z));
  return (done) => list.forEach((p, i) => p.redraw((g, W) => {
    g.fillStyle = i < done ? "#ffffff" : "rgba(255,255,255,.45)";
    g.beginPath(); g.arc(W / 2, W / 2, W * 0.46, 0, 7); g.fill();
    g.lineWidth = W * 0.06; g.strokeStyle = i < done ? "#2fb45f" : "#8a93c9"; g.stroke();
    if (i < done) return draws[i](g, W);
    g.fillStyle = "#8a93c9";
    for (let k = 0; k <= i; k++) { g.beginPath(); g.arc(W / 2 + (k - i / 2) * W * 0.16, W / 2, W * 0.055, 0, 7); g.fill(); }
  }));
}
const line = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; };
const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, Math.min(w, h) * 0.3); g.fill(); };
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export const ART = {
  chai(g, W) { box(g, W * 0.45, W * 0.3, W * 0.12, W * 0.5, "#4cb2fa"); box(g, W * 0.36, W * 0.22, W * 0.24, W * 0.16, "#2f8fe0"); },
  kem(g, W) { box(g, W * 0.34, W * 0.2, W * 0.32, W * 0.46, "#ff5d73"); box(g, W * 0.43, W * 0.66, W * 0.14, W * 0.13, "#35436e"); },
  rang(g, W) {
    dot(g, W / 2, W / 2, W * 0.3, "#24628c"); box(g, W * 0.32, W * 0.54, W * 0.36, W * 0.14, "#ffffff");
    for (const [x, y] of [[0.34, 0.62], [0.66, 0.6], [0.5, 0.72]]) dot(g, W * x, W * y, W * 0.08, "#cfeeff");
  },
  coc(g, W) { box(g, W * 0.3, W * 0.28, W * 0.34, W * 0.46, "#ff7a85"); box(g, W * 0.32, W * 0.3, W * 0.3, W * 0.1, "#8fd8ff"); line(g, "#ff7a85", W * 0.06);
    g.beginPath(); g.arc(W * 0.66, W * 0.5, W * 0.11, -1.4, 1.4); g.stroke(); },
};
