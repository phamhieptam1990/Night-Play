/* rb-mine-cube.js - hình tĩnh isometric của một trạng thái 54 ô (khối của em, ảnh khoe): ba mặt trên/trước/phải + mặt đáy tách rời bên dưới (thấy tầng trắng).
 * Không WebGL. API: cubePolys(state, colors) -> [{pts:[[x,y]×4], fill}] · cubeSvg(state, colors, label) · drawCube(ctx, state, colors, cx, cy, unit) · VIEW. */
const C = Math.sqrt(3) / 2;
const P = (x, y, z) => [(x - z) * C, (x + z) * 0.5 - y];
export const VIEW = { x: -2.75, y: -3.15, w: 5.5, h: 7.7 };
const FACES = [
  [0, (r, c) => [[c, 3, r], [c + 1, 3, r], [c + 1, 3, r + 1], [c, 3, r + 1]], 1],                     // U
  [18, (r, c) => [[c, 3 - r, 3], [c + 1, 3 - r, 3], [c + 1, 2 - r, 3], [c, 2 - r, 3]], 0.86],          // F
  [9, (r, c) => [[3, 3 - r, 3 - c], [3, 3 - r, 2 - c], [3, 2 - r, 2 - c], [3, 2 - r, 3 - c]], 0.72],   // R
  [27, (r, c) => [[c, -1.4, 3 - r], [c + 1, -1.4, 3 - r], [c + 1, -1.4, 2 - r], [c, -1.4, 2 - r]], 1]  // D (tách xuống dưới)
];
const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

export function cubePolys(state, colors) {
  const out = [];
  FACES.forEach(([base, quad, k]) => {
    for (let i = 0; i < 9; i++) {
      const pts = quad(Math.floor(i / 3), i % 3).map((v) => P(v[0], v[1], v[2]));
      const mx = (pts[0][0] + pts[2][0]) / 2, my = (pts[0][1] + pts[2][1]) / 2;
      out.push({ pts: pts.map((p) => [mx + (p[0] - mx) * 0.9, my + (p[1] - my) * 0.9]), fill: shade(colors[state[base + i]], k) });
    }
  });
  return out;
}
export function cubeSvg(state, colors, label) {
  const f = (n) => +n.toFixed(3);
  return '<svg viewBox="' + [VIEW.x, VIEW.y, VIEW.w, VIEW.h].join(' ') + '" role="img" aria-label="' + label + '">' + cubePolys(state, colors).map((p) => '<path d="M' +
    p.pts.map((q) => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z" fill="' + p.fill + '" stroke="' + p.fill + '" stroke-width=".09" stroke-linejoin="round"/>').join('') + '</svg>';
}
export function drawCube(ctx, state, colors, cx, cy, unit) {   // (cx, cy) = tâm khung VIEW
  const ox = cx - (VIEW.x + VIEW.w / 2) * unit, oy = cy - (VIEW.y + VIEW.h / 2) * unit;
  ctx.lineJoin = 'round'; ctx.lineWidth = unit * 0.09;
  cubePolys(state, colors).forEach((p) => {
    ctx.beginPath(); p.pts.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](ox + q[0] * unit, oy + q[1] * unit)); ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = p.fill; ctx.fill(); ctx.stroke();
  });
}
