// Cảnh hero Tin học 10, bài 1-17 (Chủ đề 1-4). Mỗi cảnh: id bNN, t = chủ đề, build(g, P) ghép từ kho hình th10-hero-parts.js.
'use strict';
const W = [[6, 40], [6, 28, 'nx'], [6, 34], [6, 22]];
module.exports = [
  { id: 'b01', t: 'đèn thông tin trên chồng dữ liệu', build(g, P) {
    P.disks(g, 0, 0, 30, 3, 0, ['wh', 'nx']); P.bulb(g, 0, 0, 39, 15);
    g.line3([[-34, 0, 20], [-48, 8, 20]], 'cy', 2.5, .8); g.sph(-48, 8, 20, 3.5, 'cy'); g.line3([[0, -36, 20], [10, -48, 20]], 'nx', 2.5, .8); g.sph(10, -48, 20, 3.5, 'nx');
  } },
  { id: 'b02', t: 'điện thoại, đồng hồ, laptop kết nối', build(g, P) {
    g.box(-40, -20, 0, 0, 8, 6, 'wh'); g.slab([g.rrect(-38, 6, -2, 46, 4)], -20, 3, 'nk'); g.fdec(g.rrect(-34, 10, -6, 42, 2), -19.7, 'k', .8);
    g.slab([g.rrect(12, 0, 38, 54, 6)], 20, 6, 'nx'); g.fdec(g.rrect(15, 6, 35, 48, 3), 20.3, 'k', .8);
    P.wifi(g, 25, 20, 58, 6); g.cyl(-5, 30, 9, 0, 6, 'wh'); g.cyl(-5, 30, 9, 6, 8, 'nx'); g.pdec(g.circ(-5, 30, 6, 14), 8.1, 'k', .85); g.cyl(-5, 30, 3.5, 8.1, 8.2, 'cy', { edge: false });
  } },
  { id: 'b03', t: 'khối dữ liệu: số, chữ, hình', build(g, P) {
    g.box(-36, -30, 0, -8, -2, 28, 'nx'); [[-30, 18], [-22, 18], [-14, 18]].forEach(([x, z]) => g.fdec(g.rrect(x - 2, z - 8, x + 2, z + 8, 2), -1.7, 'w', .9));
    g.sph(24, -18, 17, 17, 'cy'); P.doc(g, 4, 22, 0, 44, 58, 'wh', 5);
    g.box(18, 24, 0, 40, 40, 14, 'nk'); g.pdec([[22, 28], [36, 28], [29, 37]], 14.1, 'nx', .95);
  } },
  { id: 'b04', t: 'công tắc 0 và 1', build(g, P) {
    [-30, -10, 10, 30].forEach((x, i) => { g.box(x - 8, -14, 0, x + 8, 14, 10, 'wh', { hl: false }); const on = [1, 0, 1, 1][i];
      g.box(x - 5, on ? 0 : -12, 10, x + 5, on ? 12 : 0, 18, on ? 'nx' : 'nk');
      if (on) g.pdec([[x - 1, -8], [x + 1, -8], [x + 1, 8], [x - 1, 8]].map(([a, b]) => [a, b]), 18.1, 'w', .95); else g.pdec(g.circ(x, 6, 3.4, 12), 18.1, 'cy', .9); });
    g.sph(-30, 0, 38, 5, 'cy'); g.sph(10, 0, 38, 5, 'nx'); g.sph(30, 0, 52, 5, 'nx'); g.sph(-10, 0, 30, 4, 'wh');
  } },
  { k: 1.06, id: 'b07', t: 'laptop, điện thoại, USB', build(g, P) {
    g.box(-34, -26, 0, 20, 14, 5, 'wh'); P.keys(g, -30, -22, 16, 10, 5, 6, 3);
    g.slab([g.rrect(-34, 5, 20, 52, 5)], -26, 4, 'nk'); g.fdec(g.rrect(-30, 9, 16, 48, 3), -25.7, 'k', .8); g.fdec(g.circ(-6, 30, 10, 16), -25.6, 'nx', .9);
    g.slab([g.rrect(28, 0, 48, 36, 5)], 26, 5, 'nx'); g.fdec(g.rrect(30, 5, 46, 31, 2.5), 26.3, 'k', .8);
    g.box(26, 24, 0, 38, 46, 7, 'wh', { hl: false }); g.box(28, 38, 2, 36, 46, 5, 'nx', { hl: false });
  } },
  { id: 'b08', t: 'mạng: máy tính nối về bộ chia', build(g, P) {
    g.box(-12, -8, 0, 12, 8, 8, 'nx'); [-7, 0, 7].forEach((x) => g.fdec(g.rrect(x - 2, 2, x + 2, 6, 1), 8.1 - 8 + 8.2, 'w', 0)); [-7, 0, 7].forEach((x) => g.fdec(g.circ(x, 4, 1.8, 8), 8.4, 'cy'));
    g.line3([[-14, 0, 4], [-40, -20, 4]], 'cy', 2.5, .85); g.line3([[14, 0, 4], [40, -20, 4]], 'cy', 2.5, .85); g.line3([[0, 10, 4], [0, 40, 4]], 'nx', 2.5, .85);
    P.mon(g, -40, -20, 40, 26, [[6, 30]], 4); P.mon(g, 40, -20, 40, 26, [[6, 24, 'nx']], 4); P.mon(g, 0, 40, 40, 26, [[6, 30]], 4);
  } },
  { id: 'b10', t: 'quả địa cầu Internet và kính lúp', build(g, P) {
    g.cyl(0, 0, 14, 0, 6, 'nk'); g.cyl(0, 0, 3, 6, 22, 'wh', { edge: false }); g.sph(0, 0, 50, 28, 'nx');
    g.line3(Array.from({ length: 19 }, (_, i) => { const t = i * 20 * Math.PI / 180; return [27 * Math.cos(t), 0, 50 + 27 * Math.sin(t)]; }), 'cy', 1.6, .6);
    g.line3(Array.from({ length: 19 }, (_, i) => { const t = i * 20 * Math.PI / 180; return [27 * Math.cos(t), 27 * Math.sin(t), 50]; }), 'wh', 1.6, .6);
    g.cyl(34, 22, 12, 22, 24, 'cy', { rt: 12, hole: 'k', edge: true }); g.cyl(40, 30, 2.6, 4, 22, 'wh', { edge: false });
  } },
  { id: 'b11', t: 'bản quyền: huy hiệu c và cán cân', build(g, P) {
    g.cyl(0, 0, 36, 0, 8, 'nk'); g.cyl(0, 0, 30, 8, 14, 'nx'); g.pdec(g.circ(0, 0, 24, 24), 14.1, 'k', .8);
    const c = []; for (let a = 50; a <= 310; a += 12) c.push([14 * Math.cos(a * Math.PI / 180), 14 * Math.sin(a * Math.PI / 180), 14.4]);
    g.line3(c, 'w', 5, .95);
    g.cyl(32, 30, 12, 0, 4, 'wh'); g.sph(32, 30, 12, 7, 'cy');
  } },
  { k: 1.06, id: 'b12', t: 'cửa sổ phần mềm thiết kế', build(g, P) {
    P.win(g, 0, 8, 80, 66, 10, [[6, 30, 'cy'], [6, 22, 'nx']]); g.fdec(g.rrect(-30, 22, 28, 56, 3), 8.5, 'nx', .55);
    g.fdec([[-20, 28], [-8, 50], [4, 28]], 8.6, 'w', .9); g.fdec(g.circ(14, 44, 7, 14), 8.6, 'cy', .95);
    [0, 1, 2].forEach((i) => g.fdec(g.circ(-34 + i * 0, 54 - i * 9 - 8, 3, 10), 8.6, ['nx', 'cy', 'w'][i], .95));
    g.cyl(40, 24, 3, 0, 30, 'wh', { rt: 1, edge: false }); g.cyl(40, 24, 3, 30, 52, 'nx', { rt: 1 });
  } },
  { id: 'b15', t: 'khung ảnh hoàn thiện, tia sáng', build(g, P) {
    g.slab([g.rrect(-42, 10, 42, 76, 7)], 8, 6, 'wh'); g.fdec(g.rrect(-36, 16, 36, 70, 4), 8.3, 'k', .8);
    g.fdec([[-36, 16], [-14, 46], [-2, 30], [14, 54], [36, 22], [36, 16]], 8.4, 'nx', .85); g.fdec(g.circ(18, 56, 7, 16), 8.4, 'w', .95);
    P.star(g, 36, 26, 54, 13, 'cy'); g.cyl(-30, -22, 6, 0, 3, 'nx'); g.box(-6, -26, 0, 24, -10, 5, 'nk');
  } },
  { k: 1.06, id: 'b16', t: 'cửa sổ Python với con trăn', build(g, P) {
    P.win(g, 0, 10, 80, 62, 14, [[6, 20, 'nx'], [6, 40], [6, 32, 'cy']], 'cy');
    [[-18, -14], [-4, -20], [10, -14], [20, -4]].forEach(([x, y], i) => g.sph(x, y, 14 + (i === 3 ? 0 : 0), i === 3 ? 9 : 7.5, i === 3 ? 'nx' : 'cy'));
    g.dot(20, -4, 18, 1.6, 'k', 1, 3, -3);
  } },
  { id: 'b17', t: 'biến: hộp nhãn chứa giá trị', build(g, P) {
    g.box(-32, -26, 0, 32, 26, 32, 'nx'); g.pdec([[-26, -20], [26, -20], [26, 20], [-26, 20]], 32.1, 'k', .8);
    g.sph(0, 0, 40, 12, 'cy'); g.dot(0, 0, 40, 4, 'wh', .8, -3, -3);
    g.slab([g.rrect(-18, 8, 18, 24, 3)], 27, 3, 'wh', { edge: false }); g.fdec(g.rrect(-12, 13, 8, 18, 2), 27.3, 'nx');
    P.arrow(g, 60, 0, 36, 0, 33, 'cy', 3);
  } },
];
