/* Vẽ sơ đồ mạng lên màn máy giả (sổ tay, ảnh gửi bạn của b08, b10).
   netScreen(c, W, H, { title, nodes: [[id, x, y, hình, nhãn, kiểu?]], links: [[a, b, "cut"|"plan"?]], cars: [[x, y]], foot, bar }) */
import { app, text, INK } from "./phone-kit.js";
import { fit, round } from "./kit-nha-may.js";

export function netScreen(c, W, H, { title, nodes, links = [], cars = [], foot = "", bar = "#2b5f8a", bg = "#eaf7e4" }) {
  app(c, W, H, title, bar, bg);
  const at = Object.fromEntries(nodes.map((n) => [n[0], [n[1] * W, n[2] * H]]));
  for (const [a, b, kind] of links) {
    const [x1, y1] = at[a], [x2, y2] = at[b];
    c.lineCap = "round";
    c.setLineDash(kind === "plan" ? [6, 18] : []);
    c.strokeStyle = kind === "cut" ? "#9aa3bd" : "#4b5a86";
    c.lineWidth = kind === "plan" ? 8 : 16;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.setLineDash([]);
    if (kind === "cut") {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      round(c, mx - 30, my - 30, 60, 60, 14, "#fff");
      fit(c, "✕", mx, my + 2, 44, 46, "#b3261e");
    }
  }
  for (const [x, y] of cars) {
    round(c, x * W - 30, y * H - 20, 60, 40, 8, "#ffb238");
    fit(c, "✉", x * W, y * H + 2, 40, 32, INK);
  }
  for (const [id, , , ico, label, kind] of nodes) {
    const [x, y] = at[id];
    c.beginPath(); c.arc(x, y, W * 0.085, 0, 7); c.fillStyle = kind === "off" ? "#d5d9e8" : "#fff"; c.fill();
    c.lineWidth = 7; c.strokeStyle = kind === "off" ? "#b3261e" : kind === "on" ? "#14703a" : "#4b5a86"; c.stroke();
    fit(c, ico, x, y + 3, W * 0.13, W * 0.08, INK);
    if (label) {
      c.font = "800 27px ui-rounded, system-ui, sans-serif";
      const w = Math.min(W * 0.34, c.measureText(label).width + 26);
      round(c, x - w / 2, y + W * 0.095, w, 40, 20, "#1d2a55");
      fit(c, label, x, y + W * 0.095 + 21, w - 16, 27, "#fff");
    }
  }
  if (foot) {
    round(c, W * 0.04, H * 0.84, W * 0.92, H * 0.13, 24, "#fff");
    text(c, foot, W / 2, H * (foot.length > 34 ? 0.877 : 0.905), W * 0.86, 30);
  }
}
