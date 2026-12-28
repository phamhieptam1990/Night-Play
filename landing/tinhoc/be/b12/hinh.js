/* Hình vẽ trên các thẻ luật của bài 12: mỗi hình (g, W, H), nhận ra ngay không cần chữ. */
const INK = "#17305c";
const oval = (g, x, y, rx, ry, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = c; g.fill(); };
const art = (draw) => (g, W, H) => {
  g.save();
  g.translate(W / 2, H / 2);
  g.lineCap = g.lineJoin = "round";
  draw(g, Math.min(W, H));
  g.restore();
};
const line = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.stroke(); };
const cloudAt = (g, s, y, c) => {
  for (const [x, dy, rx, ry] of [[-0.16, 0, 0.17, 0.14], [0.04, -0.08, 0.2, 0.18], [0.21, 0.01, 0.14, 0.12], [0, 0.05, 0.3, 0.09]]) oval(g, s * x, y + s * dy, s * rx, s * ry, c);
};

export const rainArt = art((g, s) => {
  cloudAt(g, s, -s * 0.12, "#7c8db5");
  for (const [x, y] of [[-0.2, 0.14], [0.02, 0.18], [0.24, 0.14]]) line(g, "#2f8fe0", s * 0.065, [[s * x, s * y], [s * (x - 0.06), s * (y + 0.16)]]);
});
export const sunArt = art((g, s) => {
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; line(g, "#ff9f2e", s * 0.07, [[Math.cos(a) * s * 0.27, Math.sin(a) * s * 0.27], [Math.cos(a) * s * 0.38, Math.sin(a) * s * 0.38]]); }
  oval(g, 0, 0, s * 0.19, s * 0.19, "#ffc400");
});
export const moonArt = art((g, s) => {
  oval(g, 0, 0, s * 0.38, s * 0.38, "#26336b");
  oval(g, -s * 0.03, 0, s * 0.24, s * 0.24, "#ffe27a");
  oval(g, s * 0.09, -s * 0.07, s * 0.21, s * 0.21, "#26336b");
  for (const [x, y] of [[0.2, 0.14], [0.12, 0.25]]) oval(g, s * x, s * y, s * 0.028, s * 0.028, "#ffffff");
});
export const umbrellaArt = art((g, s) => {
  g.fillStyle = "#ff4d6d";
  g.beginPath(); g.arc(0, -s * 0.02, s * 0.36, Math.PI, 0); g.fill();
  for (let i = -1; i <= 1; i++) oval(g, i * s * 0.24, -s * 0.02, s * 0.12, s * 0.055, "#ffffff");
  line(g, INK, s * 0.06, [[0, -s * 0.03], [0, s * 0.27]]);
  g.strokeStyle = INK; g.beginPath(); g.arc(s * 0.07, s * 0.27, s * 0.07, 0, Math.PI); g.stroke();
});
export const hatArt = art((g, s) => {
  oval(g, 0, s * 0.12, s * 0.39, s * 0.13, "#e8a93c");
  g.fillStyle = "#f4c46a"; g.beginPath(); g.ellipse(0, s * 0.08, s * 0.22, s * 0.3, 0, Math.PI, 0); g.fill();
  line(g, "#ff4d6d", s * 0.08, [[-s * 0.2, s * 0.05], [s * 0.2, s * 0.05]]);
});
export const personArt = art((g, s) => {
  oval(g, 0, -s * 0.2, s * 0.14, s * 0.14, "#ff8a4c");
  g.fillStyle = "#2f8fe0"; g.beginPath(); g.roundRect(-s * 0.15, -s * 0.04, s * 0.3, s * 0.26, s * 0.1); g.fill();
  for (const k of [-1, 1]) { line(g, "#2f8fe0", s * 0.07, [[k * s * 0.14, s * 0.01], [k * s * 0.28, s * 0.14]]); line(g, INK, s * 0.08, [[k * s * 0.08, s * 0.2], [k * s * 0.1, s * 0.37]]); }
});
export const doorArt = art((g, s) => {
  g.fillStyle = "#8a5a36"; g.fillRect(-s * 0.31, -s * 0.37, s * 0.62, s * 0.74);
  g.fillStyle = "#ffe9a8"; g.fillRect(-s * 0.24, -s * 0.3, s * 0.48, s * 0.67);
  for (const k of [-1, 1]) {
    g.fillStyle = "#4cb2fa"; g.fillRect(k < 0 ? -s * 0.24 : s * 0.13, -s * 0.3, s * 0.11, s * 0.67);
    line(g, "#20a355", s * 0.05, [[k * s * 0.01, s * 0.03], [k * s * 0.1, s * 0.03], [k * s * 0.05, -s * 0.03]]);
    line(g, "#20a355", s * 0.05, [[k * s * 0.1, s * 0.03], [k * s * 0.05, s * 0.09]]);
  }
});
export const lampArt = (on) => art((g, s) => {
  if (on) for (let i = 0; i < 7; i++) { const a = Math.PI + (i * Math.PI) / 6; line(g, "#ffb300", s * 0.05, [[Math.cos(a) * s * 0.3, -s * 0.08 + Math.sin(a) * s * 0.26], [Math.cos(a) * s * 0.4, -s * 0.08 + Math.sin(a) * s * 0.35]]); }
  oval(g, 0, -s * 0.02, s * 0.09, s * 0.09, on ? "#ffd23f" : "#aab3cc");
  g.fillStyle = on ? "#ff9f2e" : "#7c86a8";
  g.beginPath(); g.moveTo(-s * 0.13, -s * 0.22); g.lineTo(s * 0.13, -s * 0.22); g.lineTo(s * 0.23, -s * 0.03); g.lineTo(-s * 0.23, -s * 0.03); g.fill();
  line(g, INK, s * 0.06, [[0, s * 0.07], [0, s * 0.31]]);
  line(g, INK, s * 0.08, [[-s * 0.18, s * 0.33], [s * 0.18, s * 0.33]]);
});
export const bellArt = art((g, s) => {
  g.fillStyle = "#ffb300";
  g.beginPath(); g.moveTo(-s * 0.33, s * 0.2); g.quadraticCurveTo(-s * 0.22, s * 0.08, -s * 0.22, -s * 0.09);
  g.arc(0, -s * 0.09, s * 0.22, Math.PI, 0); g.quadraticCurveTo(s * 0.22, s * 0.08, s * 0.33, s * 0.2); g.fill();
  oval(g, 0, s * 0.29, s * 0.08, s * 0.08, "#e58a00"); oval(g, 0, -s * 0.34, s * 0.06, s * 0.06, "#e58a00");
});
const bot = (g, s, y, tilt = 0) => {
  g.save(); g.translate(0, y); g.rotate(tilt);
  oval(g, 0, 0, s * 0.18, s * 0.18, "#ff8a4c");
  oval(g, 0, -s * 0.02, s * 0.12, s * 0.09, "#2b3558");
  for (const k of [-1, 1]) oval(g, k * s * 0.045, -s * 0.03, s * 0.022, s * 0.028, "#6ff2c4");
  line(g, "#2b3558", s * 0.03, [[0, -s * 0.18], [0, -s * 0.27]]); oval(g, 0, -s * 0.28, s * 0.035, s * 0.035, "#20c98e");
  g.restore();
};
export const jumpArt = art((g, s) => {
  bot(g, s, -s * 0.04);
  line(g, "#20a355", s * 0.06, [[-s * 0.33, s * 0.02], [-s * 0.33, -s * 0.25]]); line(g, "#20a355", s * 0.06, [[-s * 0.4, -s * 0.16], [-s * 0.33, -s * 0.26], [-s * 0.26, -s * 0.16]]);
  line(g, "#20a355", s * 0.06, [[s * 0.33, s * 0.02], [s * 0.33, -s * 0.25]]); line(g, "#20a355", s * 0.06, [[s * 0.26, -s * 0.16], [s * 0.33, -s * 0.26], [s * 0.4, -s * 0.16]]);
  line(g, "#8a93b5", s * 0.05, [[-s * 0.18, s * 0.3], [s * 0.18, s * 0.3]]);
});
export const spinArt = art((g, s) => {
  bot(g, s, s * 0.02);
  g.strokeStyle = "#7b56e8"; g.lineWidth = s * 0.065;
  g.beginPath(); g.arc(0, 0, s * 0.35, -0.1 * Math.PI, 1.45 * Math.PI); g.stroke();
  line(g, "#7b56e8", s * 0.065, [[-s * 0.16, -s * 0.38], [-s * 0.05, -s * 0.35], [-s * 0.09, -s * 0.23]]);
});
