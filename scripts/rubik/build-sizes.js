// Sinh landing/rubik/js/data/sizes.json (bài học cỡ khối khác: 2×2, 4×4, 5×5): node scripts/rubik/build-sizes.js
// Bài "chơi": setup = nghịch đảo lời giải mẫu áp lên khối đã giải của cỡ đó (luôn giải được). Kiểm công thức: scripts/rubik/check-sizes.js.
var fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../landing/rubik/js/');
var N = require(R + 'rb-notation.js'), X = require(R + 'rb-nxn.js'), G = require(R + 'rb-size-goal.js');
var SUNE2 = "R U R' U R U2 R'", CORN = require(R + 'rb-lbl.js').algs.corners;
var OLLP = "Rw2 B2 U2 Lw U2 Rw' U2 Rw U2 F2 Rw F2 Lw' B2 Rw2", PLLP = "U2 2R2 U2 2R2 Uw2 2R2 Uw2";
var A = (vi, en) => [vi, en];
function u(id, icon, size, name, short, body, p) { return { id: id, icon: icon, kind: 'play', size: size, name: name, short: short, body: body, play: p }; }
var units = [
  u('sz2-intro', 'cube', 2, A('2×2: làm quen', '2×2: meet the cube'), A('Chỉ có 8 góc, không tâm, không cạnh', 'Just 8 corners: no centres, no edges'),
    [[ 'Khối 2×2 chỉ có 8 mảnh GÓC. Không có tâm nên không có màu nào "cố định": bạn tự chọn một mặt làm mặt trên. Có khoảng 3,6 triệu thế xáo và mọi thế đều giải được trong tối đa 11 nước.',
      'Chỉ cần ba mặt R, U, F: xoay L, D, B chỉ là xoay cả khối cộng với R, U, F. Ký hiệu giống 3×3. Bài này: bấm R rồi U.'],
      [ 'The 2×2 has only 8 CORNER pieces. With no centres no colour is "fixed": you pick any face as the top. There are about 3.6 million positions and every one can be solved in at most 11 moves.',
      'The faces R, U and F are enough: turning L, D or B is the same as turning the whole cube plus R, U or F. Notation is the same as 3×3. This lesson: tap R then U.']],
    { sol: 'R U', goal: 'moves:R U', alg: '', demo: '', say: [A('Hai nước: R rồi U.', 'Two moves: R then U.'), A('Tới bạn: xoay R, rồi U.', 'Your turn: turn R, then U.')], hint: A('Bấm R rồi U (không có dấu nháy).', 'Do R then U (no apostrophe).') }),
  u('sz2-layer', 'layer', 2, A('2×2: tầng đầu tiên', '2×2: the first layer'), A("Đưa từng góc vào tầng dưới bằng R U R' U'", "Bring each corner into the bottom layer with R U R' U'"),
    [[ 'Mục tiêu: một mặt (ví dụ mặt dưới) cùng một màu và các màu bên của tầng đó khớp từng cặp. Cách làm giống bốn góc trắng của 3×3: đặt góc cần đưa vào ngay trên chỗ của nó, rồi lặp R U R\' U\' cho tới khi nó nằm đúng.',
      'Đừng dừng giữa chừng: có thể cần 1, 3 hoặc 5 lần lặp. Làm xong một góc rồi tới góc kế.'],
      [ 'Goal: one face (say the bottom) is a single colour and the side colours of that layer match in pairs. Same idea as the 3×3 white corners: put the corner right above its slot, then repeat R U R\' U\' until it fits.',
      'Do not stop halfway: it can take 1, 3 or 5 repeats. Finish one corner, then the next.']],
    { sol: "R U R' U'", goal: 'layer:D', alg: "R U R' U'", demo: '', say: [A('Lặp R U R\' U\' cho tới khi góc vào chỗ.', 'Repeat R U R\' U\' until the corner fits.'), A('Tới bạn: hoàn thành tầng dưới.', 'Your turn: finish the bottom layer.')], hint: A('Làm R U R\' U\' rồi nhìn góc; chưa vào thì lặp.', 'Do R U R\' U\' and look; repeat if not in yet.') }),
  u('sz2-oll', 'face', 2, A('2×2: cả mặt trên', '2×2: the whole top face'), A('Sune R U R\' U R U2 R\' xoay các góc trên', 'Sune R U R\' U R U2 R\' twists the top corners'),
    [[ 'Khi tầng dưới xong, bốn góc trên có thể chưa cùng màu trên mặt U. Dùng Sune: ' + SUNE2 + '. Nó xoay các góc trên tại chỗ mà không phá tầng dưới.',
      'Xoay mặt U cho khớp hình rồi làm Sune; có thể cần 1 đến 3 lần. Nhìn kỹ: tìm hình "cá" (một góc đã đúng màu trên) để đặt về phía bên trái.'],
      [ 'With the bottom layer done, the four top corners may not all show the top colour. Use Sune: ' + SUNE2 + '. It twists the top corners in place and keeps the bottom layer.',
      'Turn U to match the picture and run Sune; it can take 1 to 3 runs. Look for the "fish" (one corner already right) and hold it at the left.']],
    { sol: SUNE2, goal: 'uniform:U layer:D', alg: SUNE2, demo: '', say: [A('Sune xoay các góc trên.', 'Sune twists the top corners.'), A('Tới bạn: làm cả mặt trên cùng màu.', 'Your turn: make the whole top one colour.')], hint: A('Làm Sune; chưa đủ thì xoay U và làm tiếp.', 'Run Sune; if not done, turn U and go again.') }),
  u('sz2-pbl', 'swap', 2, A('2×2: hoán vị góc', '2×2: permute the corners'), A('Dùng chung công thức hoán vị góc của 3×3', 'Reuse the 3×3 corner-permutation algorithm'),
    [[ 'Bước cuối: đưa 4 góc về đúng chỗ. Công thức hoán vị góc của 3×3 chạy y hệt trên 2×2: ' + CORN + '. Nó giữ một góc đứng yên và đổi vòng ba góc còn lại.',
      'Tìm góc đã đúng chỗ (xoay mặt U để thử), đặt nó ở trước-trái (trên) rồi làm công thức. Chưa có góc nào đúng thì làm một lần ở vị trí bất kỳ. Xong là cả khối giải xong.'],
      [ 'Last step: put the 4 corners in their places. The 3×3 corner-permutation algorithm works identically on the 2×2: ' + CORN + '. It keeps one corner still and cycles the other three.',
      'Find a corner that is already home (turn U to try), put it at the front-left (top) and run the algorithm. If none is right, run it once anywhere. Then the cube is solved.']],
    { sol: CORN, goal: 'solved', alg: CORN, demo: '', say: [A('Một góc đứng yên, ba góc đổi vòng.', 'One corner stays, three cycle.'), A('Tới bạn: đưa các góc về đúng chỗ.', 'Your turn: send the corners home.')], hint: A('Đặt góc đúng ở trước-trái (trên) rồi làm công thức.', 'Put the right corner front-left (top) and run the algorithm.') }),
  u('sz4-centres', 'plus', 4, A('4×4: ghép tâm', '4×4: build the centres'), A('Bước 1 của phương pháp rút gọn: mỗi tâm là khối 2×2 một màu', 'Reduction step 1: every centre a solid 2×2 block'),
    [[ 'Khối 4×4 không có tâm cố định: mỗi mặt có 4 mảnh tâm di chuyển được, nên màu của mặt do chính tâm quyết định. Phương pháp rút gọn đưa 4×4 về như một 3×3 qua ba bước.',
      'Bước 1: ghép 4 mảnh tâm của từng mặt thành khối 2×2 cùng màu (dùng lớp rộng như Rw hoặc lớp trong 2R). Xong 6 tâm, khối 4×4 đã "có tâm" như 3×3.'],
      [ 'The 4×4 has no fixed centres: every face has 4 movable centre pieces, so the centres themselves decide each face colour. The reduction method makes a 4×4 behave like a 3×3 in three steps.',
      'Step 1: group the 4 centre pieces of each face into a solid 2×2 block of one colour (use wide turns like Rw or inner slices like 2R). With all 6 done the 4×4 "has centres" like a 3×3.']],
    { sol: "Rw U Rw'", goal: 'centres', alg: '', demo: '', say: [A('Ghép tâm bằng lớp rộng Rw.', 'Build centres with wide turns Rw.'), A('Tới bạn: đưa các tâm về cùng màu.', 'Your turn: bring each centre to one colour.')], hint: A('Hoàn tác bằng chính các nước lớp rộng đã làm.', 'Undo with the same wide-layer moves.') }),
  u('sz4-edges', 'corner', 4, A('4×4: ghép cặp cạnh', '4×4: pair the edges'), A('Bước 2: mỗi cạnh có 2 mảnh phải ghép thành cặp', 'Step 2: each edge has 2 pieces to join into a pair'),
    [[ 'Mỗi cạnh của 4×4 gồm 2 mảnh. Bước 2: ghép hai mảnh cùng cặp màu thành một cạnh đôi, đủ 12 cạnh. Mẹo: đưa hai mảnh ghép về cùng một cạnh bên, xoay lớp trong để chúng kề nhau, rồi đưa cặp xuống bằng nước mặt ngoài.',
      'Sau bước này khối đã là "3×3 giả": tâm khối, cạnh đôi. Từ đây các nước mặt ngoài giống hệt 3×3.'],
      [ 'Each 4×4 edge has 2 pieces. Step 2: join the two pieces of the same colour pair into one double edge, all 12 edges. Tip: bring the two pieces to the same side edge, turn an inner slice so they touch, then lock the pair with outer-face moves.',
      'After this step the cube is a "fake 3×3": solid centres, double edges. From here outer-face moves behave exactly like a 3×3.']],
    { sol: "Rw U R' U' Rw'", goal: 'reduced', alg: '', demo: '', say: [A('Ghép cặp bằng lớp trong.', 'Pair edges with inner slices.'), A('Tới bạn: ghép cạnh và tâm lại như cũ.', 'Your turn: restore pairs and centres.')], hint: A('Hoàn tác từng nước, bắt đầu từ nước cuối.', 'Undo each move, starting from the last one.') }),
  u('sz4-oll', 'bolt', 4, A('4×4: parity OLL', '4×4: OLL parity'), A('Một cạnh đôi bị lật: hiện chỉ ở 4×4', 'One double edge flipped: only on even cubes'),
    [[ 'Khi giải bước 3 (như 3×3) đôi khi còn đúng một cạnh bị lật: điều này không thể xảy ra trên 3×3 thật, đó là PARITY OLL, chỉ có ở khối chẵn (2×2, 4×4). Khoảng một nửa số lần giải 4×4 gặp nó.',
      'Công thức sửa: ' + OLLP + '. Công thức giữ tâm và cặp cạnh nguyên vẹn, chỉ đổi định hướng một cạnh đôi (và hoán vài mảnh mà bước giải sau sẽ lo).'],
      [ 'During step 3 (solving it like a 3×3) you sometimes end with exactly one flipped edge: impossible on a real 3×3, this is OLL PARITY, found only on even cubes (2×2, 4×4). About half of 4×4 solves hit it.',
      'The fix: ' + OLLP + '. It keeps the centres and edge pairs intact and only changes the orientation of one double edge (it also swaps a few pieces that the following steps handle).']],
    { sol: OLLP, goal: 'solved', alg: OLLP, demo: '', say: [A('Một cạnh đôi lật: dùng công thức parity OLL.', 'One flipped double edge: use the OLL parity algorithm.'), A('Tới bạn: làm công thức để khối giải xong.', 'Your turn: run the algorithm to solve the cube.')], hint: A('Làm đúng công thức parity OLL một lần.', 'Run the OLL parity algorithm once.') }),
  u('sz4-pll', 'swap', 4, A('4×4: parity PLL', '4×4: PLL parity'), A('Hai cạnh đôi cần đổi chỗ: hiện chỉ ở 4×4', 'Two double edges to swap: only on even cubes'),
    [[ 'PARITY PLL: ở cuối chỉ cần đổi chỗ hai cạnh (và chỉ hai cạnh), điều không có ở 3×3 thật. Công thức: ' + PLLP + '. Nó đổi chỗ hai cạnh đôi bên cạnh nhau, không động tới góc và tâm.',
      'Sau đó làm tiếp bước PLL bình thường của 3×3. Khoảng một nửa số lần giải 4×4 gặp parity này.'],
      [ 'PLL PARITY: at the end exactly two edges need swapping and nothing else, which cannot happen on a real 3×3. The algorithm: ' + PLLP + '. It swaps two neighbouring double edges and leaves the corners and centres alone.',
      'Then continue with the normal 3×3 PLL step. About half of 4×4 solves meet this parity.']],
    { sol: PLLP, goal: 'solved', alg: PLLP, demo: '', say: [A('Đổi chỗ hai cạnh đôi.', 'Swap two double edges.'), A('Tới bạn: làm công thức parity PLL.', 'Your turn: run the PLL parity algorithm.')], hint: A('Làm đúng công thức parity PLL một lần.', 'Run the PLL parity algorithm once.') }),
  u('sz5-reduce', 'trophy', 5, A('5×5: rút gọn, không parity', '5×5: reduce, no parity'), A('Tâm 3×3, ba mảnh mỗi cạnh, rồi giải như 3×3', 'Centres of 3×3, three pieces per edge, then like a 3×3'),
    [[ 'Khối 5×5 giải bằng đúng phương pháp rút gọn: (1) mỗi mặt có tâm giữa cố định và 8 mảnh tâm cần ghép thành khối 3×3 cùng màu; (2) mỗi cạnh có 3 mảnh: ghép cả ba thành một cạnh ba (cạnh giữa đã đúng chỗ so với tâm giữa); (3) giải như 3×3.',
      'Khác 4×4: 5×5 KHÔNG có parity vì có tâm giữa cố định và số mảnh mỗi cạnh lẻ. Dùng lớp rộng Rw và lớp trong 2R, 3R (3R là lớp chính giữa).'],
      [ 'The 5×5 uses the same reduction method: (1) each face has a fixed middle centre and 8 centre pieces to group into a solid 3×3 block; (2) each edge has 3 pieces: join all three into one triple edge (the middle one is already right relative to the fixed centre); (3) solve like a 3×3.',
      'Unlike the 4×4 the 5×5 has NO parity, because it has fixed middle centres and an odd number of pieces per edge. Use wide turns Rw and inner slices 2R, 3R (3R is the middle slice).']],
    { sol: "Rw U Rw'", goal: 'centres', alg: '', demo: '', say: [A('Ghép tâm 3×3 trên mỗi mặt.', 'Build a 3×3 centre on every face.'), A('Tới bạn: đưa các tâm về cùng màu.', 'Your turn: bring each centre to one colour.')], hint: A('Hoàn tác bằng chính các nước lớp rộng đã làm.', 'Undo with the same wide-layer moves.') })
];
var out = units.map(function (o) {
  var e = X.make(o.size), p = o.play, setup = N.format(N.invert(N.parse(p.sol))), st = e.applySeq(e.SOLVED, setup), goal = G.make(p.goal, e, st);
  if (goal(st)) throw new Error(o.id + ': khởi đầu đã đạt mục tiêu');
  if (!goal(e.applySeq(st, p.sol))) throw new Error(o.id + ': lời giải mẫu không đạt mục tiêu');
  return Object.assign({}, o, { kw: o.size + 'x' + o.size + ' parity rubik cube khoi',  body: [o.body[0], o.body[1]], play: { setup: setup, solution: p.sol, goal: p.goal, focus: '', alg: p.alg, demo: p.demo || p.sol, hint: p.hint, say: p.say } });
});
fs.writeFileSync(path.join(R, 'data/sizes.json'), JSON.stringify({ v: 1, name: A('Cỡ khác', 'Other sizes'), short: A('2×2 nhập môn, 4×4 và 5×5: rút gọn + parity', '2×2 basics, 4×4 and 5×5: reduction + parity'), units: out }, null, 1));
console.log('đã ghi sizes.json:', out.length, 'bài');
