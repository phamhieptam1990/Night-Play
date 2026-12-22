/* rb-scramble-net.js - hình TRẢI 6 MẶT của khối sau khi xáo (để đối chiếu với khối thật). Chữ thập ngang: U trên, L F R B giữa, D dưới.
 * API: RB.scrambleNet(seq: chuỗi|mảng nước) -> chuỗi SVG (màu theo RB.themes.colors(), mặt F ở giữa, U phía trên). Thứ tự ô theo RB.state (U R F D L B). */
(function () {
  var RB = window.RB = window.RB || {};
  var DEF = { U: '#f4f4f4', D: '#ffd500', F: '#17b350', B: '#2563eb', R: '#e53935', L: '#ff8a1f' };
  var POS = { U: [3, 0], L: [0, 3], F: [3, 3], R: [6, 3], B: [9, 3], D: [3, 6] };   // [cột, hàng] của khối 3x3 trong lưới 12x9
  var IDX = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };
  RB.scrambleNet = function (seq) {
    var st = RB.state, s = st.SOLVED, col = (RB.themes && RB.themes.colors && RB.themes.colors()) || DEF, out = '', f, i, p, c;
    try { s = st.applySeq(st.SOLVED, Array.isArray(seq) ? seq.join(' ') : String(seq)); } catch (e) { /* giữ khối đã giải */ }
    for (f in POS) for (i = 0; i < 9; i++) {
      p = POS[f]; c = col[s.charAt(IDX[f] + i)] || DEF[s.charAt(IDX[f] + i)];
      out += '<rect x="' + (p[0] + i % 3 + .06) + '" y="' + (p[1] + Math.floor(i / 3) + .06) + '" width=".88" height=".88" rx=".14" fill="' + c + '"/>';
    }
    return '<svg class="rbt-net" viewBox="0 0 12 9" role="img" aria-hidden="true" focusable="false">' + out + '</svg>';
  };
})();
