/* rb-validate.js - kiểm khối 54 ô có thật sự giải được không, báo lỗi tiếng Việt dễ hiểu.
 * RB.validate(state) -> { ok:true } hoặc { ok:false, code, message, errors:[{code,message}] }.
 * Chấp nhận khối có tâm lệch (xoay khối/lát giữa). Mã: length, chars, count, centers, corners, edges, twist, flip, parity. UMD. */
(function (root, factory) {
  var api = factory(typeof module === 'object' && module.exports ? require('./rb-state.js') : function () { return root.RB.state; });
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.validate = api; }
})(typeof self !== 'undefined' ? self : this, function (ST) {
  var getState = typeof ST === 'function' ? ST : function () { return ST; };
  var FACES = 'URFDLB';
  var NAME = { U: 'trên', R: 'phải', F: 'trước', D: 'dưới', L: 'trái', B: 'sau' };
  // Ô của từng góc/cạnh theo thứ tự Kociemba (URF UFL ULB UBR DFR DLF DBL DRB / UR UF UL UB DR DF DL DB FR FL BL BR)
  var CORNERS = [[8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11], [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51]];
  var EDGES = [[5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25], [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14]];

  function fail(list) { return { ok: false, code: list[0].code, message: list[0].message, errors: list }; }
  function e(code, message) { return { code: code, message: message }; }
  function parity(perm) {
    var inv = 0, i, j;
    for (i = 0; i < perm.length; i++) for (j = i + 1; j < perm.length; j++) if (perm[i] > perm[j]) inv++;
    return inv % 2;
  }
  // tìm mảnh theo tập màu; trả {idx, ori} hoặc null
  function locate(state, pieces, size) {
    var perm = [], ori = [], i, k, cols, want, f, c, o, found, seen = {};
    var keys = pieces.map(function (p) { return p.map(function (x) { return FACES.charAt(Math.floor(x / 9)); }); });
    for (i = 0; i < pieces.length; i++) {
      cols = pieces[i].map(function (x) { return state.charAt(x); });
      found = -1; o = 0;
      for (k = 0; k < pieces.length; k++) {
        want = keys[k];
        // góc/cạnh: ô đầu tiên U/D (hoặc cạnh F/B...) quyết định hướng
        for (f = 0; f < size && found < 0; f++) {
          var ok = true;
          for (c = 0; c < size; c++) if (cols[(c + f) % size] !== want[c]) { ok = false; break; }
          if (ok) { found = k; o = f; }
        }
        if (found >= 0) break;
      }
      if (found < 0 || seen[found]) return null;
      seen[found] = 1; perm.push(found); ori.push(o);
    }
    return { perm: perm, ori: ori };
  }

  function validate(state) {
    var err = [], i, f, n, cnt = {};
    if (typeof state !== 'string' || state.length !== 54) return fail([e('length', 'Khối cần đủ 54 ô màu.')]);
    for (i = 0; i < 54; i++) {
      if (FACES.indexOf(state.charAt(i)) < 0) return fail([e('chars', 'Có ô chưa được tô màu hoặc màu không hợp lệ.')]);
      cnt[state.charAt(i)] = (cnt[state.charAt(i)] || 0) + 1;
    }
    for (i = 0; i < 6; i++) {
      f = FACES.charAt(i); n = cnt[f] || 0;
      if (n !== 9) err.push(e('count', 'Màu của mặt ' + NAME[f] + ' phải có đúng 9 ô, hiện có ' + n + ' ô.'));
    }
    if (err.length) return fail(err);
    // tâm có thể lệch hướng (đã xoay khối / lát giữa): xoay chuẩn hoá về tâm chuẩn trước khi kiểm
    var nz = getState().normalize(state);
    if (!nz) return fail([e('centers', 'Sáu ô giữa phải đủ sáu màu và đúng thứ tự như khối thật (tâm khối không tự đổi chỗ được).')]);
    state = nz.state;
    var c = locate(state, CORNERS, 3), g = locate(state, EDGES, 2);
    if (!c) err.push(e('corners', 'Có góc không ghép được thành một góc thật của khối (có màu bị lặp hoặc đối diện nhau trên cùng một góc).'));
    if (!g) err.push(e('edges', 'Có cạnh không ghép được thành một cạnh thật của khối (có màu bị lặp hoặc đối diện nhau trên cùng một cạnh).'));
    if (err.length) return fail(err);
    var tw = c.ori.reduce(function (a, b) { return a + b; }, 0) % 3;
    if (tw) err.push(e('twist', tw === 1 ? 'Có 1 góc bị xoay tại chỗ (cần xoay lại góc đó).' : 'Có 1 góc bị xoay tại chỗ theo chiều ngược lại (cần xoay lại góc đó).'));
    var fl = g.ori.reduce(function (a, b) { return a + b; }, 0) % 2;
    if (fl) err.push(e('flip', 'Có 1 cạnh bị lật ngược (hai màu của cạnh đó bị đổi chỗ).'));
    if (parity(c.perm) !== parity(g.perm)) err.push(e('parity', 'Có hai mảnh bị đổi chỗ cho nhau (ví dụ hai cạnh hoặc hai góc), cần đặt lại đúng chỗ.'));
    return err.length ? fail(err) : { ok: true };
  }
  return validate;
});
