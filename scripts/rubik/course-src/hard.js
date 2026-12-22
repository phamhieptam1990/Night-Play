// Cấp 4 - Cực khó: COLL, Winter Variation (khái niệm), kiểm soát cạnh, FMC (giải ít nước, so với tối ưu của RB.solver).
var C = require('./common.js');
var COLL = C.ids('coll');
module.exports = {
  id: 'pro', icon: 'trophy', name: ['Cực khó', 'Expert'], short: ['COLL, Winter Variation, kiểm soát cạnh, FMC', 'COLL, Winter Variation, edge control, FMC'],
  units: [
    { id: 'p-coll-1', icon: 'corner', kind: 'cases', name: ['COLL (1/2)', 'COLL (1/2)'], short: ['Xếp trọn 4 góc, cạnh đã vàng · 5 ca', 'Solve all 4 corners, edges oriented · 5 cases'],
      body: [['COLL (Corners of Last Layer) xoay VÀ hoán cả 4 góc lớp cuối khi cạnh đã có chữ thập vàng, để lại tối đa 1 hoặc 2 bước hoán cạnh (EPLL) thay vì cả OLL + PLL.',
        'COLL (Corners of the Last Layer) orients AND permutes all 4 last-layer corners when the cross is done, leaving only an EPLL instead of a full OLL + PLL.'],
        ['Nhận dạng bằng hình mặt U (Sune, Antisune, Pi, U, T, L, H) cộng vị trí đèn pha ở mặt bên.',
          'Recognise it from the U-face shape (Sune, Antisune, Pi, U, T, L, H) plus where the headlights are on the sides.']],
      fig: 'oll-corners', cases: COLL.slice(0, 5) },
    { id: 'p-coll-2', icon: 'corner', kind: 'cases', name: ['COLL (2/2)', 'COLL (2/2)'], short: ['5 ca còn lại', 'The other 5 cases'],
      body: [['Học COLL theo từng họ: cùng một hình trên mặt U nhưng khác cách hoán góc. Lặp từng ca đến khi nhận ra trong dưới một giây.',
      'Learn COLL by family: the same U-face shape with different corner permutations. Repeat each case until you recognise it in under a second.']],
      fig: 'oll-corners', cases: COLL.slice(5) },
    { id: 'p-winter', icon: 'eye', kind: 'info', name: ['Winter Variation', 'Winter Variation'], short: ['Chèn cặp F2L cuối sao cho góc lớp trên đã định hướng',
      'Insert the last pair while orienting the last-layer corners'],
      body: [['Winter Variation (WV) dùng khi lớp cuối đã có chữ thập vàng (cạnh đã định hướng) nhưng còn một cặp F2L: công thức chèn cặp đó VÀ định hướng luôn 4 góc, nên bạn bỏ qua bước' +
        'OLL và đi thẳng tới PLL.', 'Winter Variation (WV) is used when the last layer edges are already oriented (yellow cross) but one F2L pair is left: the algorithm inserts that pair' +
        'AND orients the 4 corners, so you skip OLL and go straight to PLL.'],
        ['Đây là khái niệm nâng cao: bộ WV đầy đủ có khoảng 30 công thức. Trước hết, tập nhận ra tình huống: cặp cuối chưa vào, và cạnh lớp trên đã vàng hết.',
          'This is an advanced idea: the full WV set has around 30 algorithms. First practise spotting the situation: one pair left, and all the top edges already yellow.']],
      fig: 'winter' },
    { id: 'p-edge', icon: 'plus', kind: 'info', name: ['Kiểm soát cạnh', 'Edge control'], short: ['Giữ hoặc tạo cạnh vàng ngay trong F2L', 'Keep or build yellow edges during F2L'],
      body: [['Kiểm soát cạnh (edge control) là chọn cách chèn cặp F2L sao cho các cạnh vàng ở lớp trên KHÔNG bị phá, hoặc còn tạo thêm được cạnh vàng. Mục tiêu: sau F2L, mặt U đã có chữ' +
        'thập hoặc ít nhất đã có chữ L.',
        'Edge control means choosing an F2L insertion that does NOT break the yellow edges on top, or even adds one. The goal: after F2L the U face already has a cross or at least an L.'],
        ['Quy tắc nhỏ: khi hai cách chèn đều ổn, chọn cách làm các cạnh vàng ở trên nhiều hơn. Chỉ cần thêm thói quen quan sát mà không cần học thêm công thức.',
          'Rule of thumb: when two inserts are equally good, choose the one that leaves more yellow edges on top. It only needs a habit of looking, no new algorithms.']],
      fig: 'edge-control' },
    { id: 'p-fmc-1', icon: 'target', kind: 'fmc', name: ['FMC: khởi động', 'FMC: warm-up'], short: ['Scramble 8 nước, giải ít nước nhất có thể',
      '8-move scramble, solve in as few moves as you can'],
      body: [['FMC (Fewest Moves Challenge) chấm bằng SỐ NƯỚC, không phải thời gian. Bạn được nghĩ bao lâu cũng được, thử, hoàn tác và tìm lời giải ngắn nhất.',
        'FMC (Fewest Moves Challenge) is scored in MOVES, not time. Take as long as you like: try, undo, and look for the shortest solution.'],
        ['Mỗi nước một phần tư vòng tính 1, nửa vòng tính 1. Khi xong, bạn sẽ thấy số nước của mình so với lời giải tối ưu của bộ giải.',
          'Each quarter or half turn counts 1. When you finish you see your move count against the solver\'s optimal solution.']],
      fmc: { scramble: C.scramble(8, 11) } },
    { id: 'p-fmc-2', icon: 'target', kind: 'fmc', name: ['FMC: vừa', 'FMC: medium'], short: ['Scramble 12 nước', '12-move scramble'],
      body: [['Bí quyết FMC: tìm một khối nhỏ (2×2×2 hoặc 2×2×3) bằng ít nước, rồi mở rộng. Ghi lại các nước mình thử và hoàn tác nếu bí.',
      'FMC trick: find a small block (2×2×2 or 2×2×3) in few moves, then extend it. Note the moves you try and undo if you get stuck.']],
      fmc: { scramble: C.scramble(12, 23) } },
    { id: 'p-fmc-3', icon: 'target', kind: 'fmc', name: ['FMC: khó', 'FMC: hard'], short: ['Scramble 16 nước', '16-move scramble'],
      body: [['Lời giải 20 nước là tối đa của mọi khối. Đạt trong 22 nước là rất giỏi khi chưa có máy hỗ trợ.',
      'Any cube can be solved in 20 moves at most. Finishing in 22 with no computer help is very good.']],
      fmc: { scramble: C.scramble(16, 37) } }
  ]
};
