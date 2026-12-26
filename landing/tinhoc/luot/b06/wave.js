/* Sóng mẫu của xưởng (cho trạm 5 và sổ): sóng thật, làm tròn theo số nấc, dựng lại kiểu bậc thang. t chạy 0..1 (hai chu kì). */
export const real = (t) => 0.62 * Math.sin(t * Math.PI * 4) + 0.36 * Math.sin(t * Math.PI * 12 + 0.6);
/* bit/mẫu -> 2^bit nấc, giá trị gần nhất */
export function level(v, bits) {
  const n = 2 ** bits - 1;
  return (Math.round(((v + 1) / 2) * n) / n) * 2 - 1;
}
/* list = các thời điểm cắm cọc đã xếp tăng dần: giữ giá trị của cọc gần nhất bên trái */
export function rebuilt(list, bits, t) {
  if (!list.length) return 0;
  let at = list[list.length - 1];
  for (const s of list) { if (s > t) break; at = s; }
  return level(real(at), bits);
}
export const even = (n) => Array.from({ length: n }, (_, i) => (i + 0.02) / n);

export function scope(g, W, H, list, bits, { steps = true } = {}) {
  const x = (t) => 24 + t * (W - 48), y = (v) => H / 2 - v * (H * 0.42);
  g.fillStyle = "#0c1f2e"; g.beginPath(); g.roundRect(0, 0, W, H, 30); g.fill();
  g.lineWidth = 2; g.strokeStyle = "#2b5266";
  if (bits <= 4) for (let k = 0; k < 2 ** bits; k++) {
    const v = y((k / (2 ** bits - 1)) * 2 - 1);
    g.beginPath(); g.moveTo(16, v); g.lineTo(W - 16, v); g.stroke();
  }
  g.lineWidth = 5; g.strokeStyle = "#7fe6ff"; g.setLineDash([14, 10]);
  g.beginPath();
  for (let i = 0; i <= 200; i++) g[i ? "lineTo" : "moveTo"](x(i / 200), y(real(i / 200)));
  g.stroke(); g.setLineDash([]);
  if (!list.length) return;
  if (steps) {
    g.lineWidth = 7; g.strokeStyle = "#ffd65a";
    g.beginPath();
    for (let i = 0; i <= 400; i++) g[i ? "lineTo" : "moveTo"](x(i / 400), y(rebuilt(list, bits, i / 400)));
    g.stroke();
  }
  const r = list.length > 30 ? 6 : 11;
  for (const s of list) {
    const v = level(real(s), bits);
    g.lineWidth = 5; g.strokeStyle = "#ff8fb0";
    g.beginPath(); g.moveTo(x(s), H - 14); g.lineTo(x(s), y(v)); g.stroke();
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x(s), y(v), r, 0, 7); g.fill();
  }
}
