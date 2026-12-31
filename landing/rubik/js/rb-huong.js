/* rb-huong.js - MỘT nguồn cho "hướng chuẩn" người dùng nhìn thấy, dùng cho mọi cỡ 2..5. Mặc định VÀNG TRÊN, TRẮNG ĐÁY, XANH LÁ TRƯỚC; người dùng
 * đổi được ở Cài đặt > Cách cầm khối (RB.set 'hold' = màu mặt U + màu mặt F). Bài học và khoá học luôn cầm theo LESSON (vàng trên, xanh lá trước).
 * RB.state.SOLVED (trắng trên) giữ nguyên nghĩa cho bộ giải/kiểm/quét/bịt mắt. Ngoại lệ còn trắng trên: quét + nhập màu khối thật, bịt mắt, xáo WCA ở Hẹn giờ.
 * "Màu các mặt" (faces) = chuỗi 6 chữ theo thứ tự U R F D L B: màu đang nằm ở từng mặt. Cỡ lẻ đọc ở tâm; cỡ chẵn không có tâm nên rb-anim.js theo dõi.
 * API: RB.home = { FACES (của người dùng), LESSON, WHITE, state(eng, faces), apply(seq, eng, faces), paint(st, faces), colour(face), custom(), ref(),
 *   facesOf(u, f), sides(u), solvedFaces(st), next(faces, move, st), read(faces, st, n), path(from, to), keep(eng, st, sol, faces), note(kind) }. */
(function () {
  var RB = window.RB = window.RB || {}, ORDER = 'URFDLB', LESSON = 'DLFURB', OPP = { U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' }, cache = {};
  function pseudo(faces) { return faces.split('').map(function (c) { return new Array(10).join(c); }).join(''); }
  function centres(st) { var n = Math.sqrt(st.length / 6), o = '', f; for (f = 0; f < 6; f++) o += st.charAt(f * n * n + (n * n - 1) / 2); return o; }
  function turn(faces, move) { return centres(RB.state.applyMove(pseudo(faces), move)); }
  var ROT = [[]];
  ['x', 'y', 'z'].forEach(function (a) { ['', "'", '2'].forEach(function (s) { ROT.push([a + s]); }); });
  ROT.slice(1).forEach(function (a) { ROT.slice(1, 10).forEach(function (b) { ROT.push(a.concat(b)); }); });
  function path(from, to) {
    for (var i = 0; i < ROT.length; i++) if (ROT[i].reduce(turn, from) === to) return ROT[i].slice();
    return null;
  }
  function facesOf(u, f) {   // hướng có màu u ở trên, f ở trước; cặp không hợp lệ: null
    for (var i = 0; i < ROT.length; i++) { var s = ROT[i].reduce(turn, ORDER); if (s.charAt(0) === u && s.charAt(2) === f) return s; }
    return null;
  }
  var held = null, drop = function () { held = null; };   // nhớ tạm (đọc mỗi khung hình), đổi cài đặt thì đọc lại
  addEventListener('rb:set', drop); addEventListener('storage', drop);
  function user() {
    if (held) return held;
    var h = 'DF'; try { h = (JSON.parse(localStorage.getItem('rb-set')) || {}).hold || h; } catch (e) { /* mặc định */ }
    return (held = facesOf(h.charAt(0), h.charAt(1)) || LESSON);
  }
  function paint(st, faces) { return st.replace(/[URFDLB]/g, function (c) { return faces.charAt(ORDER.indexOf(c)); }); }
  function state(e, faces) { e = e || RB.state; faces = faces || user(); var k = e.N + faces; return cache[k] || (cache[k] = paint(e.SOLVED, faces)); }
  function solvedFaces(st) {   // khối đã giải (hướng bất kỳ): màu từng mặt đọc thẳng; chưa giải: null
    var q = st.length / 6, o = '', f, i, c;
    for (f = 0; f < 6; f++) { c = st.charAt(f * q); if (o.indexOf(c) >= 0) return null; for (i = 1; i < q; i++) if (st.charAt(f * q + i) !== c) return null; o += c; }
    return o;
  }
  var NOTE = {   // dòng ngắn báo chỗ nào còn cầm trắng trên (real: chữ nhỏ trên nút Giải; wca: góc thẻ công thức xáo)
    real: ['cầm trắng trên', 'white on top'],
    scan: ['Khối thật: cầm TRẮNG trên, xanh lá trước.', 'Real cube: WHITE on top, green in front.'],
    wca: ['WCA: cầm TRẮNG trên', 'WCA: WHITE on top'],
    bld: ['Bịt mắt theo bảng chữ cái chuẩn: cầm TRẮNG trên, xanh lá trước.', 'Blindfold uses the standard letter scheme: WHITE on top, green in front.'],
    lesson: ['Bài này cầm VÀNG ở trên, xanh lá trước.', 'This lesson holds YELLOW on top, green in front.']
  };
  RB.home = {
    LESSON: LESSON, WHITE: ORDER, state: state, path: path, paint: paint, facesOf: facesOf, solvedFaces: solvedFaces,
    get FACES() { return user(); },
    apply: function (seq, e, faces) { e = e || RB.state; return e.applySeq(state(e, faces), seq); },
    colour: function (face) { return user().charAt(ORDER.indexOf(face)); },
    sides: function (u) { return ORDER.split('').filter(function (f) { return f !== u && f !== OPP[u]; }); },
    custom: function () { return user() !== LESSON; },
    ref: function () {   // hướng chuẩn của màn đang mở
      var c = document.body.classList; return c.contains('rb-bld') ? ORDER : c.contains('rb-lesson') || c.contains('rb-crs') ? LESSON : user();
    },
    next: function (faces, move, st) {   // màu các mặt sau một nước: khối vừa giải xong thì đọc thật, xoay cả khối thì xoay theo, xoay lớp giữ nguyên
      return solvedFaces(st) || (/^[xyz]/.test(move) ? turn(faces, move) : faces);
    },
    read: function (faces, st, n) { return n % 2 ? centres(st) : faces; },
    keep: function (e, st, sol, faces) {   // lời giải cỡ chẵn có thể về đích ở hướng khác: thêm nước x/y/z đưa về đúng hướng đang cầm
      var end = solvedFaces(e.applySeq(st, sol.moves.join(' '))), rot = end && path(end, faces); if (!rot || !rot.length) return sol;
      var ph = (sol.phases || []).map(function (p) { return Object.assign({}, p); }); if (ph.length) ph[ph.length - 1].to += rot.length;
      return { moves: sol.moves.concat(rot), phases: ph };
    },
    note: function (kind) { var p = NOTE[kind]; return RB.i18n && RB.i18n.lang === 'en' ? p[1] : p[0]; }
  };
})();
