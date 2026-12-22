// Cấp 2 - Trung cấp: chữ thập ở đáy, mẹo ≤8 nước, F2L trực giác, OLL/PLL 2 bước, động tác ngón tay.
var C = require('./common.js');
var CROSS = 'c:DF c:DR c:DL c:DB';
module.exports = {
  id: 'mid', icon: 'layer', name: ['Trung cấp', 'Intermediate'], short: ['Chữ thập đáy, F2L trực giác, OLL/PLL 2 bước, ngón tay',
    'Bottom cross, intuitive F2L, 2-look OLL/PLL, finger tricks'],
  units: [
    { id: 'm-cross', icon: 'cross', kind: 'play', name: ['Chữ thập ở đáy', 'Cross on the bottom'], short: ['Lật trắng xuống đáy rồi ghép 4 cạnh', 'Flip white down, then build 4 edges'],
      body: [['Người giải nhanh để mặt trắng ở ĐÁY: nhìn thấy mặt trên và lớp giữa khi ráp, không phải lật khối. Khối bài này đã lật sẵn (trắng ở dưới); kéo ra NGOÀI khối để nghiêng góc nhìn và thấy mặt đáy.',
        'People who solve fast keep white on the BOTTOM: you can see the top and the middle layer as you build. This cube is already flipped (white on the bottom); drag OUTSIDE the cube to tilt the view and see the bottom.'],
        ['Mục tiêu: 4 cạnh trắng ở lớp dưới, mỗi cạnh khớp màu tâm bên cạnh. Đưa cạnh lên lớp trên, xoay lớp trên cho khớp màu bên, rồi xoay mặt đó xuống.',
          'Goal: 4 white edges on the bottom layer, each matching the side centre. Bring an edge up, turn the top layer to match its side colour, then turn that face down.']],
      play: C.play({ pre: 'x2', sol: "F R' F' D2 R U", demo: "F R' F' D2 R U", goal: CROSS, focus: 'D DF DR DL DB',
        hint: ['Đưa cạnh trắng lên lớp trên, khớp màu bên, rồi xoay mặt đó xuống.', 'Bring a white edge up, match its side colour, then turn that face down.'],
        say: [['Xem cách ghép chữ thập ở đáy.', 'Watch how the bottom cross is built.'], ['Tới bạn: ghép đủ 4 cạnh ở đáy.', 'Your turn: build all 4 edges on the bottom.']] }) },
    { id: 'm-tip', icon: 'bolt', kind: 'play', name: ['Mẹo: chữ thập ≤ 8 nước', 'Tip: cross in 8 moves or fewer'], short: ['Ngắm 15 giây, tìm cặp cạnh đi chung',
      'Inspect for 15 s, find edges that go together'],
      body: [['Chữ thập nào cũng giải được trong tối đa 8 nước. Mẹo: ngắm trước khi chạm (khoảng 15 giây), tìm hai cạnh có thể vào chỗ chỉ bằng một nước, và giữ cạnh đã xong khi làm cạnh' +
        'sau.', 'Any cross can be solved in 8 moves or fewer. Tip: look before you touch (about 15 s), find two edges that can go in with a single move, and keep finished edges safe while' +
        'you place the next.'],
        ['Làm xong cạnh nào thì nhớ chỗ nó đang ở: nhiều khi một nước vừa đưa cạnh mới vào vừa không phá cạnh cũ. Thử giải bài này trong đúng 6 nước.',
          'Remember where finished edges sit: often one move both places a new edge and keeps the old ones. Try to solve this one in 6 moves.']],
      play: C.play({ pre: 'x2', sol: "L' F D' R F2 U'", goal: CROSS, focus: 'D DF DR DL DB', hint: ['Tìm hai cạnh vào được bằng chung một nước.',
        'Find two edges that can enter with the same move.'],
        say: [['Ngắm 15 giây rồi mới bấm nhé.', 'Look for 15 s before you touch it.'], ['Thử giải trong ≤ 8 nước, càng ít càng giỏi.', 'Try 8 moves or fewer, fewer is better.']] }) },
    { id: 'm-f2l-basic', icon: 'corner', kind: 'cases', name: ['F2L trực giác: 4 ca chèn cơ bản', 'Intuitive F2L: 4 basic inserts'], short: ['Cặp góc + cạnh chèn vào khe bằng 3-4 nước',
      'Insert a corner + edge pair in 3-4 moves'],
      body: [['F2L = hai lớp đầu. Ý tưởng: ghép góc trắng và cạnh tầng giữa thành MỘT CẶP rồi chèn cả cặp vào khe. 4 ca chèn cơ bản ở dưới là nền cho mọi ca F2L.',
        'F2L = the first two layers. Idea: join a white corner and a middle edge into ONE PAIR and insert the pair into its slot. The 4 basic inserts below are the base for every F2L' +
        'case.'],
        ['Mỗi ca có ba màn: Nhận dạng (ca nào?), Tự bấm theo (làm từng nước), Áp vào khối xáo (ca đặt lên khối thật, bạn tự giải).',
          'Each case has three screens: Recognise (which case?), Type it (do each move), Apply to a scrambled cube (the case is placed on a real cube, you solve it).']],
      fig: 'f2l-pair', cases: C.ids('f2l', function (a) { return a.sec === 'Basic Inserts'; }) },
    { id: 'm-f2l-pair', icon: 'swap', kind: 'play', name: ['F2L: ghép cặp rồi chèn', 'F2L: pair up, then insert'], short: ['Tự nghĩ: tách cặp, ghép lại, chèn vào khe',
      'Think it through: split, rejoin, insert'],
      body: [['Khi cặp chưa ghép, đừng chèn vội. Đưa góc lên lớp trên, đưa cạnh lên cạnh góc, xoay lớp trên cho hai mảnh áp sát tạo thành cặp, rồi chèn xuống khe bằng cụm sexy move (R U R\'' +
        'U\').', 'When the pair is not joined, do not insert yet. Bring the corner up, bring the edge next to it, turn the top layer so they pair up, then drop the pair in with the sexy' +
        'move (R U R\' U\').'],
        ['Bài này là một ca F2L chưa quen: bạn tự tìm cách, không có công thức đưa sẵn.', 'This is an unfamiliar F2L case: find your own way, no algorithm is given.']],
      play: C.play({ sol: C.algOf('f2l-6'), goal: 'solved', focus: 'FR DFR', hint: ['Đưa góc và cạnh lên lớp trên, ghép thành cặp rồi chèn xuống.',
        'Bring the corner and edge up, pair them, then insert.'],
        say: [['Xem một cặp được ghép và chèn.', 'Watch a pair being joined and inserted.'], ['Tới bạn: ghép cặp rồi chèn vào khe phải-trước.',
          'Your turn: pair them and insert into the front-right slot.']] }) },
    { id: 'm-oll2-edges', icon: 'plus', kind: 'cases', name: ['OLL 2 bước: chữ thập vàng', 'Two-look OLL: yellow cross'], short: ['Chấm, chữ L, đường thẳng lên chữ thập',
      'Dot, L and line up to the cross'],
      body: [['OLL 2 bước chỉ cần 10 công thức. Bước 1: làm chữ thập vàng trên mặt U. Nhìn các cạnh vàng ở mặt trên: 0 cạnh = Chấm, 2 cạnh kề nhau = chữ L, 2 cạnh đối nhau = Đường thẳng.',
        'Two-look OLL needs only 10 algorithms. Step 1: make the yellow cross on U. Count yellow edges on top: 0 = Dot, 2 adjacent = L shape, 2 opposite = Line.'],
        ['Xoay lớp U cho đúng thế rồi chạy công thức; có thể phải làm hai lần.', 'Turn the U layer into the right position, then run the algorithm; you may need it twice.']],
      fig: 'oll-edges', cases: C.ids('oll2', function (a) { return /^oll2-(dot|L|line)$/.test(a.id); }) },
    { id: 'm-oll2-corners', icon: 'face', kind: 'cases', name: ['OLL 2 bước: góc vàng', 'Two-look OLL: yellow corners'], short: ['7 ca: Sune, Antisune, H, Pi, U, T, L',
      '7 cases: Sune, Antisune, H, Pi, U, T, L'],
      body: [['Bước 2: sau khi có chữ thập vàng, đếm góc vàng ở mặt U: 1 góc = Sune hoặc Antisune; 0 góc = H hoặc Pi; 2 góc = U, T hoặc L. Xoay U đến khi ca khớp hình rồi chạy công thức.',
        'Step 2: once you have the yellow cross, count yellow corners on U: 1 corner = Sune or Antisune; 0 corners = H or Pi; 2 corners = U, T or L. Turn U until the case matches, then run' +
        'it.']],
      fig: 'oll-corners', cases: C.ids('oll2', function (a) { return /^oll2-(sune|antisune|h|pi|u|t|l)$/.test(a.id); }) },
    { id: 'm-pll2-corners', icon: 'swap', kind: 'cases', name: ['PLL 2 bước: hoán góc', 'Two-look PLL: swap corners'], short: ['Có đèn pha hoặc không', 'With or without headlights'],
      body: [['PLL 2 bước dùng 6 công thức. Bước 1: đưa 4 góc về đúng chỗ. Tìm "đèn pha" (hai góc kề nhau cùng màu ở một mặt bên): có thì dùng A-perm với đèn pha ở sau, không có thì dùng' +
        'Y-perm.', 'Two-look PLL uses 6 algorithms. Step 1: put the 4 corners in place. Look for "headlights" (two adjacent corners with the same colour on a side): if yes use A-perm with' +
        'the headlights at the back, if none use Y-perm.']],
      fig: 'headlights', cases: C.ids('pll2', function (a) { return /^pll2-(a|y)$/.test(a.id); }) },
    { id: 'm-pll2-edges', icon: 'swap', kind: 'cases', name: ['PLL 2 bước: hoán cạnh', 'Two-look PLL: swap edges'], short: ['U-perm, H-perm, Z-perm', 'U-perm, H-perm, Z-perm'],
      body: [['Bước 2: góc đã đúng, chỉ còn cạnh. Một cạnh đã đúng = Ua hoặc Ub (xoay vòng 3 cạnh, phân biệt bằng chiều xoay). Không cạnh nào đúng: hai cặp đối nhau = H, hai cặp kề nhau =' +
        'Z.', 'Step 2: corners are done, only edges remain. One edge correct = Ua or Ub (cycle 3 edges, told apart by direction). No edge correct: opposite pairs = H, adjacent pairs = Z.']],
      cases: C.ids('pll2', function (a) { return /^pll2-(ua|ub|h|z)$/.test(a.id); }) },
    { id: 'm-fingers', icon: 'hand', kind: 'cases', hands: true, name: ['Động tác ngón tay', 'Finger tricks'], short: ['Tay nào làm nước nào để quay nhanh',
      'Which hand does which move for speed'],
      body: [['Đừng xoay bằng cả bàn tay: dùng ngón búng. Tay phải lo R, R\', U, F; tay trái lo L, L\', U\', D. Cầm khối nhẹ, ngón cái tựa phía dưới làm điểm tựa.',
        'Do not turn with the whole hand: flick with your fingers. The right hand does R, R\', U, F; the left does L, L\', U\', D. Hold the cube lightly, thumbs underneath as a rest.'],
        ['Ở màn Tự bấm theo, ô nước kế tiếp có ghi gợi ý tay nào làm. Đây là cách làm phổ biến, bạn có thể điều chỉnh cho hợp bàn tay.',
          'In the Type-it screen the next-move box shows which hand does it. These are common grips, adjust them to fit your hands.']],
      fig: 'hands', cases: ['trg-sexy', 'trg-sexy-rev', 'trg-sledge', 'trg-sune'] }
  ]
};
