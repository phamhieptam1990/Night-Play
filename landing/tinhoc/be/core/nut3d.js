/* Phím/nút hình khối ngửa mặt về máy ảnh (sân robot nhìn từ trên), và các hình vẽ trên mặt nút. Gốc ở TÂM mặt nút. */
import { shape, group, panel } from "./world.js";

export const INK = "#17305c";
const round = (g, W, H, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(0, 0, W, H, Math.min(W, H) * 0.22); g.fill(); };
const stroke = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; };
const path = (g, pts, close) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); if (close) g.closePath(); };

/* w x h, màu viền c, draw(g, W, H) vẽ mặt; tilt = góc nhìn của máy ảnh để mặt nút quay thẳng ra bé */
export function key3d(w, h, c, draw, tilt = 1.0) {
  const face = panel(w - 0.1, h - 0.1, (g, W, H) => { round(g, W, H, "#ffffff"); draw?.(g, W, H); }, { px: 190 });
  face.position.z = 0.081;
  const g = group(shape((b) => b.box(0, 0, 0, w, h, 0.14, c, { r: 0.066, glow: 0.15 })), face);
  g.rotation.x = -tilt;
  g.userData.face = face;
  g.userData.paint = (d) => face.redraw((x, W, H) => { round(x, W, H, "#ffffff"); d(x, W, H); });
  return g;
}
export const DIRS = {
  len: { d: [0, -1], a: 0, c: "#4cb2fa", ten: "Mũi tên lên" },
  xuong: { d: [0, 1], a: Math.PI, c: "#3ec46d", ten: "Mũi tên xuống" },
  trai: { d: [-1, 0], a: -Math.PI / 2, c: "#ff9f43", ten: "Mũi tên trái" },
  phai: { d: [1, 0], a: Math.PI / 2, c: "#ff6fa5", ten: "Mũi tên phải" },
};
export const arrowArt = (dir) => (g, W, H) => {
  const s = Math.min(W, H);
  g.save();
  g.translate(W / 2, H / 2);
  g.rotate(DIRS[dir].a);
  path(g, [[0, -s * 0.36], [s * 0.34, 0], [s * 0.13, 0], [s * 0.13, s * 0.34], [-s * 0.13, s * 0.34], [-s * 0.13, 0], [-s * 0.34, 0]], true);
  g.fillStyle = DIRS[dir].c; g.fill();
  stroke(g, INK, s * 0.045); g.stroke();
  g.restore();
};
export const playArt = (g, W, H) => {
  const s = Math.min(W, H);
  path(g, [[W / 2 - s * 0.2, H / 2 - s * 0.3], [W / 2 + s * 0.32, H / 2], [W / 2 - s * 0.2, H / 2 + s * 0.3]], true);
  g.fillStyle = "#20a355"; g.fill();
  stroke(g, "#20a355", s * 0.08); g.stroke();
};
export const textArt = (t, size = 0.7, color = INK) => (g, W, H) => {
  g.fillStyle = color;
  g.font = `900 ${Math.min(W, H) * size}px ui-rounded, system-ui, sans-serif`;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(t, W / 2, H * 0.54);
};
