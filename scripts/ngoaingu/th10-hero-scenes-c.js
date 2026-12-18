// Cảnh hero Tin học 10 làm lại (B5, B6, B9, B13, B14, B20, B22-B25, B33): thay cảnh cùng id ở scenes-a/b. k = tỉ lệ phóng (mặc định 1.24).
'use strict';
const ci = (n, r, z, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + 2 * Math.PI * i / n; return [r * Math.cos(a), r * Math.sin(a), z]; });
module.exports = [
  { id: 'b05', t: 'cổng lôgic AND: hai công tắc vào, bóng đèn ra', k: 1.2, build(g, P) {
    g.box(-50, -24, 0, -36, -10, 8, 'wh'); g.sph(-43, -17, 15, 6, 'nx'); g.box(-50, 10, 0, -36, 24, 8, 'wh'); g.sph(-43, 17, 15, 6, 'nk');
    g.line3([[-36, -17, .6], [-20, -17, .6], [-20, -8, .6], [-14, -8, .6]], 'cy', 3, .95); g.line3([[-36, 17, .6], [-20, 17, .6], [-20, 8, .6], [-14, 8, .6]], 'nx', 3, .5);
    const d = [[-16, -22], [-16, 22], [0, 22]]; for (let a = 80; a >= -80; a -= 20) d.push([22 * Math.cos(a * Math.PI / 180), 22 * Math.sin(a * Math.PI / 180)]); d.push([0, -22]);
    g.ext(d, 0, 12, 'nx'); g.pdec([[-8, -10], [-8, 10], [10, 0]], 12.1, 'w', .9); g.pdec(g.circ(-12, 0, 0, 3), 12.1, 'w', 0);
    g.line3([[22, 0, .6], [40, 0, .6]], 'cy', 3, .95); P.bulb(g, 48, 0, 0, 10);
  } },
  { id: 'b06', t: 'loa, sóng âm và khung ảnh', k: 1.1, build(g, P) {
    g.slab([g.rrect(-42, 4, 2, 50, 5)], -20, 4, 'wh'); g.fdec(g.rrect(-38, 8, -2, 46, 3), -19.7, 'k', .75);
    g.fdec([[-34, 14], [-22, 32], [-14, 22], [-4, 40], [-2, 14]], -19.6, 'cy', .9); g.fdec(g.circ(-12, 38, 5, 12), -19.6, 'nx');
    g.box(8, 0, 0, 40, 28, 40, 'nk'); g.sph(24, 14, 22, 9, 'nx'); g.cyl(24, 14, 3, 30, 34, 'cy', { edge: false });
    [8, 14, 20].forEach((r, i) => { const p = []; for (let z = -50; z <= 50; z += 10) p.push([36 + r * .5, 30, 22 + r * 1.4 * Math.sin(z * Math.PI / 180)]); g.line3(p, i % 2 ? 'nx' : 'cy', 2.6, .9); });
  } },
  { id: 'b09', t: 'khiên và ổ khoá an toàn', k: 1.15, build(g, P) {
    P.shield(g, 0, -10, 0, .92); g.cyl(0, 0, 1, 0, 1, 'nx', { edge: false }); P.lock(g, 0, 10, 14, 1, 'wh');
    g.sph(-40, 10, 32, 4, 'cy'); g.sph(42, 10, 18, 4, 'nx'); g.sph(36, 10, 50, 2.6, 'wh');
  } },
  { id: 'b13', t: 'ghép hình cơ bản: khối, trụ, cầu, lăng trụ, sao', k: 1.1, build(g, P) {
    g.box(-34, -30, 0, -4, 0, 26, 'nx'); g.cyl(-19, -15, 10, 26, 44, 'cy'); g.sph(-19, -15, 54, 8.5, 'wh'); g.dot(-19, -15, 54, 3, 'w', .8, -3, -3);
    g.cyl(24, -20, 13, 0, 18, 'wh'); g.pdec(g.circ(24, -20, 8, 20), 18.1, 'nx', .9);
    P.star(g, -26, 26, 0, 20, 'wh'); g.slab([[[8, 0], [40, 0], [24, 30]]], 20, 9, 'nk'); g.fdec([[15, 4], [33, 4], [24, 20]], 20.3, 'nx', .9);
  } },
  { id: 'b14', t: 'đường cong Bezier và chữ T', k: 1.1, build(g, P) {
    const c = (t) => 14 + 36 * Math.sin(t * Math.PI * 1.5), p = []; for (let i = 0; i <= 16; i++) p.push([-38 + 76 * i / 16, -13.4, c(i / 16)]);
    g.slab([g.rrect(-46, 4, 46, 62, 6)], -14, 4, 'nk'); g.fdec(g.rrect(-42, 8, 42, 58, 4), -13.7, 'k', .8);
    g.line3(p, 'cy', 3.5, .95); [[-38, 14], [-4, 50], [38, 30]].forEach(([x, z]) => g.fdec(g.circ(x, z, 4.4, 10), -13.3, 'w', .95)); g.line3([[-4, -13.3, 50], [-4, -13.3, 30]], 'nx', 1.5, .9);
    g.box(-16, 14, 0, 16, 24, 8, 'nx'); g.box(-4, 14, 8, 4, 24, 30, 'nx');
  } },
  { id: 'b20', t: 'vòng lặp for: đường chạy lặp quanh bậc thang', k: 1.2, build(g, P) {
    P.ring3(g, 0, 0, .6, 36, 30, 350, 'cy', 3.5);
    [0, 1, 2, 3].forEach((i) => g.box(-22 + i * 12, -8, 0, -12 + i * 12, 8, 10 + i * 9, i % 2 ? 'wh' : 'nx'));
    g.sph(31, -18, 9, 6, 'nx'); g.dot(31, -18, 9, 2, 'w', .8, -2, -2);
  } },
  { id: 'b22', t: 'danh sách: dãy ô đánh số, chọn một phần tử', k: 1.2, build(g, P) {
    P.tray(g, -50, 50, 0);
    [0, 1, 2, 3, 4].forEach((i) => { const x = -36 + i * 18, h = i === 2 ? 30 : 18, r = i === 2 ? 'nx' : 'wh';
      g.box(x - 8, -12, 0, x + 8, 12, h, r); for (let d = 0; d <= i; d++) g.pdec(g.circ(x - 4 + d * 3, 0, 1, 6), h + .1, i === 2 ? 'w' : 'nx', .9); });
    g.line3([[0, 0, 36], [0, 0, 52]], 'cy', 2, .8, '2 3'); g.sph(0, 0, 58, 6, 'cy'); g.dot(0, 0, 58, 2, 'w', .8, -2, -2);
  } },
  { id: 'b23', t: 'thao tác danh sách: thêm, xoá, sắp xếp', k: 1.15, build(g, P) {
    P.tray(g, -50, 24, 0); [0, 1, 2, 3].forEach((i) => g.box(-38 + i * 18 - 7, -11, 0, -38 + i * 18 + 7, 11, 12 + i * 8, i % 2 ? 'wh' : 'nx'));
    g.box(44, -10, 14, 58, 4, 28, 'cy'); P.arrow(g, 51, -4, 51, 20, 8, 'cy', 3);
    g.line3([[-12, 0, 48], [-12, 0, 62]], 'nx', 3, .9); g.line3([[-17, 0, 56], [-12, 0, 48], [-7, 0, 56]], 'nx', 3, .95);
    P.ring3(g, 51, 16, 1, 7, 0, 300, 'nx', 2.5);
  } },
  { id: 'b24', t: 'xâu kí tự: chuỗi quân chữ', k: 1.4, build(g, P) {
    [0, 1, 2, 3, 4].forEach((i) => P.tile(g, -32 + i * 16, 0, i % 2 ? 'wh' : 'nx', i));
    g.line3([[-44, -6, 3], [44, -6, 3]], 'cy', 2, .8); g.sph(-44, -6, 3, 3.5, 'cy'); g.sph(44, -6, 3, 3.5, 'cy');
    [0, 1, 2, 3, 4].forEach((i) => g.dot(-32 + i * 16, 8, 29, 2, i === 2 ? 'nx' : 'cy', .9));
  } },
  { id: 'b25', t: 'cắt và ghép xâu kí tự', k: 1.3, build(g, P) {
    [0, 1, 2].forEach((i) => P.tile(g, -40 + i * 16, -24, i % 2 ? 'wh' : 'nx', i)); [0, 1].forEach((i) => P.tile(g, 14 + i * 16, -24, 'wh', i + 3));
    g.line3([[-9, -28, 0], [-9, -28, 28]], 'cy', 2, .9, '3 3');
    [0, 1, 2, 3, 4].forEach((i) => P.tile(g, -32 + i * 16, 22, i < 3 ? (i % 2 ? 'wh' : 'nx') : 'wh', i < 3 ? i : i + 1));
    P.arrow(g, 0, -4, 0, 10, 4, 'cy', 3);
  } },
  { id: 'b33', t: 'nghề đồ họa: bảng vẽ, bút và màu', k: 1.3, build(g, P) {
    g.box(-40, -26, 0, 28, 22, 7, 'nk'); g.pdec([[-36, -22], [24, -22], [24, 18], [-36, 18]], 7.1, 'k', .7);
    g.line3([[-28, 8, 7.4], [-14, -10, 7.4], [0, 6, 7.4], [14, -12, 7.4]], 'cy', 3.2, .95);
    [[-28, 8], [-14, -10], [0, 6], [14, -12]].forEach(([x, y]) => g.pdec(g.circ(x, y, 2.4, 8), 7.5, 'w', .95));
    [['nx', -22], ['cy', -10], ['wh', 2]].forEach(([c, y]) => g.cyl(44, y, 5.5, 0, 4, c));
    g.line3([[14, -12, 8], [30, 8, 48]], 'nk', 7, 1); g.line3([[14, -12, 8], [30, 8, 48]], 'nx', 4.5, 1); g.line3([[14, -12, 8], [17, -8, 16]], 'wh', 4.5, 1);
  } },
];
