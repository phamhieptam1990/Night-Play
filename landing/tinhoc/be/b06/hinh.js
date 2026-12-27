/* Hình vẽ trên màn hình bài chuột (canvas 2D). Mọi hàm: (g, x, y, r) tâm (x, y), cỡ r. */
import { bitFace, star } from "../core/draw2d.js";

export const oval = (g, x, y, rx, ry, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = c; g.fill(); };
const line = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; };

export function arrow(g, x, y, s) {
  line(g, "#fff", s * 0.14);
  g.fillStyle = "#17305c";
  g.beginPath();
  g.moveTo(x, y); g.lineTo(x, y + s); g.lineTo(x + s * 0.27, y + s * 0.75); g.lineTo(x + s * 0.45, y + s * 1.12);
  g.lineTo(x + s * 0.64, y + s * 1.02); g.lineTo(x + s * 0.46, y + s * 0.68); g.lineTo(x + s * 0.8, y + s * 0.66);
  g.closePath(); g.stroke(); g.fill();
}
export function butterfly(g, x, y, r, c, flap = 1) {
  for (const k of [-1, 1]) {
    oval(g, x + k * r * 0.55 * flap, y - r * 0.3, r * 0.55 * flap, r * 0.55, c);
    oval(g, x + k * r * 0.45 * flap, y + r * 0.4, r * 0.42 * flap, r * 0.4, c);
    oval(g, x + k * r * 0.6 * flap, y - r * 0.3, r * 0.2 * flap, r * 0.2, "#fff");
    line(g, "#35264a", r * 0.08);
    g.beginPath(); g.moveTo(x, y - r * 0.5); g.quadraticCurveTo(x + k * r * 0.2, y - r, x + k * r * 0.4, y - r * 0.95); g.stroke();
  }
  oval(g, x, y, r * 0.14, r * 0.65, "#35264a");
}
export function apple(g, x, y, r) {
  oval(g, x - r * 0.28, y, r * 0.72, r * 0.85, "#ff4d5e");
  oval(g, x + r * 0.28, y, r * 0.72, r * 0.85, "#ff4d5e");
  oval(g, x - r * 0.45, y - r * 0.35, r * 0.18, r * 0.24, "#ffb3ba");
  line(g, "#7a4a2a", r * 0.14);
  g.beginPath(); g.moveTo(x, y - r * 0.65); g.lineTo(x + r * 0.08, y - r * 1.1); g.stroke();
  oval(g, x + r * 0.38, y - r * 0.95, r * 0.32, r * 0.17, "#3ec46d");
}
export function basket(g, x, y, r) {
  line(g, "#9a6431", r * 0.14);
  g.beginPath(); g.arc(x, y - r * 0.15, r * 0.8, Math.PI, 0); g.stroke();
  g.fillStyle = "#c98a4e";
  g.beginPath(); g.moveTo(x - r, y - r * 0.15); g.lineTo(x + r, y - r * 0.15); g.lineTo(x + r * 0.72, y + r * 0.8); g.lineTo(x - r * 0.72, y + r * 0.8); g.fill();
  line(g, "#9a6431", r * 0.08);
  for (const k of [-0.45, 0, 0.45]) { g.beginPath(); g.moveTo(x + k * r, y); g.lineTo(x + k * r * 0.8, y + r * 0.7); g.stroke(); }
  g.beginPath(); g.moveTo(x - r * 0.9, y + r * 0.3); g.lineTo(x + r * 0.9, y + r * 0.3); g.stroke();
}
export function toy(g, x, y, r, kind) {
  if (kind === "bong") {
    oval(g, x, y, r, r, "#ff5d73");
    line(g, "#fff", r * 0.2);
    g.beginPath(); g.ellipse(x, y, r * 0.92, r * 0.34, 0, 0, Math.PI); g.stroke();
    g.beginPath(); g.ellipse(x, y, r * 0.34, r * 0.92, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
  } else if (kind === "xe") {
    g.fillStyle = "#4cb2fa";
    g.beginPath(); g.roundRect(x - r * 1.1, y - r * 0.15, r * 2.2, r * 0.7, r * 0.2); g.fill();
    g.beginPath(); g.roundRect(x - r * 0.6, y - r * 0.75, r * 1.1, r * 0.75, r * 0.25); g.fill();
    g.fillStyle = "#e6f6ff"; g.fillRect(x - r * 0.4, y - r * 0.55, r * 0.35, r * 0.35); g.fillRect(x + r * 0.05, y - r * 0.55, r * 0.35, r * 0.35);
    for (const k of [-0.6, 0.6]) { oval(g, x + k * r, y + r * 0.55, r * 0.32, r * 0.32, "#35436e"); oval(g, x + k * r, y + r * 0.55, r * 0.13, r * 0.13, "#cfd9ee"); }
  } else {
    oval(g, x - r * 0.1, y + r * 0.25, r * 0.95, r * 0.65, "#ffd23f");
    oval(g, x + r * 0.4, y - r * 0.45, r * 0.55, r * 0.55, "#ffd23f");
    oval(g, x + r * 0.95, y - r * 0.35, r * 0.3, r * 0.15, "#ff9f2e");
    oval(g, x + r * 0.55, y - r * 0.6, r * 0.09, r * 0.09, "#20143a");
    oval(g, x - r * 0.25, y + r * 0.2, r * 0.42, r * 0.25, "#ffbf1f");
  }
}
export function cheese(g, x, y, r) {
  g.fillStyle = "#ffc53d";
  g.beginPath(); g.moveTo(x - r, y + r * 0.7); g.lineTo(x + r, y + r * 0.7); g.lineTo(x + r, y - r * 0.2); g.lineTo(x - r, y - r * 0.7); g.closePath(); g.fill();
  for (const [dx, dy, s] of [[-0.45, 0.1, 0.2], [0.3, 0.3, 0.24], [0.45, -0.05, 0.12]]) oval(g, x + dx * r, y + dy * r, r * s, r * s, "#e8940f");
}
export function balloon(g, x, y, r) {
  line(g, "#5b4a6e", r * 0.07);
  g.beginPath(); g.moveTo(x, y + r * 0.9); g.quadraticCurveTo(x + r * 0.35, y + r * 1.4, x - r * 0.1, y + r * 1.9); g.stroke();
  oval(g, x, y, r * 0.85, r, "#ff6fa5");
  oval(g, x - r * 0.35, y - r * 0.4, r * 0.18, r * 0.28, "#ffd0e2");
}
export function cat(g, x, y, r) {
  g.fillStyle = "#ffa63d";
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(x + k * r * 0.9, y - r * 0.1); g.lineTo(x + k * r * 0.7, y - r * 1.15); g.lineTo(x + k * r * 0.15, y - r * 0.7); g.fill(); }
  oval(g, x, y, r, r * 0.88, "#ffa63d");
  for (const k of [-1, 1]) oval(g, x + k * r * 0.4, y - r * 0.15, r * 0.12, r * 0.16, "#20143a");
  oval(g, x, y + r * 0.18, r * 0.11, r * 0.08, "#e8557a");
  line(g, "#7a4a2a", r * 0.05);
  for (const k of [-1, 1]) for (const d of [0.12, 0.34]) { g.beginPath(); g.moveTo(x + k * r * 0.35, y + r * 0.3); g.lineTo(x + k * r * 1.2, y + r * d); g.stroke(); }
}
export function bit(g, x, y, r) {
  g.save();
  g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
  g.translate(x - r, y - r);
  bitFace(g, r * 2, r * 2);
  g.restore();
}
export { star };
