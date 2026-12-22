// Cấp 3 - Nâng cao (phần 2): look-ahead, X-cross, nhập môn Roux (khối 1x2x3, CMLL, LSE với M U), nhập môn ZZ (EOLine).
var C = require('./common.js');
exports.units = [
  { id: 'a-look', icon: 'eye', kind: 'info', name: ['Look-ahead: nhìn trước', 'Look-ahead'], short: ['Mắt đi trước tay một cặp', 'Eyes one pair ahead of the hands'],
    body: [['Look-ahead là vừa làm cặp F2L này vừa tìm cặp kế tiếp, để tay không bao giờ phải dừng chờ mắt. Đây là khác biệt lớn nhất giữa người giải 40 giây và 15 giây.',
      'Look-ahead is finding the next F2L pair while you finish the current one, so your hands never wait for your eyes. It is the biggest difference between a 40 s and a 15 s solver.'],
      ['Cách tập: (1) giải chậm nhưng liền mạch, không dừng; (2) trước khi chèn cặp, liếc tìm góc và cạnh của cặp sau; (3) dùng cụm U-nhẹ để xoay mảnh vào tầm mắt mà không phá cặp đang' +
        'làm.', 'How to practise: (1) solve slowly but without pauses; (2) before inserting a pair, glance for the corner and edge of the next one; (3) use light U turns to bring pieces' +
        'into view without breaking the current pair.']],
    fig: 'lookahead' },
  { id: 'a-xcross', icon: 'cross', kind: 'play', name: ['X-cross: chữ thập + cặp đầu', 'X-cross: cross plus first pair'], short: ['Ghép chữ thập và một cặp F2L cùng lúc',
    'Build the cross and one F2L pair together'],
    body: [['X-cross là chữ thập đáy có sẵn MỘT cặp góc + cạnh trong khe. Cặp đầu tiên vừa làm vừa ráp chữ thập, tiết kiệm cả một bước F2L.',
      'X-cross is the bottom cross with ONE corner + edge pair already in its slot. You build the first pair while building the cross, saving a whole F2L step.'],
      ['Khi ngắm chữ thập, hãy nhìn thêm: góc và cạnh của khe phải-trước có đi cùng nhau được không? Thử bài này.',
        'While inspecting the cross, also check: can the corner and edge of the front-right slot travel together? Try this one.']],
    play: C.play({ pre: 'x2', sol: "R U R' D F' D2 R", goal: 'c:DF c:DR c:DL c:DB c:DFR c:FR', focus: 'D DF DR DL DB DFR FR',
      hint: ['Làm chữ thập trước, rồi tìm nước chèn cặp vào khe phải-trước.', 'Build the cross first, then find the move that inserts the pair into the front-right slot.'],
      say: [['Chữ thập cộng một cặp.', 'Cross plus a pair.'], ['Tới bạn: chữ thập và cặp phải-trước.', 'Your turn: cross and front-right pair.']] }) },
  { id: 'a-roux1', icon: 'layer', kind: 'play', name: ['Roux: khối 1×2×3 bên trái', 'Roux: the 1×2×3 block on the left'], short: ['Giải một khối 1×2×3 ở tầng trái bằng L U R',
    'Build a 1×2×3 block on the left with L U R'],
    body: [['Roux là phương pháp khác CFOP: làm khối 1×2×3 ở bên trái (dài 3 mảnh, rộng 2 lớp), rồi khối thứ hai bên phải, sau đó chỉ xoay lớp giữa M và U.',
      'Roux is different from CFOP: build a 1×2×3 block on the left (3 long, 2 layers), then a second one on the right, then use only the middle slice M and U.'],
      ['Khối đầu gồm 3 cạnh (DL, FL, BL) và 2 góc (DFL, DBL), cùng tâm L. Hãy làm khối này trên khối đã xáo.',
        'The first block is 3 edges (DL, FL, BL) and 2 corners (DFL, DBL), plus the L centre. Build it on the scrambled cube.']],
    play: C.play({ sol: "L U L' U' F' U F L2", goal: 'DL FL BL DFL DBL', focus: 'L DL FL BL DFL DBL', hint: ['Ghép từng mảnh của khối: cạnh trước, rồi cạnh sau, rồi hai góc.',
      'Join the pieces one by one: front edge, back edge, then the two corners.'],
      say: [['Khối 1×2×3 của Roux.', 'The Roux 1×2×3 block.'], ['Tới bạn: làm khối bên trái.', 'Your turn: build the left block.']] }) },
  { id: 'a-cmll', icon: 'corner', kind: 'cases', name: ['Roux: CMLL', 'Roux: CMLL'], short: ['Xoay hoán 4 góc lớp trên cùng lúc', 'Orient and permute the 4 top corners at once'],
    body: [['CMLL (Corners of the Last Layer) xếp cả 4 góc lớp trên, bỏ qua cạnh, vì ở Roux cạnh để dành cho giai đoạn cuối chỉ dùng M và U. Có 42 ca; đây là hai ca mở đầu.',
      'CMLL (Corners of the Last Layer) solves all 4 top corners and ignores the edges, because in Roux edges are left for the final M-and-U stage. There are 42 cases; here are two to' +
      'start.']],
    cases: ['coll-u-1', 'coll-t'] },
  { id: 'a-lse', icon: 'swap', kind: 'play', name: ['Roux: LSE chỉ với M và U', 'Roux: LSE with only M and U'], short: ['6 cạnh cuối: xoay lát giữa M và lớp trên U',
    'Last six edges: the M slice and the U layer'],
    body: [['Sau CMLL, 6 cạnh cuối (LSE) chỉ cần xoay lát giữa M và lớp trên U; các mặt khác giữ nguyên. Cầm khối cố định, tay phải lo U, ngón vòng tay trái đẩy M lên xuống.',
      'After CMLL the last six edges (LSE) need only the M slice and the U layer; every other face stays put. Hold the cube still: the right hand does U, the left ring finger pushes M up' +
      'and down.'],
      ['Bài này xáo khối chỉ bằng M và U. Giải bằng M và U thôi.', 'This one is scrambled with only M and U. Solve it with only M and U.']],
    play: C.play({ sol: "M U' M' U2 M U M' U'", goal: 'solved', focus: '', hint: ['Chỉ dùng M, M\' và U, U\'. Ghép cạnh vào lớp trên rồi M để đẩy xuống.',
      'Use only M, M\' and U, U\'. Set up edges on top, then M to bring them down.'],
      say: [['Chỉ M và U thôi nhé.', 'Only M and U.'], ['Tới bạn: giải bằng M và U.', 'Your turn: solve with M and U.']] }) },
  { id: 'a-zz', icon: 'bolt', kind: 'play', name: ['ZZ: EOLine', 'ZZ: EOLine'], short: ['Định hướng cả 12 cạnh + hai cạnh đáy DF DB', 'Orient all 12 edges plus DF and DB'],
    body: [['ZZ làm EOLine trước: mọi cạnh được "định hướng" (không còn cạnh bị lật) cộng hai cạnh DF và DB đặt vào chỗ. Sau bước này, cả khối giải tiếp chỉ bằng R, L, U, D, không cần xoay' +
      'F hoặc B lẻ.', 'ZZ starts with EOLine: every edge is oriented (none flipped) and DF and DB are placed. After that the rest can be solved with only R, L, U, D, no quarter turns of F' +
      'or B.'],
      ['Cạnh "đúng hướng" là cạnh có thể về chỗ mà không cần xoay F hoặc B một phần tư. Bài này có sẵn vài cạnh lật.',
        'An edge is "oriented" if it can reach its place without quarter turns of F or B. This cube has a few flipped edges.']],
    play: C.play({ sol: "F' L U2 B R' F", goal: 'eo DF DB', focus: 'DF DB', hint: ['Nước F và B một phần tư lật 4 cạnh; hãy dùng chúng để sửa cạnh lật, rồi đưa DF và DB về chỗ.',
      'Quarter turns of F and B flip 4 edges; use them to fix flipped edges, then bring DF and DB home.'],
      say: [['EOLine của ZZ.', 'The ZZ EOLine.'], ['Tới bạn: định hướng cạnh và đặt DF, DB.', 'Your turn: orient edges and place DF and DB.']] }) }
];
