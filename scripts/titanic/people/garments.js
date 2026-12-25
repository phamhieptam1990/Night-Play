// Lớp vẽ quần áo theo vị trí 3D (dm, tư thế gốc): nếp vải, ve áo + gi-lê + sơ mi (mép sắc), dây đeo quần qua vai, nếp váy.
const { noise, clamp, step, hex, blend, scale, table } = require('./util');
const { pleat } = require('./face');
// nếp: gợn ngang ở khuỷu và gối, nếp chéo ở eo, loang nhẹ toàn thân; đường ly quần
function folds(L, J, amp = 1, crease = false) {
  const joints = [['upperarm_l', 'lowerarm_l', 'hand_l'], ['thigh_l', 'calf_l', 'foot_l']].map((c) => c.map(J));
  return (c, g) => {
    const x = Math.abs(g.x), p = [x, g.y, g.z];
    let k = (noise(g.x * 2.4, g.y * 2.8, g.z * 2.4) - 0.5) * 0.1;
    for (const [a, m, b] of joints) {
      const d = Math.hypot(...p.map((v, i) => v - m[i])) / 0.75; if (d > 1.6) continue;
      const axis = b.map((v, i) => v - a[i]), len = Math.hypot(...axis), along = p.reduce((s, v, i) => s + ((v - m[i]) * axis[i]) / len, 0);
      k += Math.sin(along * 17 + noise(g.x * 3, g.y * 3, g.z * 3) * 7) * Math.exp(-d * d) * 0.24;
    }
    const w = Math.exp(-(((g.y - L.waist) / 0.6) ** 2)); if (x < 1.7) k += Math.sin(g.y * 13 + x * 6 + noise(g.x * 2, g.y, g.z * 2) * 6) * w * 0.14;
    if (crease && g.y < L.hip - 0.6) {
      const [a, m, b] = joints[1], legX = g.y > m[1] ? table([[m[1], m[0]], [a[1], a[0] - 0.2]], g.y) : table([[b[1], b[0]], [m[1], m[0]]], g.y);
      const d = x - legX; if (g.nz * 1 > 0.3 || g.nz < -0.3) k += 0.18 * Math.exp(-((d / 0.05) ** 2)) - 0.09 * Math.exp(-(((d - 0.11) / 0.08) ** 2));
    }
    scale(c, 1 + k * amp);
  };
}
// đưa màu gần đen lên xám than để còn thấy nếp và khối
const lift = (mul, add) => (c) => { for (let i = 0; i < 3; i++) c[i] = c[i] * mul + add; };
/* Thân áo mở cổ: o = { top, brk (đáy chữ V), v (nửa rộng cổ V), shirt, tie, lapel (bề rộng ve),
   open: bảng [y, nửa rộng] cho phần hở thấy gi-lê, vest: màu } */
function front(o) {
  const shirt = hex(o.shirt), tie = o.tie && hex(o.tie), vest = o.vest && hex(o.vest);
  return (c, g) => {
    const x = Math.abs(g.x); if (g.nz < -0.1 || g.z < 0.1 || x > 1.35 || g.y > o.top + 0.5) return;
    const vw = o.v * clamp((g.y - o.brk) / (o.top - o.brk)) ** 0.85, inV = g.y > o.brk && x < vw + 0.001;
    const open = o.open && g.y <= o.open[o.open.length - 1][0] && g.y >= o.open[0][0] ? table(o.open, g.y) : 0;
    const lw = o.lapel * step(o.brk - 0.05, o.brk + 0.9, g.y), edge = Math.max(vw, open);
    if (inV) {
      for (let i = 0; i < 3; i++) c[i] = shirt[i] * (0.93 + 0.07 * noise(g.x * 30, g.y * 30, 2));
      scale(c, 1 - 0.3 * (1 - step(0, 0.07, vw - x)));
      if (tie) {
        const tw = g.y > o.top - 0.22 ? 0.11 : 0.055 + 0.07 * clamp((o.top - g.y) / (o.top - o.brk));
        if (x < tw) { blend(c, tie, 1); scale(c, 0.85 + 0.3 * step(0.4, 0.6, ((g.x * 9 + g.y * 9) % 1 + 1) % 1) - 0.3 * step(tw - 0.025, tw, x));
          if (Math.abs(g.y - o.top + 0.23) < 0.012) scale(c, 0.5); }
        else scale(c, 1 - 0.25 * (1 - step(0, 0.05, x - tw)));
      } else if (x < 0.02) scale(c, 0.78);
    } else if (vest && x < open) {
      for (let i = 0; i < 3; i++) c[i] = vest[i] * (0.9 + 0.1 * step(0.35, 0.65, ((g.x * 13) % 1 + 1) % 1) * 0.6 + 0.16 * noise(g.x * 8, g.y * 8, 4));
      scale(c, 1 - 0.45 * (1 - step(0, 0.11, open - x)));
      if (Math.abs(g.y - L_pocket(o)) < 0.022 && x > 0.14 && x < 0.34) scale(c, 0.55);
    } else if (x < edge + lw && g.y > o.brk) {
      const d = x - edge, notch = Math.abs(g.y - (o.top - 0.42) - d * 0.8);
      scale(c, 1.3 - 0.12 * step(0, lw, d));
      if (d < 0.035) scale(c, 1.2);
      if (lw - d < 0.05) scale(c, 0.45);
      if (d > lw * 0.45 && notch < 0.03) scale(c, 0.4);
    } else if (edge > 0 && x < edge + 0.3) {
      const d = x - edge; if (d < 0.09) scale(c, 1.1); else if (g.y > o.brk && d < lw + 0.09) scale(c, 0.65);
    }
  };
}
const L_pocket = (o) => o.pocket || -99;
// đường cài chéo của áo hai hàng khuy, nắp túi
function seams(lines) {
  return (c, g) => {
    if (g.z < 0.1) return;
    for (const [x0, y0, x1, y1] of lines) {
      const dx = x1 - x0, dy = y1 - y0, t = clamp(((g.x - x0) * dx + (g.y - y0) * dy) / (dx * dx + dy * dy)), d = Math.hypot(g.x - x0 - dx * t, g.y - y0 - dy * t);
      if (d < 0.025) scale(c, 0.55); else if (d < 0.06) scale(c, 1.18);
    }
  };
}
// dây đeo quần: trước thẳng, sau bắt chéo nhau, chạy qua đỉnh vai xuống tới cạp quần, có khuy
function braces(L, color) {
  const col = hex(color);
  return (c, g) => {
    if (g.y < L.waist - 0.32 || g.y > L.neckY - 0.2 || Math.abs(g.x) > 1.3) return;
    const back = 1 - step(-0.15, 0.35, g.z), h = clamp((g.y - L.waist) / (L.shY + 0.3 - L.waist));
    const at = back * (0.12 + 0.68 * h) + (1 - back) * (0.74 + 0.06 * h), d = Math.abs(Math.abs(g.x) - at);
    if (d < 0.17 && d >= 0.105) scale(c, 0.72);
    if (d >= 0.105) return;
    blend(c, col, 1); scale(c, 0.85 + 0.3 * noise(g.x * 25, g.y * 25, 8) - 0.25 * step(0.07, 0.105, d));
    if (Math.hypot(d, g.y - L.waist + 0.16) < 0.065) blend(c, [176, 150, 105], 1);
  };
}
// vạch cấp bậc: hai vòng vàng quanh cổ tay áo
function stripes(J, color) {
  const col = hex(color), arms = ['l', 'r'].map((s) => [J('lowerarm_' + s), J('hand_' + s)]);
  return (c, g) => {
    const p = [g.x, g.y, g.z], [a, b] = arms[g.x > 0 ? 0 : 1], d = b.map((v, i) => v - a[i]), len = d.reduce((s, v) => s + v * v, 0);
    const k = p.reduce((s, v, i) => s + (v - a[i]) * d[i], 0) / len; if (k < 0.68 || k > 0.9) return;
    if (Math.hypot(...p.map((v, i) => v - a[i] - d[i] * k)) > 0.75) return;
    if ((k > 0.715 && k < 0.755) || (k > 0.79 && k < 0.83)) { for (let i = 0; i < 3; i++) c[i] = col[i] * (0.9 + 0.2 * noise(g.x * 30, g.y * 30, g.z * 30)); }
  };
}
// quần/váy khác màu áo: sơn lại phần thân dưới (|x| nhỏ để không lem xuống tay đang buông chéo), giữ độ sáng tối của vải
const lower = (y, color) => { const col = hex(color); return (c, g) => {
  if (g.y > y || Math.abs(g.x) > 2.9 || (Math.abs(g.x) > 1.9 && g.y > y - 1.6)) return; const k = clamp((c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 190, 0.55, 1.35);
  for (let i = 0; i < 3; i++) c[i] = col[i] * k; }; };
// gân áo len: sọc dọc mảnh trên thân, gấu bo
const rib = (hem) => (c, g) => { if (g.y > hem - 0.3 && g.y < hem) scale(c, 0.75); else scale(c, 0.93 + 0.14 * step(0.3, 0.7, ((g.x * 9 + g.z * 3) % 1 + 1) % 1)); };
// quần lửng trên gối + tất dài sẫm (bé trai 1912)
const stockings = (L, color) => { const col = hex(color), knee = L.knee + 0.15; return (c, g) => {
  if (g.y > knee || Math.abs(g.x) > 2.5) return; if (g.y > knee - 0.13) { scale(c, 0.6); return; }
  const k = 0.9 + 0.2 * step(0.35, 0.65, ((g.x * 14) % 1 + 1) % 1); for (let i = 0; i < 3; i++) c[i] = col[i] * k; }; };
const pleatShade = (L, info) => (c, g) => {
  const h = clamp((L.waist - g.y) / (L.waist - info.hem));
  scale(c, 1 + 0.34 * Math.pow(h, 0.6) * pleat(g.x, g.z, info.cz) + 0.1 * (noise(g.x * 3, g.y * 1.2, g.z * 3) - 0.5));
  if (g.y < info.hem + 0.22) scale(c, g.y < info.hem + 0.14 ? 0.7 : 1.25);
};
// ren: ô hoa nhỏ sáng trên nền áo (nhân màu nền nên đổi biến thể màu vẫn cùng tông)
const laceAt = (c, g, k) => { const a = Math.sin(g.x * 19) * Math.sin(g.y * 19) + Math.sin((g.x + g.z) * 11) * Math.sin((g.y - g.z) * 11);
  scale(c, 1 + k * (0.22 + 0.34 * step(0.15, 0.75, a))); };
const trim = (c, d, w = 0.045) => { if (Math.abs(d) < w) { scale(c, 1.75); c[0] += 26; c[1] += 22; c[2] += 14; } };
// đầm dạ tiệc 1912: vai + tay phủ ren, viền cổ vuông, thắt lưng lụa cao trên eo
const gown = (L) => (c, g) => {
  const x = Math.abs(g.x), top = L.shY - 0.75 - 0.35 * clamp(1 - x / 0.9);
  if (g.y > top || x > 1.75) { laceAt(c, g, 1); if (x <= 1.75) trim(c, g.y - top); return; }
  const lo = L.waist + 0.05, hi = L.waist + 0.72;
  if (g.y > lo && g.y < hi) { scale(c, 0.55 + 0.12 * Math.sin((g.y - lo) * 26)); trim(c, g.y - hi); }
};
// lớp voan ren phủ từ eo tới quá gối, gấu lượn sóng có viền
const overskirt = (L) => (c, g) => {
  const edge = L.knee - 0.5 + 0.28 * Math.abs(Math.sin(Math.atan2(g.x, g.z + 0.1) * 7));
  if (g.y > edge) { laceAt(c, g, 0.55); trim(c, g.y - edge - 0.04, 0.06); } else if (g.y > edge - 0.2) scale(c, 0.7);
};
module.exports = { gown, overskirt, lower, rib, stockings, folds, lift, front, seams, braces, stripes, pleatShade };
