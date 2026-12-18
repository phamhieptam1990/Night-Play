// Dữ liệu 10 vật thể hero isometric (mặc định + 9 linh vật). Mỗi vật thể: id, màu gốc (đúng bảng §2 NGOAINGU-PERSONA-NEON.md),
// sr = bán kính bóng tiếp xúc, build(g) vẽ từ SAU ra TRƯỚC (x+y nhỏ trước) bằng bộ dựng của iso-geom.js. Không có mặt/mắt.
'use strict';
const { P, f } = require('./iso-geom');
const star = (cx, cz, R, r) => Array.from({ length: 10 }, (_, i) => {
  const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; return [cx + rr * Math.cos(a), cz + rr * Math.sin(a)]; });
// Cung quai/quai tai nghe: dải vòm trong mặt phẳng x-z
const arch = (cz, R, r, zb) => {
  const o = [[-R, zb]], n = 9;
  for (let i = 0; i <= n; i++) { const a = Math.PI - Math.PI * i / n; o.push([R * Math.cos(a), cz + R * Math.sin(a)]); }
  o.push([R, zb], [r, zb]);
  for (let i = n; i >= 0; i--) { const a = Math.PI - Math.PI * i / n; o.push([r * Math.cos(a), cz + r * Math.sin(a)]); }
  o.push([-r, zb]);
  return o.reverse();
};
const drop = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0,-10 C5,-3 7,0 7,4 A7,7 0 0 1 -7,4 C-7,0 -5,-3 0,-10Z" ` +
  `style="fill:var(--cy,#5ff3ff)" fill-opacity=".92"/><path d="M-3,2 C-3,5 -2,6 0,7" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/></g>`;
const steam = (x, y, h) => `<path class="pn-iso-steam" d="M${x},${y} c-7,-${h * .25} 7,-${h * .5} 0,-${h * .75} c-4,-${h * .12} -3,-${h * .2} 0,-${h * .25}" ` +
  `fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4.5" stroke-linecap="round"/>`;

module.exports = [
  { id: 'default', k: 1.12, nx: '#5ff3ff', nk: '#10183a', sr: 22, build(g) {            // Mực Tí: bong bóng thoại + sóng âm
    g.cyl(0, 0, 27, 0, 7, 'wh');
    g.slab([[[-28, 36], [-8, 36], [-30, 14]]], 4, 12, 'nx', { edge: false });   // đuôi bong bóng
    g.slab([g.rrect(-38, 28, 38, 88, 16)], 4, 12, 'nx');
    [[-21, 12], [-10.5, 24], [0, 36], [10.5, 22], [21, 12]].forEach(([x, h]) => g.fdec(g.rrect(x - 3.4, 58 - h / 2, x + 3.4, 58 + h / 2, 3.4), 4.3, 'w', .95));
  } },
  { id: 'buddy', k: 1.08, nx: '#b39bff', nk: '#25173f', sr: 26, build(g) {               // Bubi: tai nghe
    g.slab([arch(58, 38, 23, 28)], 4, 8, 'wh');
    g.slab([g.rrect(-50, 0, -21, 46, 11)], 12, 16, 'nx');
    g.slab([g.rrect(21, 0, 50, 46, 11)], 12, 16, 'nx');
    g.fdec(g.rrect(-44, 8, -27, 38, 8), 12.2, 'k', .55); g.fdec(g.rrect(27, 8, 44, 38, 8), 12.2, 'k', .55);
  } },
  { id: 'cafe-order', k: 1.08, nx: '#ffa877', nk: '#5a1a3a', sr: 28, build(g) {           // Sunny: ly cà phê có khói
    g.slab([g.circ(45, 29, 14, 18), g.circ(45, 29, 7.5, 18)], 3, 6, 'nx', { edge: false });
    g.cyl(0, 0, 36, 0, 5, 'wh');
    g.cyl(0, 0, 21, 5, 52, 'nx', { rt: 26, hole: 'k' });
    g.raw(steam(P(-8, -6, 52)[0] - 2, P(-8, -6, 52)[1] - 10, 44)); g.raw(steam(P(10, 4, 52)[0], P(10, 4, 52)[1] - 14, 34));
  } },
  { id: 'new-friend', k: 1.05, nx: '#b5ec6a', nk: '#6a1c40', sr: 24, build(g) {            // Quinn: thẻ tên + ngôi sao
    g.cyl(0, 0, 20, 0, 5, 'wh');
    g.slab([g.rrect(-5, 74, 5, 92, 2)], 3, 3, 'nx', { edge: false });
    g.slab([g.rrect(-8, 64, 8, 77, 3)], 4, 6, 'wh', { edge: false });
    g.slab([g.rrect(-44, 8, 44, 66, 10)], 4, 8, 'wh');
    g.fdec(g.rrect(-4, 68, 4, 73, 2), 6.2, 'k', .45);
    g.fdec(g.circ(-24, 37, 13, 22), 4.2, 'nx'); g.fdec(g.circ(-24, 41, 5, 14), 4.3, 'w', .85); g.fdec(g.rrect(-33, 26, -15, 33, [7, 7, 2, 2]), 4.3, 'w', .85);
    g.fdec(g.rrect(-4, 45, 34, 51, 3), 4.2, 'k', .5); g.fdec(g.rrect(-4, 31, 18, 36, 2.5), 4.2, 'k', .35);
    g.slab([star(30, 21, 14, 6.2)], 9, 4, 'nx');
  } },
  { id: 'lost-toy', k: 1.3, nx: '#f59be3', nk: '#3e1450', sr: 26, build(g) {              // Momo: khối đồ chơi xếp chồng
    g.box(-33, -13, 0, -7, 13, 26, 'nx'); g.box(-5, -13, 0, 21, 13, 26, 'wh');
    g.fdec(g.circ(-20, 13, 7.5, 18), 13.2, 'w', .9); g.fdec([[3, 5], [15, 5], [9, 20]], 13.2, 'nx', .85);
    g.box(-20, -13, 26, 6, 13, 52, 'cy');
    g.fdec(star(-7, 39, 8, 3.6), 13.2, 'w', .9);
    g.sph(26, 28, 11, 11, 'nx');
  } },
  { id: 'shop-clothes', k: 1.12, nx: '#5fe8d4', nk: '#063f46', sr: 26, build(g) {            // Vivi: túi mua sắm
    g.slab([arch(70, 15, 10, 62)], -6, 4, 'wh', { edge: false });
    g.box(-25, -15, 0, 25, 15, 66, 'nx');
    g.box(-25.4, -15.4, 56, 25.4, 15.4, 66, 'nx', { hl: false });
    g.slab([arch(70, 15, 10, 64)], 9, 4, 'wh');
    g.fdec(g.circ(0, 34, 11, 22), 15.2, 'w', .92); g.fdec(g.circ(0, 34, 5.5, 18), 15.3, 'nx');
    g.fdec(g.rrect(-25, 10, 25, 16, 0), 15.2, 'w', .3);
  } },
  { id: 'ask-way', k: 1.22, nx: '#86b0ff', nk: '#1c1858', sr: 24, build(g) {                // Zippy: bản đồ gấp + ghim
    g.box(-40, -25, 0, -13, 25, 4, 'wh', { hl: false }); g.box(-13, -25, 0, 14, 25, 4, 'wh', { hl: false, tint: ['x', .2] });
    g.box(14, -25, 0, 41, 25, 4, 'wh', { hl: false });
    g.pdec([[-42, 8], [-14, 14], [14, -2], [42, 6], [42, 12], [14, 4], [-14, 20], [-42, 14]], 4.1, 'cy', .55);
    g.line3([[-36, -18, 4.2], [-14, -8, 4.2], [8, -14, 4.2], [30, 14, 4.2], [38, 20, 4.2]], 'nx', 2.6, .9, '6 5');
    g.pdec(g.circ(4, 4, 15, 22), 4.2, 'k', .4);
    g.cyl(4, 4, 1.6, 4, 68, 'nx', { rt: 13, edge: false });
    g.sph(4, 4, 76, 19, 'nx'); g.dot(4, 4, 76, 6.5, 'wh', 1, -1, 1);
  } },
  { id: 'pet-shop', k: 1.3, nx: '#ff7a9c', nk: '#5a1626', sr: 26, build(g) {               // Jojo: bát thức ăn + khúc xương
    g.cyl(-6, -14, 15, 0, 26, 'nx', { rt: 30, hole: '#c26a4e' });
    const pel = [];
    for (let i = 0; i < 8; i++) pel.push([-6 + 17 * Math.cos(i * .785 + .3), -14 + 17 * Math.sin(i * .785 + .3), 29]);
    for (let i = 0; i < 4; i++) pel.push([-6 + 7 * Math.cos(i * 1.57), -14 + 7 * Math.sin(i * 1.57), 36]);
    pel.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach((p, i) => g.sph(p[0], p[1], p[2], 8, ['#ffc15c', '#f3a14a', '#ffd98a'][i % 3]));
    g.cyl(-18, 22, 6.5, 0, 8, 'wh'); g.cyl(-18, 34, 6.5, 0, 8, 'wh');
    g.box(-18, 24, 0, 18, 32, 8, 'wh', { hl: false });
    g.cyl(18, 22, 6.5, 0, 8, 'wh'); g.cyl(18, 34, 6.5, 0, 8, 'wh');
  } },
  { id: 'school-lunch', k: 1.3, nx: '#7fe57a', nk: '#1a1656', sr: 38, build(g) {             // Cocoa: hộp cơm bento
    g.box(-40, -25, 0, 40, 25, 34, 'nx');
    g.pdec([[-35, -20], [4, -20], [4, 20], [-35, 20]], 34.1, 'k', .78);
    g.pdec([[9, -20], [35, -20], [35, -2], [9, -2]], 34.1, 'k', .78); g.pdec([[9, 2], [35, 2], [35, 20], [9, 20]], 34.1, 'k', .78);
    g.cyl(-15, 0, 15, 34, 42, 'wh', { rt: 13 });
    g.sph(22, -11, 42, 9, 'cy'); g.cyl(22, 11, 8, 34, 40, '#ffd36e', { rt: 7 });
    g.box(-34, 31, 0, 34, 33.5, 3, 'wh', { hl: false, edge: false }); g.box(-31, 36, 0, 37, 38.5, 3, 'wh', { hl: false, edge: false });
  } },
  { id: 'rainy-day', k: 1.05, nx: '#ffd76e', nk: '#5b1f52', sr: 22, build(g) {               // Misty: ô + giọt mưa
    g.pdec(g.circ(0, 0, 40, 30), 0.1, 'cy', .22); g.pdec(g.circ(0, 0, 27, 30), 0.1, 'cy', .2);
    g.cyl(0, 0, 2.2, 0, 44, 'wh', { edge: false });
    g.dome(0, 0, 44, 40, 40, 10, ['nx', 'wh']);
    g.cyl(0, 0, 2, 78, 88, 'wh', { edge: false });
    g.raw(drop(182, 84, 1)); g.raw(drop(56, 106, .85)); g.raw(drop(176, 142, .75)); g.raw(drop(66, 60, .65));
  } },
  { id: 'cyber-fox', k: 1.12, nx: '#4cb2fa', nk: '#122d3f', sr: 30, build(g) {              // Cyber Fox: chip có mạch phát sáng (Tin học 10)
    const pin = [-22, -7, 8, 23];
    pin.forEach((v) => { g.box(v - 3, -43, 3, v + 3, -33, 8, 'wh', { hl: false }); g.box(-43, v - 3, 3, -33, v + 3, 8, 'wh', { hl: false }); });
    g.box(-34, -34, 0, 34, 34, 14, 'nk');
    pin.forEach((v) => { g.box(v - 3, 33, 3, v + 3, 43, 8, 'wh', { hl: false }); g.box(33, v - 3, 3, 43, v + 3, 8, 'wh', { hl: false }); });
    g.pdec([[-30, -30], [30, -30], [30, 30], [-30, 30]], 14.1, 'k', .35);
    g.line3([[-30, -22, 14.2], [-22, -22, 14.2], [-22, -12, 14.2], [-12, -12, 14.2]], 'cy', 2, .9);
    g.line3([[30, 22, 14.2], [22, 22, 14.2], [22, 12, 14.2], [12, 12, 14.2]], 'cy', 2, .9);
    g.line3([[-22, 30, 14.2], [-22, 20, 14.2], [-12, 20, 14.2], [-12, 12, 14.2]], 'nx', 2, .85);
    g.line3([[22, -30, 14.2], [22, -20, 14.2], [12, -20, 14.2], [12, -12, 14.2]], 'nx', 2, .85);
    g.box(-20, -20, 14, 20, 20, 24, 'nx');
    g.pdec([[-11, 8], [-11, -9], [-3, 0]], 24.1, 'wh', .95); g.pdec([[11, 8], [11, -9], [3, 0]], 24.1, 'wh', .95);   // hai tai cáo trên con chip
    g.pdec([[-9, 11], [9, 11], [0, 14]], 24.1, 'k', .5);
  } },
];
