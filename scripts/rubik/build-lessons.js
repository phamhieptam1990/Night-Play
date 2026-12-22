// Sinh landing/rubik/js/data/lessons.json từ đặc tả bên dưới: node scripts/rubik/build-lessons.js
// setup = đảo ngược lời giải mẫu (áp lên khối đã giải) nên trạng thái khởi đầu luôn giải được. Kiểm bằng check-lessons.js.
var fs = require('fs'), path = require('path');
var N = require('../../landing/rubik/js/rb-notation.js');
var CR = 'UF UR UL UB', CO = 'UFR UFL UBR UBL', MID = 'FR FL BR BL', DO = 'o:DF o:DR o:DL o:DB';
var P3 = CR + ' ' + CO + ' ' + MID, P4 = P3 + ' ' + DO, P5 = P4 + ' f:D', P6 = P5 + ' DFR DFL DBR DBL';
var ALL = 'UF UR UL UB UFR UFL UBR UBL FR FL BR BL DF DR DL DB DFR DFL DBR DBL';
var SUNE = "R D R' D R D2 R'", CORNERS = require('../../landing/rubik/js/rb-lbl.js').algs.corners, EDGES = "R D' R D R D R D' R' D' R2";
var RIGHT = "D R D' R' D' B' D B", LEFT = "D' L' D L D B D' B'";
var L = [
  { id: 0, icon: 'cube', name: ['Làm quen với khối', 'Meet the cube'], short: ['Mặt, lớp, tâm và cách đọc ký hiệu', 'Faces, layers, centres and notation'],
    body: [['Khối Rubik có 6 mặt. Ở giữa mỗi mặt là một TÂM, nó không bao giờ rời chỗ: tâm trắng luôn ở trên, tâm vàng luôn ở dưới.',
      'Mỗi mặt có tên một chữ cái: U (trên), D (dưới), L (trái), R (phải), F (trước), B (sau). Chữ đứng một mình = xoay mặt đó một phần tư vòng THUẬN chiều kim đồng hồ khi nhìn thẳng vào mặt. Thêm dấu nháy (R\') = xoay ngược, thêm số 2 (R2) = xoay nửa vòng.',
      'Bấm từng ký hiệu trên băng phía trên để xem khối xoay đúng như vậy.'],
      ['A cube has 6 faces. The middle square of each face is a CENTRE and never moves: white is always on top, yellow always on the bottom.',
      'Each face has a letter: U (up), D (down), L (left), R (right), F (front), B (back). A lone letter = one quarter turn clockwise as you look at that face. An apostrophe (R\') = anticlockwise, a 2 (R2) = half turn.',
      'Tap a symbol on the tape above to watch the cube turn that way.']],
    alg: '', demo: "R U F L D B R' U' F' L' D' B'", setup: '', solution: "R U'", goal: "moves:R U'", focus: '',
    say: [['Bấm từng ký hiệu trên băng để xem khối xoay nhé!', 'Tap each symbol to see it turn!'], ['Thử đi: xoay R, rồi U ngược (U\').', 'Try it: turn R, then U anticlockwise (U\').']],
    hint: ['Làm hai nước: R rồi U\' (U có dấu nháy = xoay ngược).', 'Two moves: R then U\' (apostrophe = anticlockwise).'] },
  { id: 1, icon: 'cross', name: ['Chữ thập trắng', 'White cross'], short: ['Bốn cạnh trắng quanh tâm trắng', 'Four white edges around the white centre'],
    body: [['Mục tiêu: xếp 4 mảnh CẠNH có màu trắng quanh tâm trắng ở mặt trên, sao cho màu thứ hai của mỗi cạnh trùng màu tâm bên cạnh (trước-xanh lá, phải-đỏ, sau-xanh dương, trái-cam).',
      'Bài này không có thuật toán cố định, bạn tự nghĩ: đưa cạnh trắng xuống lớp dưới, xoay lớp dưới cho khớp màu bên, rồi xoay mặt đó nửa vòng lên. Trong bài, khối luôn để trắng ở trên, vàng ở dưới.'],
      ['Goal: put the 4 white EDGE pieces around the white centre on top so each edge\'s second colour matches the side centre (front-green, right-red, back-blue, left-orange).',
      'There is no fixed algorithm, so think it through: bring a white edge down, turn the bottom layer to match its side colour, then turn that face a half turn up. In these lessons white stays on top and yellow on the bottom.']],
    alg: '', demo: '', setup: '', solution: "R2 F D' F' R2 U", goal: CR, focus: 'U ' + CR,
    say: [['Xem cách ghép chữ thập trắng.', 'Watch how the white cross is built.'], ['Tới bạn: ghép đủ 4 cạnh trắng nhé.', 'Your turn: place all 4 white edges.']],
    hint: ['Hạ cạnh trắng xuống, khớp màu bên với tâm, rồi xoay mặt đó nửa vòng lên.', 'Bring an edge down, match its side colour, then half-turn that face up.'] },
  { id: 2, icon: 'corner', name: ['Bốn góc trắng', 'White corners'], short: ['Hoàn thành tầng trắng bằng R\' D\' R D', 'Finish the white layer with R\' D\' R D'],
    body: [['Mục tiêu: đưa 4 mảnh GÓC có màu trắng lên đúng chỗ, hoàn thành cả tầng trên.',
      'Đặt góc trắng ở lớp dưới, ngay dưới ô trống của nó (góc trên-trước-phải). Rồi lặp bộ nước R\' D\' R D cho tới khi góc vào đúng chỗ, trắng hướng lên. Có thể lặp 1, 3 hoặc 5 lần: đừng dừng giữa chừng, mảnh sẽ tự về.',
      'Bộ nước này chỉ động đến góc bạn đang làm, chữ thập trắng vẫn nguyên.'],
      ['Goal: bring the 4 white CORNER pieces home to complete the whole top layer.',
      'Put a white corner in the bottom layer right under its slot (top-front-right). Then repeat R\' D\' R D until the corner drops in with white facing up. It can take 1, 3 or 5 repeats: don\'t stop halfway, it comes home by itself.',
      'These moves only disturb the corner you work on; the white cross stays intact.']],
    alg: "R' D' R D", demo: '', setup: '', solution: "(R' D' R D)5", goal: CR + ' ' + CO, focus: 'U ' + CR + ' ' + CO + ' DFR DFL DBR DBL',
    say: [['Lặp R\' D\' R D cho tới khi góc vào chỗ.', 'Repeat R\' D\' R D until the corner fits.'], ['Tới bạn: lặp bộ nước cho tới khi góc về đúng chỗ.', 'Your turn: repeat until the corner is home.']],
    hint: ['Làm R\' D\' R D rồi nhìn góc; chưa vào chỗ thì lặp tiếp.', 'Do R\' D\' R D and look at the corner; repeat if it isn\'t in.'] },
  { id: 3, icon: 'layer', name: ['Tầng giữa', 'Middle layer'], short: ['Đưa 4 cạnh giữa vào chỗ bằng hai thuật toán', 'Place 4 middle edges with two algorithms'],
    body: [['Mục tiêu: xếp 4 mảnh CẠNH không có vàng vào tầng giữa. Cạnh nằm ở lớp dưới (vàng): xoay lớp dưới cho màu bên của nó trùng tâm của mặt trước/sau, rồi chọn thuật toán theo hướng nó cần sang.',
      'Sang phải: D R D\' R\' D\' B\' D B. Sang trái: D\' L\' D L D B D\' B\'. Thuật toán chỉ mượn chỗ của tầng giữa rồi trả lại nên tầng trắng không đổi.'],
      ['Goal: place the 4 EDGE pieces that have no yellow into the middle layer. Take an edge from the bottom layer, turn the bottom until its side colour matches the front/back centre, then pick the algorithm for the direction it must go.',
      'To the right: D R D\' R\' D\' B\' D B. To the left: D\' L\' D L D B D\' B\'. They only borrow the middle slot and give back, so the white layer stays.']],
    alg: RIGHT + ' ' + LEFT, demo: '', setup: '', solution: RIGHT + ' ' + LEFT, goal: P3, focus: MID + ' DF DR DL DB',
    say: [['Hai thuật toán: sang phải và sang trái.', 'Two algorithms: right and left.'], ['Tới bạn: đưa 2 cạnh về tầng giữa.', 'Your turn: bring both edges home.']],
    hint: ['Khớp màu bên của cạnh với tâm, rồi dùng thuật toán sang phải hoặc trái.', 'Match the edge\'s side colour, then use the right or left algorithm.'] },
  { id: 4, icon: 'plus', name: ['Chữ thập vàng', 'Yellow cross'], short: ['Mặt vàng có chữ thập: B R D R\' D\' B\'', 'Yellow cross: B R D R\' D\' B\''],
    body: [['Mục tiêu: 4 cạnh của mặt vàng đều có ô vàng hướng xuống, tạo thành chữ thập (chưa cần đúng màu bên).',
      'Nhìn mặt vàng: chấm (không cạnh nào vàng), chữ L, hoặc đường thẳng. Làm B R D R\' D\' B\' một lần, không đạt thì xoay lớp dưới cho khớp hình rồi làm lại. Tối đa 3 lần là có chữ thập.'],
      ['Goal: all 4 edges of the yellow face show yellow facing down, forming a cross (side colours need not match yet).',
      'Look at the yellow face: a dot (no yellow edge), an L shape or a line. Do B R D R\' D\' B\' once; if it isn\'t a cross, turn the bottom layer to match the shape and repeat. At most 3 times gives the cross.']],
    alg: "B R D R' D' B'", demo: '', setup: '', solution: "B R D R' D' B'", goal: P3 + ' ' + DO, focus: 'D DF DR DL DB',
    say: [['Mặt vàng ra hình chữ thập.', 'The yellow face makes a cross.'], ['Tới bạn: làm cho 4 cạnh vàng cùng hướng xuống.', 'Your turn: turn all 4 yellow edges down.']],
    hint: ['Làm B R D R\' D\' B\'; chưa thành chữ thập thì xoay lớp dưới rồi làm lại.', 'Do B R D R\' D\' B\'; if not a cross, turn the bottom and repeat.'] },
  { id: 5, icon: 'face', name: ['Cả mặt vàng', 'Whole yellow face'], short: ['Cá vàng (Sune): R D R\' D R D2 R\'', 'The fish (Sune): R D R\' D R D2 R\''],
    body: [['Mục tiêu: cả 9 ô của mặt vàng đều vàng. Thuật toán Sune xoay các góc vàng tại chỗ mà không làm hỏng chữ thập.',
      'Làm R D R\' D R D2 R\' rồi nhìn lại các góc. Chưa đủ vàng thì xoay lớp dưới một chút và làm tiếp. Có thể cần 1 đến 3 lần.'],
      ['Goal: all 9 squares of the yellow face are yellow. The Sune algorithm twists the yellow corners in place without ruining the cross.',
      'Do R D R\' D R D2 R\' then look at the corners. Not all yellow? Turn the bottom a little and go again. It may take 1 to 3 runs.']],
    alg: SUNE, demo: '', setup: '', solution: '(' + SUNE + ')2', goal: P5, focus: 'D DFR DFL DBR DBL',
    say: [['Cá vàng xoay các góc vàng.', 'The fish twists the yellow corners.'], ['Tới bạn: lặp Sune cho tới khi đủ vàng.', 'Your turn: repeat Sune until all yellow.']],
    hint: ['Làm Sune rồi nhìn các góc; chưa vàng hết thì xoay lớp dưới và làm tiếp.', 'Do Sune and check the corners; not all yellow? Turn the bottom and go again.'] },
  { id: 6, icon: 'swap', name: ['Góc vàng về đúng chỗ', 'Yellow corners in place'], short: ['Hoán vị 3 góc: góc đúng đặt sau-trái, làm thuật toán tối đa 2 lần', 'Cycle 3 corners: good one back-left, run the algorithm up to 2 times'],
    body: [['Mục tiêu: 4 góc vàng đúng chỗ của mình (mỗi góc khớp màu hai tâm bên cạnh), dù cạnh vàng có thể chưa đúng chỗ.',
      'Có góc đã đúng (khớp màu hai tâm bên cạnh; xoay lớp dưới để tìm): xoay cả khối quanh trục dọc cho góc đó ở phía SAU-TRÁI của lớp vàng, rồi làm ' + CORNERS + '. Thuật toán giữ góc đó đứng yên và đổi vòng ba góc còn lại. Làm tối đa 2 lần, rồi xoay lớp dưới cho cả 4 góc khớp tâm.',
      'Chưa có góc nào đúng (hoặc chỉ có 2 góc đúng nằm CHÉO nhau): làm thuật toán 1 lần ở vị trí bất kỳ, sau đó sẽ có góc đúng, rồi làm như trên (tổng tối đa 3 lần). Nếu có 2 góc đúng KỀ nhau, đặt cặp đó ở bên trái (góc sau-trái đứng yên).'],
      ['Goal: all 4 yellow corners in their own places (each matches the two side centres), even if the yellow edges are not home yet.',
      'If a corner is already right (it matches the two side centres; turn the bottom layer to look): turn the whole cube around the vertical axis so it sits at the BACK-LEFT of the yellow layer, then do ' + CORNERS + '. It keeps that corner still and cycles the other three. Do it at most 2 times, then turn the bottom layer until all 4 corners match their centres.',
      'If no corner is right yet (or only 2 right corners that are DIAGONAL): do the algorithm once anywhere; a right corner will then appear. Continue as above (at most 3 times in total). If 2 right corners are NEIGHBOURS, put that pair on the left (the back-left corner stays).']],
    alg: CORNERS, demo: '', setup: '', solution: CORNERS, goal: P6, focus: 'D DFR DFL DBR DBL',
    say: [['Một góc đứng yên, ba góc còn lại đổi vòng.', 'One corner stays, the other three cycle.'], ['Tới bạn: có góc đúng thì đặt sau-trái rồi làm thuật toán.', 'Your turn: if a corner is right, put it back-left and run the algorithm.']],
    hint: ['Có góc đúng: đặt nó sau-trái, làm thuật toán tối đa 2 lần. Chưa có (hoặc 2 góc đúng chéo nhau): làm 1 lần bất kỳ rồi làm như trên.', 'A right corner: put it back-left, run the algorithm up to 2 times. None yet (or two diagonal): run it once anywhere, then as above.'] },
  { id: 7, icon: 'trophy', name: ['Cạnh vàng về đúng chỗ', 'Yellow edges in place'], short: ['Bước cuối: giải xong khối!', 'Last step: the cube is solved!'],
    body: [['Mục tiêu: 4 cạnh vàng cuối cùng vào đúng chỗ, khối giải xong.',
      'Tìm mặt đã có đủ ba mảnh khớp ở lớp dưới, hướng nó ra sau rồi làm R D\' R D R D R D\' R\' D\' R2. Còn lệch thì làm lại; tối đa hai lần là xong.',
      'Chúc mừng! Bạn đã biết cách giải khối Rubik 3×3.'],
      ['Goal: the last 4 yellow edges go home and the cube is solved.',
      'Find the face with three matching pieces in the bottom layer, put it at the back and do R D\' R D R D R D\' R\' D\' R2. Still off? Repeat; at most two runs.',
      'Congratulations! You can now solve a 3x3 Rubik\'s cube.']],
    alg: EDGES, demo: '', setup: '', solution: EDGES, goal: ALL, focus: 'D DF DR DL DB',
    say: [['Bước cuối cùng!', 'The final step!'], ['Tới bạn: hoàn thành khối nào!', 'Your turn: finish the cube!']],
    hint: ['Đưa mặt đã khớp ra sau rồi làm thuật toán; lệch thì làm thêm một lần.', 'Put the matching face at the back and run it; once more if needed.'] }
];
var out = L.map(function (l) {
  var o = JSON.parse(JSON.stringify(l));
  o.setup = l.id === 0 ? '' : N.format(N.invert(l.solution));
  if (!o.demo) o.demo = l.solution;
  return o;
});
fs.writeFileSync(path.join(__dirname, '../../landing/rubik/js/data/lessons.json'), JSON.stringify({ v: 1, lessons: out }, null, 1));
console.log('đã ghi lessons.json:', out.length, 'bài');
