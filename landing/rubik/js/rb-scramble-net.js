/* rb-scramble-net.js - hình TRẢI 6 MẶT của khối sau khi xáo (để đối chiếu với khối thật). Chữ thập ngang: U trên, L F R B giữa, D dưới.
 * API: RB.scrambleNet(seq: chuỗi|mảng nước) -> chuỗi SVG (màu theo RB.themes.colors(), mặt F ở giữa, U phía trên). Thứ tự ô theo RB.state (U R F D L B). */
(function () {
  var RB = window.RB = window.RB || {};
  var DEF = { U: '#f4f4f4', D: '#ffd500', F: '#17b350', B: '#2563eb', R: '#e53935', L: '#ff8a1f' };
  var POS = { U: [3, 0], L: [0, 3], F: [3, 3], R: [6, 3], B: [9, 3], D: [3, 6] };   // [cột, hàng] của khối 3x3 trong lưới 12x9
  var IDX = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };
  RB.scrambleNet = function (seq) {
    var st = RB.dim.eng(), n = st.N, cs = 3 / n, s = st.SOLVED, col = (RB.themes && RB.themes.colors && RB.themes.colors()) || DEF, out = '', f, i, p, c;
    try { s = st.applySeq(st.SOLVED, Array.isArray(seq) ? seq.join(' ') : String(seq)); } catch (e) { /* giữ khối đã giải */ }
    for (f in POS) for (i = 0; i < n * n; i++) {
      p = POS[f]; c = col[s.charAt(IDX[f] * n * n / 9 + i)] || DEF[s.charAt(IDX[f] * n * n / 9 + i)];
      out += '<rect x="' + (p[0] + (i % n) * cs + .06 * cs) + '" y="' + (p[1] + Math.floor(i / n) * cs + .06 * cs) + '" width="' + .88 * cs + '" height="' + .88 * cs +
        '" rx="' + .14 * cs + '" fill="' + c + '"/>';
    }
    return '<svg class="rbt-net" viewBox="0 0 12 9" role="img" aria-hidden="true" focusable="false">' + out + '</svg>';
  };
})();
