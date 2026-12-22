/* rb-notation.js - ký hiệu chuẩn Singmaster: U D L R F B, ' (ngược), 2 (nửa vòng).
 * Mở rộng: lát giữa M E S (M theo L, E theo D, S theo F), nước rộng r u f l d b = Rw Uw Fw Lw Dw Bw (2 lớp),
 * xoay cả khối x y z (x theo R, y theo U, z theo F). Trường face của split() là phần chữ ('R','Rw','r','M','x'...).
 * Hỗ trợ ngoặc nhóm: (L U B' U')(R L')  và (R U)2 / (R U)' .
 * API: RB.notation = { parse(str)->['L','U',"B'",...], tokens(str), format(moves), invert(seq), isMove(m),
 *   split(m)->{face,turns} (turns 1|2|3 = quarter thuận), join(face,turns) }.
 * seq có thể là chuỗi hoặc mảng nước. UMD: trình duyệt (window.RB.notation) và Node (module.exports). */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.notation = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  var FACES = 'URFDLB';
  function split(m) {
    var last = m.charAt(m.length - 1), s = last === '2' || last === "'" ? last : '', f = m.slice(0, m.length - s.length);
    return { face: f, turns: s === '' ? 1 : s === '2' ? 2 : 3 };
  }
  function join(face, turns) {
    turns = ((turns % 4) + 4) % 4;
    return turns === 0 ? '' : face + (turns === 1 ? '' : turns === 2 ? '2' : "'");
  }
  var MOVE_RE = /^(\d*[URFDLB]w?|[urfdlbMESxyz])(2|')?$/;   // nR = lớp đơn thứ n (2R) · nRw = n lớp (3Rw)
  function isMove(m) { return typeof m === 'string' && MOVE_RE.test(m); }
  function norm(s) { return String(s).replace(/[’‘´`]/g, "'").replace(/[\[\]]/g, function (c) { return c === '[' ? '(' : ')'; }); }

  // Tách thành token: nước đi, '(' , ')' kèm hậu tố nhóm. Ném lỗi nếu ký tự lạ.
  function tokens(str) {
    var s = norm(str), out = [], i = 0, c, glued = false, pm;
    while (i < s.length) {
      c = s.charAt(i);
      if (/\s|,/.test(c)) { i++; glued = false; continue; }
      if (/[0-9]/.test(c) && !glued && (pm = /^\d+[URFDLB]w?/.exec(s.slice(i)))) {   // tiền tố lớp: 2R, 3Rw
        i += pm[0].length; var t2 = pm[0];
        if (s.charAt(i) === '2') { t2 += '2'; i++; if (s.charAt(i) === "'") i++; } else if (s.charAt(i) === "'") { t2 += "'"; i++; }
        out.push(t2); continue;
      }
      if (/[URFDLBurfdlbMESxyz]/.test(c)) {
        var t = c; i++;
        if (/[URFDLB]/.test(c) && s.charAt(i) === 'w') { t += 'w'; i++; }
        if (s.charAt(i) === '2') { t += '2'; i++; if (s.charAt(i) === "'") i++; }
        else if (s.charAt(i) === "'") { t += "'"; i++; }
        out.push(t); glued = false;
      } else if (c === '(' || c === ')') { out.push(c); i++; glued = c === ')'; }
      else if (c === "'" || /[0-9]/.test(c)) { out.push(c); i++; } // hậu tố nhóm, xử lý ở parse
      else throw new Error('Ký tự không hợp lệ trong ký hiệu: "' + c + '"');
    }
    return out;
  }

  function invertMoves(arr) {
    var r = [];
    for (var i = arr.length - 1; i >= 0; i--) { var p = split(arr[i]); r.push(join(p.face, 4 - p.turns)); }
    return r;
  }
  function repeat(arr, n) { var r = []; for (var i = 0; i < n; i++) r = r.concat(arr); return r; }

  function parse(input) {
    if (Array.isArray(input)) { input.forEach(function (m) { if (!isMove(m)) throw new Error('Nước đi sai: ' + m); }); return input.slice(); }
    var tk = tokens(input), stack = [[]], i = 0, t;
    while (i < tk.length) {
      t = tk[i++];
      if (t === '(') stack.push([]);
      else if (t === ')') {
        if (stack.length < 2) throw new Error('Thừa dấu ")"');
        var grp = stack.pop(), n = 1, inv = false;
        while (i < tk.length && (tk[i] === "'" || /^[0-9]$/.test(tk[i]))) {
          if (tk[i] === "'") inv = !inv; else n = parseInt(tk[i], 10);
          i++;
        }
        if (inv) grp = invertMoves(grp);
        stack[stack.length - 1] = stack[stack.length - 1].concat(repeat(grp, n));
      } else if (isMove(t)) stack[stack.length - 1].push(t);
      else throw new Error('Dấu lạ: ' + t);
    }
    if (stack.length !== 1) throw new Error('Thiếu dấu ")"');
    return stack[0];
  }
  function format(moves) { return parse(moves).join(' '); }
  function invert(seq) { return invertMoves(parse(seq)); }

  return { parse: parse, tokens: tokens, format: format, invert: invert, isMove: isMove, split: split, join: join, FACES: FACES };
});
