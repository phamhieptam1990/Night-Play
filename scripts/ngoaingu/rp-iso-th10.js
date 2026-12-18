// Vật thể hero isometric của 5 bạn Tin học 10 (sau Bit): Lưới = router, Hộ Pháp = khiên + ổ khoá, Hoạ Sĩ = bảng màu + cây bút, Pi = màn hình dòng lệnh, La Bàn = la bàn.
// Cùng quy ước iso-objects.js (bộ dựng g của iso-geom.js). Màu gốc khớp --nx/--nk trong css/persona-neon.css.
'use strict';
const arc = (r, z0, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [r * Math.cos(a), 0, z0 + r * Math.sin(a)]; });
module.exports = [
  { id: 'mang', k: 1.05, nx: '#cd42f0', nk: '#380a45', sr: 32, build(g) {                          // Lưới: router phát sóng
    g.box(-38, -16, 0, 38, 16, 12, 'wh');
    g.box(-34, -4, 12, -28, 2, 48, 'nx', { hl: false }); g.box(28, -4, 12, 34, 2, 48, 'nx', { hl: false });
    [-24, -12, 0, 12].forEach((x, i) => g.fdec(g.rrect(x - 3.4, 4, x + 3.4, 8, 2), 16.2, i % 2 ? 'cy' : 'nx'));
    g.fdec(g.rrect(18, 3, 34, 9, 3), 16.2, 'k', .5);
    g.line3(arc(16, 58, 30, 150), 'cy', 3, .95); g.line3(arc(27, 58, 35, 145), 'nx', 3, .9); g.line3(arc(38, 58, 38, 142), 'cy', 2.6, .6);
    g.sph(0, 0, 60, 4.6, 'nx');
  } },
  { id: 'ho-phap', k: 1.05, nx: '#f5493d', nk: '#450e0b', sr: 30, build(g) {                      // Hộ Pháp: khiên + ổ khoá
    g.box(-26, -8, 0, 26, 10, 8, 'wh');
    g.slab([[[-36, 84], [0, 90], [36, 84], [34, 50], [0, 16], [-34, 50]]], 4, 10, 'nx');
    g.fdec([[-27, 78], [0, 83], [27, 78], [26, 52], [0, 27], [-26, 52]], 4.3, 'w', .2);
    g.fdec(g.circ(0, 58, 10, 22), 4.4, 'wh'); g.fdec(g.circ(0, 58, 5.5, 18), 4.5, 'nx');
    g.fdec(g.rrect(-13, 36, 13, 58, 5), 4.5, 'k'); g.fdec(g.circ(0, 48, 3.4, 12), 4.6, 'w', .95); g.fdec(g.rrect(-1.4, 38, 1.4, 48, 1), 4.6, 'w', .95);
  } },
  { id: 'hoa-si', k: 1.08, nx: '#f1e022', nk: '#3d3a05', sr: 34, build(g) {                        // Hoạ Sĩ: bảng màu + cây bút
    g.cyl(0, 0, 38, 0, 6, 'wh');
    [[-18, -14, 8, 'nx'], [4, -22, 7, 'cy'], [22, -4, 7.5, 'k'], [14, 18, 7, 'nx'], [-10, 6, 6.5, 'cy']].forEach(([x, y, r, c]) => g.pdec(g.circ(x, y, r, 16), 6.2, c, c === 'k' ? .7 : .95));
    g.pdec(g.circ(-20, 18, 7, 16), 6.2, 'k', .55);
    g.cyl(14, 8, 4.2, 6, 52, 'nx'); g.cyl(14, 8, 4.2, 52, 62, 'wh'); g.cyl(14, 8, 3.4, 62, 78, 'cy', { rt: .6 });
  } },
  { id: 'lap-trinh', k: 1.05, nx: '#0ff09d', nk: '#043d2a', sr: 32, build(g) {                      // Pi: màn hình dòng lệnh
    g.box(-26, -10, 0, 26, 10, 5, 'wh'); g.box(-7, -5, 5, 7, 5, 22, 'wh', { hl: false });
    g.slab([g.rrect(-42, 20, 42, 82, 8)], 4, 8, 'nk');
    g.fdec(g.rrect(-37, 25, 37, 77, 5), 4.3, 'k', .75);
    g.fdec([[-31, 68], [-23, 62], [-31, 56]], 4.4, 'nx'); g.fdec(g.rrect(-19, 59, 7, 64, 2), 4.4, 'cy');
    g.fdec(g.rrect(-31, 46, 14, 51, 2), 4.4, 'w', .85); g.fdec(g.rrect(-31, 36, 26, 41, 2), 4.4, 'nx', .8); g.fdec(g.rrect(-31, 29, -22, 34, 1.5), 4.4, 'cy');
  } },
  { id: 'huong-nghiep', k: 1.08, nx: '#4bf906', nk: '#143d06', sr: 34, build(g) {                  // La Bàn: la bàn
    g.cyl(0, 0, 38, 0, 9, 'wh'); g.cyl(0, 0, 32, 9, 14, 'nx');
    g.pdec(g.circ(0, 0, 26, 28), 14.2, 'k', .85);
    [[0, -22], [0, 22], [-22, 0], [22, 0]].forEach(([x, y]) => g.pdec(g.circ(x, y, 2.2, 8), 14.4, 'cy'));
    g.pdec([[-5, -5], [5, 5], [20, -20]], 14.6, 'nx', .98); g.pdec([[-5, -5], [5, 5], [-20, 20]], 14.6, 'w', .95);
    g.cyl(0, 0, 3.4, 14.6, 19, 'wh');
  } },
];
