/* check-algs.js - kiểm thư viện công thức landing/rubik/js/data/algs.json bằng bộ máy hình học (algs-engine.js).
 * Quy ước: U = mặt lớp cuối (vàng trên), không cần x2. Ca của công thức = S = invert(alg) áp lên khối xong.
 * OLL/COLL/cạnh: 2 lớp dưới của S còn nguyên (alg chỉ đụng lớp cuối) + mẫu duy nhất; PLL: lớp dưới nguyên + mặt U
 * đủ màu + ca duy nhất (mod AUF); F2L: chữ thập + 3 khe khác nguyên, khe FR bị phá; mẫu: bậc hữu hạn / thuộc tính.
 * Mọi nước (M r x…) tự mở rộng trong engine nên không có công thức "chờ V1". */
var fs = require('fs'), path = require('path'), E = require('./algs-engine.js');
var data = JSON.parse(fs.readFileSync(path.join(__dirname, '../../landing/rubik/js/data/algs.json'), 'utf8'));
var items = data.algs, fails = [], cnt = {}, S0 = E.SOLVED;
function bad(a, why) { fails.push(a.id + ': ' + why); }
function caseOf(alg) { return E.normRot(E.apply(S0, E.inverse(alg))); }
function topEdgesOri(s) { return [1, 3, 5, 7].filter(function (i) { return s.charAt(i) === 'U'; }).length; }
function topCornersOri(s) { return [0, 2, 6, 8].filter(function (i) { return s.charAt(i) === 'U'; }).length; }
function pat(s) { var o = ''; [0,1,2,3,4,5,6,7,8,45,46,47,9,10,11,18,19,20,36,37,38].forEach(function (i) { o += s.charAt(i) === 'U' ? '1' : '0'; }); return o; }
function sigOll(s) { var m = null; E.AUF.forEach(function (u) { var p = pat(E.apply(s, u)); if (m === null || p < m) m = p; }); return m; }
function sigPll(s) { var m = null; E.AUF.forEach(function (a) { E.AUF.forEach(function (b) { var p = E.apply(E.apply(s, a), b); if (m === null || p < m) m = p; }); }); return m; }
function f2lOK(s) { // chữ thập + 3 khe khác còn nguyên; chỉ lớp U và khe FR (góc DFR, cạnh FR) được lệch
  return E.FL.every(function (f) {
    var p = f.pos;
    if (p[1] === 1 || f.face === 'U' || (p[0] === 1 && p[2] === 1 && p[1] <= 0)) return true;
    return s.charAt(f.index) === S0.charAt(f.index);
  });
}
function relabel(s) { var m = {}; [4, 13, 22, 31, 40, 49].forEach(function (c) { m[s.charAt(c)] = S0.charAt(c); }); return s.split('').map(function (c) { return m[c]; }).join(''); }
function f2lCase(alg) {
  var s = E.apply(S0, E.inverse(alg)), r = ['', 'y', 'y2', "y'"], solvedC = pairClass(E.apply(S0, 'U'));
  for (var k = 0; k < 4; k++) { var t = relabel(r[k] ? E.apply(s, r[k]) : s); if (t !== S0 && f2lOK(t) && pairClass(t) !== solvedC) return t; }
  return null;
}
function f2lPair(s) { return locate(s, [1, -1, 1]) + '/' + locate(s, [1, 0, 1]); }
var seen = { oll: {}, pll: {}, f2l: {}, coll: {} };
function order(alg) { var s = E.apply(S0, alg), t = s, n = 1; while (t !== S0 && n < 1300) { t = E.apply(t, alg); n++; } return t === S0 ? n : 0; }
var preds = {
  superflip: function (s) { return E.FL.every(function (f) { var c = f.pos.filter(function (v) { return v; }).length; return c === 3 ? s.charAt(f.index) === S0.charAt(f.index) : c === 2 ? s.charAt(f.index) !== S0.charAt(f.index) : true; }); },
  checker: function (s) { return 'URFDLB'.split('').every(function (F) { var b = 'URFDLB'.indexOf(F) * 9; return [0,2,6,8].every(function (k) { return s[b + k] === s[b]; }) && [1,3,5,7].every(function (k) { return s[b + 1] === s[b + k]; }) && s[b] !== s[b + 1]; }); },
  fourspots: function (s) {
    var opp = { R: 'L', L: 'R', F: 'B', B: 'F' };
    return E.uniform(s, 'U') && E.uniform(s, 'D') && 'RFBL'.split('').every(function (F) {
      var b = 'URFDLB'.indexOf(F) * 9; return [0,1,2,3,5,6,7,8].every(function (k) { return s[b + k] === opp[F]; }) && s[b + 4] === F;
    });
  },
  dots: function (s) { return 'URFDLB'.split('').every(function (F) { var b = 'URFDLB'.indexOf(F) * 9; return [0,1,2,3,5,6,7,8].every(function (k) { return s[b + k] === s[b]; }) && s[b] !== s[b + 4]; }); }
};
items.forEach(function (a) {
  cnt[a.group] = (cnt[a.group] || 0) + 1;
  var algs = [a.alg].concat(a.alts || []), main = a.alg, S, k = a.check;
  try {
    algs.forEach(function (al, idx) {
      var s = caseOf(al), tag = idx ? 'alt' + idx : 'chính';
      if (k === 'oll' || k === 'oll2' || k === 'coll') {
        if (!E.lowerIntact(s)) return bad(a, tag + ' làm hỏng 2 lớp dưới');
        if (k === 'oll' && E.uniform(s, 'U')) return bad(a, tag + ' không đổi hướng mặt U');
        if (k === 'oll2' && topEdgesOri(s) !== a.edges) return bad(a, tag + ' số cạnh vàng ' + topEdgesOri(s) + ' != ' + a.edges);
        if (k === 'coll') {
          if (topEdgesOri(s) !== 4) return bad(a, tag + ' cạnh chưa vàng hết');
          if (topCornersOri(s) === 4) return bad(a, tag + ' góc đã vàng (là PLL)');
        }
        var sg = k === 'coll' ? sigPll(s) : sigOll(s);
        if (idx === 0) S = sg; else if (sg !== S) bad(a, tag + ' khác ca chính');
        if (idx === 0 && k === 'oll') { if (seen.oll[sg]) bad(a, 'trùng ca ' + seen.oll[sg]); seen.oll[sg] = a.id; }
        if (idx === 0 && k === 'coll') { if (seen.coll[sg]) bad(a, 'trùng ca ' + seen.coll[sg]); seen.coll[sg] = a.id; }
      } else if (k === 'pll') {
        if (!E.lowerIntact(s)) return bad(a, tag + ' làm hỏng 2 lớp dưới');
        if (!E.uniform(s, 'U')) return bad(a, tag + ' làm lệch hướng mặt U');
        if (E.AUF.indexOf('') >= 0 && E.AUF.some(function (u) { return E.apply(S0, u) === s; })) return bad(a, tag + ' không đổi hoán vị');
        var sp = sigPll(s);
        if (idx === 0) S = sp; else if (sp !== S) bad(a, tag + ' khác ca chính');
        if (idx === 0 && !a.dupOK) { if (seen.pll[sp]) bad(a, 'trùng ca ' + seen.pll[sp]); seen.pll[sp] = a.id; }
      } else if (k === 'f2l') {
        var t = f2lCase(al); // alg có y/d có thể giải khe khác: xoay + gán lại nhãn tâm để về khe FR
        if (!t) return bad(a, tag + ' làm hỏng chữ thập/khe khác hoặc không phá khe nào');
        var pc = pairClass(t);
        if (idx === 0) S = pc; else if (pc !== S) bad(a, tag + ' khác ca của alg chính');
        if (idx === 0 && !a.dupOK) { if (seen.f2l[pc]) bad(a, 'trùng ca ' + seen.f2l[pc]); seen.f2l[pc] = a.id; }
      } else if (k === 'order') { if (!order(al)) bad(a, tag + ' bậc không hữu hạn'); }
      else if (preds[k]) { if (!preds[k](E.apply(S0, al))) bad(a, tag + ' không ra mẫu ' + k); if (!order(al)) bad(a, 'bậc vô hạn'); }
      else if (k === 'rot') { if (E.apply(S0, al).length !== 54) bad(a, 'lỗi'); }
      else bad(a, 'check lạ: ' + k);
    });
  } catch (e) { bad(a, 'lỗi: ' + e.message); }
});
function sigF2l(s) { return pairClass(s); }
function pairClass(s) { // vị trí 2 mảnh (góc DFR, cạnh FR) sau khi xoay U để chuẩn hoá: tìm chỗ chúng nằm
  var best = null;
  E.AUF.forEach(function (u) {
    var t = E.apply(s, u), r = [];
    [[1,-1,1],[1,0,1]].forEach(function (pc) { r.push(locate(t, pc)); });
    var k = r.join('/'); if (best === null || k < best) best = k;
  });
  return best;
}
function locate(t, pc) { // các ô mang đúng màu của mảnh gốc pc: trả về toạ độ + hướng
  var want = E.FL.filter(function (f) { return f.pos.join() === pc.join(); }).map(function (f) { return S0.charAt(f.index); }).sort().join('');
  var out = [];
  var byPos = {};
  E.FL.forEach(function (f) { var k = f.pos.join(); (byPos[k] = byPos[k] || []).push(f); });
  Object.keys(byPos).forEach(function (k) {
    var fl = byPos[k], cols = fl.map(function (f) { return t.charAt(f.index); }).sort().join('');
    if (cols === want && fl.length === want.length) out.push(k + ':' + fl.map(function (f) { return f.face + t.charAt(f.index); }).join(''));
  });
  return out.join(';');
}
console.log(Object.keys(cnt).map(function (g) { return g + ' ' + cnt[g]; }).join(' | '));
if (fails.length) { console.log('✗ ' + fails.length + ' lỗi'); fails.slice(0, 60).forEach(function (f) { console.log('  ' + f); }); process.exit(1); }
console.log('✓ tất cả đạt (' + items.length + ' công thức, 0 chờ V1)');
