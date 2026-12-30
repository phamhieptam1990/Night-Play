// Cặp "so sánh hai thế" (VS) của các bước hay nhầm. Mỗi bên chỉ khai LỜI GIẢI (solve): thế đang xem = z2 + nghịch đảo lời giải áp lên khối đã giải,
// nên luôn là khối hợp lệ và solve luôn giải đúng. track/mark như trong lessons-base.js. build-lessons.js ghép vào lessons.json; check-lesson-glass.js kiểm.
var P = function (a, b) { return [a, b]; };
var RIGHT = "U R U' R' U' F' U F", LEFT = "U' L' U L U F U' F'", OLL = "F R U R' U' F'", SUNE = "R U R' U R U2 R'";
var LOW = 'D DF DR DL DB F R B L', FULL = LOW + ' DFR DFL DBR DBL';
var side = function (name, note, solve, track, mark) { return { name: name, note: note, solve: solve, track: track, mark: mark }; };
var TOP = 'U UF UR UL UB', SUN = TOP + ' UFR UFL UBR UBL', YM = 'UF UR UL UB', YC = 'UFR UFL UBR UBL';
var L = side(P('Chữ L', 'L shape'), P('Đặt L ở góc sau-trái, làm công thức hai lần.', 'Hold the L at back-left, run it twice.'), OLL + ' ' + OLL, TOP, YM);
var line = side(P('Đường thẳng', 'Line'), P('Giữ đường nằm ngang, làm công thức một lần.', 'Hold the line horizontal, run it once.'), OLL, TOP, YM);
var dot = side(P('Chấm', 'Dot'), P('Chưa cạnh nào vàng: làm, xoay U, làm tiếp.', 'No yellow edge: run it, turn U, keep going.'), OLL + ' ' + OLL + ' U ' + OLL, TOP, YM);
module.exports = {
  corners: [{ title: P('Góc trắng quay hướng nào', 'Which way white faces'), sides: [
    side(P('Trắng sang phải', 'White faces right'), P('Ô trắng nhìn sang phải.', 'The white square looks to the right.'), "R U R'", LOW + ' DFR', 'DFR'),
    side(P('Trắng ra trước', 'White faces you'), P('Ô trắng nhìn về phía bạn.', 'The white square looks at you.'), "F' U' F", LOW + ' DFR', 'DFR')] }],
  middle: [{ title: P('Cạnh sang phải hay trái', 'Edge goes right or left'), sides: [
    side(P('Sang phải', 'To the right'), P('Màu trên của cạnh trùng tâm bên phải.', 'Its top colour matches the right centre.'), RIGHT, FULL + ' FR', 'FR'),
    side(P('Sang trái', 'To the left'), P('Màu trên của cạnh trùng tâm bên trái.', 'Its top colour matches the left centre.'), LEFT, FULL + ' FL', 'FL')] }],
  cross: [{ title: P('L hay đường thẳng', 'L or line'), sides: [L, line] }, { title: P('Chấm hay L', 'Dot or L'), sides: [dot, L] }],
  sune: [{ title: P('Sune đúng hướng', 'Sune, right way round'), sides: [
    side(P('Đúng hướng', 'Held right'), P('Một góc vàng sẵn nằm trước-trái: làm Sune ngay.', 'The yellow corner is front-left: run Sune now.'), SUNE, SUN, YC),
    side(P('Lệch hướng', 'Turned wrong'), P('Góc vàng nằm chỗ khác: xoay U trước rồi mới Sune.', 'It sits elsewhere: turn U first, then Sune.'), 'U ' + SUNE, SUN, YC)] }]
};
