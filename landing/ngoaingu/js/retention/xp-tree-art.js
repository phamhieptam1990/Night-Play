/* Hình 6 giai đoạn của "Rạn san hô" (cây tiến độ theo XP), vẽ bằng SVG thuần (path/circle/ellipse + gradient, KHÔNG filter/bitmap), phong cách đồ chơi mềm của Mực Tí:
   không viền đen, tô gradient 2 điểm dừng + vệt sáng trắng. viewBox 120×120. art(stage 0..5) trả chuỗi SVG; id gradient có tiền tố "xt" + giai đoạn (tránh trùng khi nhiều hình trên một trang). */
const g = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const sand = (id) => `<ellipse cx="60" cy="104" rx="46" ry="9" fill="url(#${id}s)"/>`;
const hi = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".55"/>`;
const blade = (x, h, w, id, lean) => `<path d="M${x} 102 C${x - w + lean} ${102 - h * 0.4} ${x + w + lean} ${102 - h * 0.7} ${x + lean} ${102 - h} C${x + w * 0.2 + lean} ${102 - h * 0.6} ${x - w * 0.3} ${102 - h * 0.3} ${x + w * 0.9} 102Z" fill="url(#${id}w)"/>`;
const bubble = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".5"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.3}" fill="#fff" opacity=".9"/>`;
const branch = (x, y, len, ang, id) => {
  const dx = Math.sin(ang) * len, dy = Math.cos(ang) * len;
  return `<path d="M${x} ${y} L${(x + dx).toFixed(1)} ${(y - dy).toFixed(1)}" stroke="url(#${id}c)" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="${(x + dx).toFixed(1)}" cy="${(y - dy).toFixed(1)}" r="6.5" fill="url(#${id}c)"/>${hi((x + dx - 2).toFixed(1), (y - dy - 2.5).toFixed(1), 2.4, 1.6)}`;
};
const coral = (id, big) => {
  const parts = [branch(60, 100, 42, 0, id), branch(60, 86, 26, -0.9, id), branch(60, 78, 28, 0.9, id)];
  if (big) parts.push(branch(60, 96, 30, -0.45, id), branch(60, 94, 30, 0.45, id), branch(46, 96, 20, -1.1, id), branch(74, 96, 20, 1.1, id));
  return `<path d="M50 104 Q60 80 70 104Z" fill="url(#${id}c)"/>` + parts.join("");
};
const fish = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="#ffb74d"/><path d="M${x + 7} ${y} l7 -5 v10Z" fill="#ff9800"/><circle cx="${x - 3.5}" cy="${y - 1}" r="1.5" fill="#4a2a00"/>`;
const octo = (x, y) => `<g><path d="M${x - 11} ${y + 6} q-3 9 -9 10 M${x - 4} ${y + 8} q-1 9 -5 12 M${x + 4} ${y + 8} q1 9 5 12 M${x + 11} ${y + 6} q3 9 9 10" stroke="#7c4dff" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="${x}" cy="${y}" r="13" fill="url(#xt5o)"/>${hi(x - 4, y - 6, 5, 3)}<circle cx="${x - 5}" cy="${y + 1}" r="2.4" fill="#2a1a5e"/><circle cx="${x + 5}" cy="${y + 1}" r="2.4" fill="#2a1a5e"/><circle cx="${x - 4.3}" cy="${y + 0.2}" r=".8" fill="#fff"/><circle cx="${x + 5.7}" cy="${y + 0.2}" r=".8" fill="#fff"/><ellipse cx="${x - 9}" cy="${y + 5}" rx="2.6" ry="1.6" fill="#ff8ab3" opacity=".7"/><ellipse cx="${x + 9}" cy="${y + 5}" rx="2.6" ry="1.6" fill="#ff8ab3" opacity=".7"/></g>`;
const star = (x, y, s) => `<path d="M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3}Z" fill="#fff59d" opacity=".95"/>`;
export function art(stage) {
  const k = Math.max(0, Math.min(5, stage | 0)), id = "xt" + k;
  const defs = g(id + "s", "#f3d9a4", "#d9b774") + g(id + "w", "#6fe3a1", "#1fae6b") + g(id + "c", "#ff9ec2", "#ec5f93") + (k === 5 ? `<radialGradient id="xt5o" cx=".4" cy=".35"><stop offset="0" stop-color="#b79bff"/><stop offset="1" stop-color="#7c4dff"/></radialGradient>` : "") + (k === 0 ? g("xt0e", "#fff3d6", "#f2c98a") : "");
  let b = sand(id);
  if (k === 0) b += `<ellipse cx="60" cy="86" rx="17" ry="21" fill="url(#xt0e)"/>${hi(54, 76, 5, 8)}<path d="M52 82 q8 -7 16 0" stroke="#e0a964" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`;
  if (k === 1) b += blade(54, 26, 4, id, -2) + blade(66, 20, 3.5, id, 3) + bubble(76, 70, 4);
  if (k === 2) b += blade(44, 40, 5, id, -3) + blade(58, 52, 5.5, id, 2) + blade(72, 44, 5, id, 4) + blade(84, 28, 4, id, -2) + bubble(36, 58, 4) + bubble(92, 50, 3);
  if (k === 3) b += blade(36, 30, 4.5, id, -2) + blade(86, 34, 4.5, id, 3) + coral(id, false) + bubble(34, 60, 4);
  if (k === 4) b += blade(30, 40, 5, id, -3) + blade(90, 38, 5, id, 3) + coral(id, true) + fish(30, 52) + bubble(94, 56, 4);
  if (k === 5) b += blade(24, 44, 5, id, -3) + blade(96, 44, 5, id, 3) + blade(34, 30, 4, id, 2) + coral(id, true) + octo(96, 78) + fish(26, 44) + star(20, 22, 5) + star(100, 20, 6) + star(64, 14, 4);
  return `<svg viewBox="0 0 120 120" class="xt-art" role="img" aria-hidden="true" focusable="false"><defs>${defs}</defs>${b}</svg>`;
}
