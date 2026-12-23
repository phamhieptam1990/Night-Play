/* rb-scan-nxn.js - quét camera cho khối N×N (2×2, 4×4, 5×5): ánh xạ ô camera -> chỉ số RB.nxn và phân màu 6 cụm CÂN BẰNG (thuần tính toán, chạy được cả Node để kiểm).
 * RB.scanNxn = { cellMap(N, face, top?) -> mảng N² chỉ số trạng thái, classify(rgb6NN, N) -> { letters, margin[], counts } }.
 * rgb6NN: 6·N² mẫu [r,g,b] theo thứ tự trạng thái RB.nxn (U R F D L B x N² ô hàng-trước).
 * N lẻ (5): dùng ô tâm chính giữa mỗi mặt làm mốc (như 3×3). N chẵn: không có tâm -> k-means++ nhiều lần khởi tạo, mỗi vòng gán TỐI ƯU (Hungarian) đúng N² ô mỗi màu,
 * chọn lần có tổng khoảng cách nhỏ nhất; rồi đặt tên cụm theo màu chuẩn gần nhất (cân trắng theo cụm ít bão hoà nhất, ghép 1-1 bằng Hungarian). UMD. */
(function (root, factory) {
  var node = typeof module === 'object' && module.exports;
  var api = factory(node ? require('./rb-nxn.js') : function () { return root.RB.nxn; }, node ? require('./rb-scan-color.js') : function () { return root.RB.scanColor; });
  if (node) module.exports = api; else { root.RB = root.RB || {}; root.RB.scanNxn = api; }
})(typeof self !== 'undefined' ? self : this, function (NX, SCC) {
  var nx = function () { return typeof NX === 'function' ? NX() : NX; }, sc = function () { return typeof SCC === 'function' ? SCC() : SCC; };
  var FACES = 'URFDLB', NORMAL = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };
  var REF = { U: [235, 235, 230], D: [240, 210, 30], F: [0, 155, 72], B: [0, 70, 173], R: [185, 18, 32], L: [255, 100, 0] };
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function cellMap(N, f, top) {   // ô (hàng i, cột j) của ảnh camera (mặt f nhìn từ ngoài, mặt top ở trên) -> chỉ số trạng thái
    var T = { F: 'U', R: 'U', B: 'U', L: 'U', U: 'R', D: 'L' }, n = NORMAL[f], t = NORMAL[top || T[f]], r = cross(t, n), k = (N - 1) / 2, FL = nx().make(N).FACELETS, out = [], i, j, q, w;
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) {
      w = [0, 1, 2].map(function (a) { return n[a] * k + (j - k) * r[a] - (i - k) * t[a]; });
      for (q = 0; q < FL.length; q++) { var F = FL[q]; if (F.face === f && F.pos[0] === w[0] && F.pos[1] === w[1] && F.pos[2] === w[2]) { out.push(F.index); break; } }
    }
    return out;
  }
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  // gán cân bằng: rows = chỉ số ô tự do, cap = số ô mỗi cụm nhận, cen = 6 tâm; trả { assign[], cost }
  function balanced(F, rows, cap, cen) {
    var cost = rows.map(function (ci) { var row = [], c, s; for (c = 0; c < 6; c++) { var d = sc().dist(F[ci], cen[c]); for (s = 0; s < cap; s++) row.push(d); } return row; });
    var res = sc().hungarian(cost), total = 0, assign = {};
    rows.forEach(function (ci, k) { assign[ci] = Math.floor(res[k] / cap); total += cost[k][res[k]]; });
    return { assign: assign, cost: total };
  }
  function centroids(F, assign, fixed, old) {
    var sum = [], c, k, i; for (c = 0; c < 6; c++) sum.push([0, 0, 0, 0, 0, 0]);
    function add(ci, q) { for (k = 0; k < 5; k++) sum[q][k] += F[ci][k]; sum[q][5]++; }
    for (i in assign) add(+i, assign[i]); for (i in fixed) add(+i, fixed[i]);
    return sum.map(function (s, q) { return s[5] ? s.slice(0, 5).map(function (x) { return x / s[5]; }) : old[q]; });
  }
  function refine(F, rows, cap, cen, fixed) {
    var r, it; for (it = 0; it < 6; it++) { r = balanced(F, rows, cap, cen); cen = centroids(F, r.assign, fixed, cen); }
    r = balanced(F, rows, cap, cen); return { assign: r.assign, cost: r.cost, cen: cen };
  }
  function seedPP(F, rand) {   // k-means++ + vài vòng k-means thường
    var cen = [F[Math.floor(rand() * F.length)].slice()], c, i, k;
    while (cen.length < 6) {
      var d = F.map(function (p) { return Math.min.apply(null, cen.map(function (q) { return sc().dist(p, q); })); }), tot = d.reduce(function (a, b) { return a + b; }, 0), x = rand() * tot;
      for (i = 0; i < d.length - 1 && x > d[i]; i++) x -= d[i]; cen.push(F[i].slice());
    }
    for (var it = 0; it < 8; it++) {
      var sum = cen.map(function () { return [0, 0, 0, 0, 0, 0]; });
      F.forEach(function (p) { var b = 0, bd = 1e18; for (c = 0; c < 6; c++) { var dd = sc().dist(p, cen[c]); if (dd < bd) { bd = dd; b = c; } } for (k = 0; k < 5; k++) sum[b][k] += p[k]; sum[b][5]++; });
      cen = sum.map(function (s, q) { return s[5] ? s.slice(0, 5).map(function (x2) { return x2 / s[5]; }) : cen[q]; });
    }
    return cen;
  }
  function nameClusters(rgbMean) {   // 6 màu trung bình thô -> 6 chữ mặt (ghép 1-1 với màu chuẩn sau cân trắng)
    var sat = rgbMean.map(function (p) { var mx = Math.max.apply(null, p); return mx ? (mx - Math.min.apply(null, p)) / mx : 0; }), w = sat.indexOf(Math.min.apply(null, sat));
    var g = rgbMean[w].map(function (v, k) { return REF.U[k] / Math.max(v, 1); });
    var gm = Math.min.apply(null, g), gx = Math.max.apply(null, g); g = g.map(function (v) { return Math.min(Math.max(v, gm), Math.min(gx, 4)); });
    var cost = rgbMean.map(function (p) { var q = sc().feat(p.map(function (v, k) { return Math.min(255, v * g[k]); })); return FACES.split('').map(function (f) { return sc().dist(q, sc().feat(REF[f])); }); });
    var res = sc().hungarian(cost); return res.map(function (c) { return FACES.charAt(c); });
  }
  function classify(rgb, N) {
    var NN = N * N, M = 6 * NN, F = rgb.map(sc().feat), odd = N % 2 === 1, rows = [], fixed = {}, cen = [], i, c, best;
    for (i = 0; i < M; i++) { if (odd && i % NN === (NN - 1) / 2) fixed[i] = Math.floor(i / NN); else rows.push(i); }
    var cap = odd ? NN - 1 : NN, names;
    if (odd) { for (c = 0; c < 6; c++) cen.push(F[c * NN + (NN - 1) / 2].slice()); best = refine(F, rows, cap, cen, fixed); names = FACES.split(''); }
    else {
      var rand = rng(12345), t;
      for (t = 0; t < 8; t++) { var r = refine(F, rows, cap, seedPP(F, rand), fixed); if (!best || r.cost < best.cost) best = r; }
      var mean = []; for (c = 0; c < 6; c++) mean.push([0, 0, 0, 0]);
      rows.forEach(function (ci) { var q = best.assign[ci]; for (var k = 0; k < 3; k++) mean[q][k] += rgb[ci][k]; mean[q][3]++; });
      names = nameClusters(mean.map(function (m) { return [m[0] / m[3], m[1] / m[3], m[2] / m[3]]; }));
    }
    var letters = [], margin = new Array(M).fill(0);
    for (i = 0; i < M; i++) {
      c = fixed[i] !== undefined ? fixed[i] : best.assign[i]; letters.push(names[c]);
      var d1 = sc().dist(F[i], best.cen[c]), d2 = 1e18, k2; for (k2 = 0; k2 < 6; k2++) if (k2 !== c) d2 = Math.min(d2, sc().dist(F[i], best.cen[k2]));
      margin[i] = Math.sqrt(d2) - Math.sqrt(d1);
    }
    return { letters: letters.join(''), margin: margin };
  }
  return { cellMap: cellMap, classify: classify };
});
