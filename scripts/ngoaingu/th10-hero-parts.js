// Kho hình cơ bản cho hero Tin học (dùng lại để ghép cảnh). Mỗi hàm nhận bộ dựng g của iso-geom.js; trục +x xuống-phải, +y xuống-trái, z lên.
// Vẽ từ SAU ra TRƯỚC (x+y nhỏ trước). Màu role: nx (accent), wh, nk, cy, k, hoặc mã màu.
'use strict';
const T = Math.PI / 180;
const ln = (g, x, y, z, rows, y0) => rows.forEach(([a, b, c, col, op], i) => g.fdec(g.rrect(x + a, z - 8 - i * 7, x + b, z - 3 - i * 7, 2), y0, col || 'cy', op || .85));
const P = {
  // Màn hình: tâm x, mặt trước tại y, rộng w, cao h, đáy cao z0; rows = các dòng "code" [x0,x1,..]
  mon(g, x, y, w, h, rows, z0 = 12) {
    g.box(x - 15, y - 12, 0, x + 15, y + 2, 4, 'wh', { hl: false }); g.box(x - 5, y - 8, 4, x + 5, y - 2, z0 + 2, 'wh', { hl: false });
    g.slab([g.rrect(x - w / 2, z0, x + w / 2, z0 + h, 6)], y, 8, 'nk');
    g.fdec(g.rrect(x - w / 2 + 4, z0 + 4, x + w / 2 - 4, z0 + h - 4, 3), y + .3, 'k', .8);
    if (rows) ln(g, x, y + .4, z0 + h - 2, rows, y + .4);
  },
  // Cửa sổ đứng (không chân đế): tâm x, mặt trước y, đáy z0
  win(g, x, y, w, h, z0, rows, bar = 'nx') {
    g.slab([g.rrect(x - w / 2, z0, x + w / 2, z0 + h, 6)], y, 7, 'nk');
    g.fdec(g.rrect(x - w / 2 + 3, z0 + 3, x + w / 2 - 3, z0 + h - 11, 3), y + .3, 'k', .82);
    g.fdec(g.rrect(x - w / 2 + 3, z0 + h - 9, x + w / 2 - 3, z0 + h - 3, 2), y + .3, bar, .95);
    [0, 1, 2].forEach((i) => g.fdec(g.circ(x - w / 2 + 8 + i * 6, z0 + h - 6, 1.6, 8), y + .4, 'w', .9));
    if (rows) ln(g, x, y + .4, z0 + h - 10, rows, y + .4);
  },
  chip(g, x, y, s, z0 = 0) {
    g.box(x - s, y - s, z0, x + s, y + s, z0 + 10, 'nk'); g.pdec([[x - s + 4, y - s + 4], [x + s - 4, y - s + 4], [x + s - 4, y + s - 4], [x - s + 4, y + s - 4]], z0 + 10.1, 'k', .35);
    g.box(x - s * .5, y - s * .5, z0 + 10, x + s * .5, y + s * .5, z0 + 18, 'nx');
  },
  bulb(g, x, y, z, r) {
    g.cyl(x, y, r * .5, z, z + 10, 'wh'); g.cyl(x, y, r * .35, z + 10, z + 14, 'nk', { edge: false });
    g.sph(x, y, z + 14 + r, r, 'nx'); g.dot(x, y, z + 14 + r, r * .4, 'wh', .8, -r * .2, -r * .25);
  },
  disks(g, x, y, r, n, z0 = 0, col = ['nx', 'wh']) { for (let i = 0; i < n; i++) g.cyl(x, y, r, z0 + i * 13, z0 + i * 13 + 10, col[i % col.length]); },
  cloud(g, x, y, z, s, role = 'wh') {
    g.cyl(x, y, 14 * s, z, z + 10 * s, role); g.sph(x - 12 * s, y, z + 14 * s, 11 * s, role); g.sph(x + 10 * s, y + 4, z + 15 * s, 13 * s, role); g.sph(x, y - 2, z + 22 * s, 11 * s, role);
  },
  shield(g, x, y, z, s, role = 'nx') {
    const p = [[-36, 84], [0, 90], [36, 84], [34, 50], [0, 16], [-34, 50]].map(([a, b]) => [x + a * s, z + (b - 16) * s]);
    g.slab([p], y, 9, role); g.fdec(p.map(([a, b]) => [x + (a - x) * .75, z + (b - z) * .75 + 4]), y + .3, 'w', .22);
  },
  lock(g, x, y, z, s, role = 'wh') {
    const arc = []; for (let i = 0; i <= 10; i++) { const a = 180 - 18 * i; arc.push([x + 9 * s * Math.cos(a * T), z + 22 * s + 10 * s * Math.sin(a * T)]); }
    g.slab([arc.concat(arc.slice().reverse().map(([a, b]) => [x + (a - x) * .62, z + 22 * s + (b - z - 22 * s) * .62]))], y - 3, 4, 'wh', { edge: false });
    g.slab([g.rrect(x - 15 * s, z, x + 15 * s, z + 24 * s, 4)], y, 9, role);
    g.fdec(g.circ(x, z + 14 * s, 3.4 * s, 12), y + .3, 'k', .9); g.fdec(g.rrect(x - 1.3 * s, z + 7 * s, x + 1.3 * s, z + 14 * s, 1), y + .3, 'k', .9);
  },
  doc(g, x, y, z, w, h, role = 'wh', rows = 4) {
    g.slab([g.rrect(x - w / 2, z, x + w / 2, z + h, 4)], y, 4, role);
    for (let i = 0; i < rows; i++) g.fdec(g.rrect(x - w / 2 + 5, z + h - 10 - i * 8, x + w / 2 - 5 - (i % 2) * 8, z + h - 6 - i * 8, 1.6), y + .3, i ? 'k' : 'nx', i ? .5 : .9);
  },
  gear(g, x, y, z0, z1, R, role = 'nx', n = 8) {
    const ring = []; for (let i = 0; i < n * 4; i++) { const a = i * 90 / n * T, r = Math.floor((i + 0) / 2) % 2 ? R : R * .78; ring.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
    g.ext(ring, z0, z1, role); g.pdec(g.circ(x, y, R * .3, 14), z1 + .1, 'k', .8);
  },
  star(g, x, y, z, R, role = 'nx') {
    const p = Array.from({ length: 10 }, (_, i) => { const a = 90 * T + i * 36 * T, r = i % 2 ? R * .45 : R; return [x + r * Math.cos(a), z + r * Math.sin(a)]; });
    g.slab([p], y, 5, role);
  },
  arrow(g, x0, y0, x1, y1, z, c = 'cy', w = 3) {
    g.line3([[x0, y0, z], [x1, y1, z]], c, w, .95); const a = Math.atan2(y1 - y0, x1 - x0), h = 6;
    g.line3([[x1 - h * Math.cos(a - .5), y1 - h * Math.sin(a - .5), z], [x1, y1, z], [x1 - h * Math.cos(a + .5), y1 - h * Math.sin(a + .5), z]], c, w, .95);
  },
  ring3(g, x, y, z, r, a0, a1, c = 'cy', w = 3, arrowHead = true) {
    const pts = []; for (let a = a0; a <= a1; a += 10) pts.push([x + r * Math.cos(a * T), y + r * Math.sin(a * T), z]);
    g.line3(pts, c, w, .95);
    if (arrowHead) { const e = a1 * T, tx = -Math.sin(e), ty = Math.cos(e), ex = x + r * Math.cos(e), ey = y + r * Math.sin(e);
      g.line3([[ex - tx * 7 + Math.cos(e) * 5, ey - ty * 7 + Math.sin(e) * 5, z], [ex + tx * 4, ey + ty * 4, z], [ex - tx * 7 - Math.cos(e) * 5, ey - ty * 7 - Math.sin(e) * 5, z]], c, w, .95); }
  },
  wifi(g, x, y, z, r0 = 10) { [0, 1, 2].forEach((i) => { const r = r0 + i * 9, p = []; for (let a = 40; a <= 140; a += 10) p.push([x + r * Math.cos(a * T), y, z + r * Math.sin(a * T)]); g.line3(p, i % 2 ? 'nx' : 'cy', 3, .95); }); },
  // Ô chữ đứng (kiểu quân chữ): tâm x, mặt trước y, rộng 14 cao 18, glyph 0-4 là nét trang trí
  tile(g, x, y, role = 'wh', glyph = 0, z = 0) {
    g.slab([g.rrect(x - 7, z, x + 7, z + 18, 3)], y, 8, role);
    const k = ['k', .75];
    [[[x - 3, z + 4, x + 3, z + 14]], [[x - 3, z + 4, x - 1, z + 14], [x + 1, z + 4, x + 3, z + 9]], [[x - 3, z + 12, x + 3, z + 14], [x - 3, z + 4, x + 3, z + 6]],
      [[x - 3, z + 4, x + 3, z + 6], [x - 1, z + 4, x + 1, z + 14]], [[x - 3, z + 4, x - 1, z + 14], [x + 1, z + 4, x + 3, z + 14]]][glyph % 5]
      .forEach(([a, b, c, d]) => g.fdec(g.rrect(a, b, c, d, 1), y + .3, k[0], k[1]));
  },
  // Dãy ô có khay đỡ
  tray(g, x0, x1, y, h = 3) { g.box(x0, y - 18, -3, x1, y + 18, 0, 'nk'); g.box(x0 + 2, y - 16, 0, x1 - 2, y + 16, h, 'nk', { hl: false, edge: false }); },
  keys(g, x0, y0, x1, y1, z, nx, ny) {
    const dx = (x1 - x0) / nx, dy = (y1 - y0) / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g.box(x0 + i * dx + 1, y0 + j * dy + 1, z, x0 + (i + 1) * dx - 1, y0 + (j + 1) * dy - 1, z + 3, (i + j) % 5 === 0 ? 'nx' : 'wh', { hl: false, edge: false });
  },
};
module.exports = P;
