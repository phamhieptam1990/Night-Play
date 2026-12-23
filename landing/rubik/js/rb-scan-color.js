/* rb-scan-color.js - phân loại màu cho quét camera (thuần tính toán, chạy được cả Node để kiểm).
 * RB.scanColor = { toLab(rgb), median(arr), classify(rgb54) -> { letters, margin[54] }, cellIndexMap(face) -> mảng 9 chỉ số Kociemba, TOPS }.
 * rgb54: 54 mẫu [r,g,b] theo THỨ TỰ Kociemba (U R F D L B x 9); ô giữa (4) của mỗi mặt là tâm = nhãn mặt đó.
 * Cách làm: LAB -> trọng số nhẹ cho độ sáng (đèn vàng/webcam tối) -> k-means 6 tâm khởi tạo từ 6 ô tâm,
 * mỗi vòng gán TỐI ƯU (Hungarian) đúng 8 ô không phải tâm cho mỗi màu. UMD. */
(function (root, factory) {
  var api = factory(typeof module === 'object' && module.exports ? require('./rb-state.js') : function () { return root.RB.state; });
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.RB = root.RB || {}; root.RB.scanColor = api; }
})(typeof self !== 'undefined' ? self : this, function (ST) {
  var getState = typeof ST === 'function' ? ST : function () { return ST; };
  var FACES = 'URFDLB';
  var NORMAL = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };
  // mặt nào nằm PHÍA TRÊN khi quét mặt đó (hướng dẫn: F R B L xoay quanh trục đứng, rồi nghiêng lấy U, lật nửa vòng lấy D)
  var TOPS = { F: 'U', R: 'U', B: 'U', L: 'U', U: 'R', D: 'L' };
  var ORDER = 'FRBLUD';
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // ô (hàng i, cột j) trong ảnh camera của mặt f (nhìn từ ngoài, mặt top ở trên) -> chỉ số Kociemba
  function cellIndexMap(f, top) {
    var n = NORMAL[f], t = NORMAL[top || TOPS[f]], r = cross(t, n), FL = getState().FACELETS, out = [], i, j, k, want;
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
      want = [n[0] + (j - 1) * r[0] - (i - 1) * t[0], n[1] + (j - 1) * r[1] - (i - 1) * t[1], n[2] + (j - 1) * r[2] - (i - 1) * t[2]];
      for (k = 0; k < 54; k++) {
        var F = FL[k]; if (F.face === f && F.pos[0] === want[0] && F.pos[1] === want[1] && F.pos[2] === want[2]) { out.push(F.index); break; }
      }
    }
    return out;
  }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function toLab(p) {
    var r = lin(p[0]), g = lin(p[1]), b = lin(p[2]);
    var x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, y = r * 0.2126 + g * 0.7152 + b * 0.0722, z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
    var f = function (t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; };
    return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
  }
  function hungarian(cost) {   // n hàng <= m cột; trả col gán cho từng hàng
    var n = cost.length, m = cost[0].length, INF = 1e18, u = new Array(n + 1).fill(0), v = new Array(m + 1).fill(0), p = new Array(m + 1).fill(0), way = new Array(m + 1).fill(0);
    for (var i = 1; i <= n; i++) {
      p[0] = i; var j0 = 0, minv = new Array(m + 1).fill(INF), used = new Array(m + 1).fill(false);
      do {
        used[j0] = true; var i0 = p[j0], delta = INF, j1 = 0, j;
        for (j = 1; j <= m; j++) if (!used[j]) {
          var cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
          if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
          if (minv[j] < delta) { delta = minv[j]; j1 = j; }
        }
        for (j = 0; j <= m; j++) { if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta; }
        j0 = j1;
      } while (p[j0] !== 0);
      do { var j2 = way[j0]; p[j0] = p[j2]; j0 = j2; } while (j0);
    }
    var res = new Array(n); for (var c = 1; c <= m; c++) if (p[c]) res[p[c] - 1] = c - 1;
    return res;
  }
  var W = [0.45, 1, 1, 0.8, 0.8];   // độ sáng trọng số thấp: đèn vàng/webcam tối đổi L nhiều, sắc độ ổn định hơn
  function dist(a, b) { var s = 0, k; for (k = 0; k < 5; k++) { var d = (a[k] - b[k]) * W[k]; s += d * d; } return s; }
  function classify(rgb) {
    var lab = rgb.map(function (p) { var t = p[0] + p[1] + p[2] + 30, l = toLab(p); return l.concat([150 * p[0] / t, 150 * p[1] / t]); }), cen = [], c, i, k, it, cells = [];
    for (c = 0; c < 6; c++) cen.push(lab[c * 9 + 4].slice());
    for (i = 0; i < 54; i++) if (i % 9 !== 4) cells.push(i);
    var assign = {}, margin = new Array(54).fill(0);
    for (it = 0; it < 5; it++) {
      var cost = cells.map(function (ci) { var row = []; for (var cc = 0; cc < 6; cc++) { var d = dist(lab[ci], cen[cc]); for (var s = 0; s < 8; s++) row.push(d); } return row; });
      var res = hungarian(cost);
      var sum = cen.map(function (_, q) { return lab[q * 9 + 4].concat([1]); });
      cells.forEach(function (ci, idx) { var q = Math.floor(res[idx] / 8); assign[ci] = q; for (k = 0; k < 5; k++) sum[q][k] += lab[ci][k]; sum[q][5]++; });
      cen = sum.map(function (s) { return s.slice(0, 5).map(function (x) { return x / s[5]; }); });
    }
    var letters = [];
    for (i = 0; i < 54; i++) {
      c = i % 9 === 4 ? (i - 4) / 9 : assign[i]; letters.push(FACES.charAt(c));
      var d1 = dist(lab[i], cen[c]), d2 = 1e18; for (k = 0; k < 6; k++) if (k !== c) d2 = Math.min(d2, dist(lab[i], cen[k]));
      margin[i] = Math.sqrt(d2) - Math.sqrt(d1);
    }
    return { letters: letters.join(''), margin: margin };
  }
  function feat(p) { var t = p[0] + p[1] + p[2] + 30; return toLab(p).concat([150 * p[0] / t, 150 * p[1] / t]); }
  return { feat: feat, dist: dist, toLab: toLab, median: median, classify: classify, cellIndexMap: cellIndexMap, TOPS: TOPS, ORDER: ORDER, hungarian: hungarian };
});
