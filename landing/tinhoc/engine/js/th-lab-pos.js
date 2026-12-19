/* Hình học của bản đồ vũ trụ (thuần tính toán, đơn vị px): TH.mapLayout(N, W, H, mode) → { pts:[{x,y,s,side}], orbits:[{rx,ry}], sun:{x,y,r}|null }.
   mode "s": đường bay chữ S dọc (điện thoại), hành tinh luân phiên phải/trái, to dần khi ra xa, hành tinh 1 ở đáy (gần Mặt trời).
   mode "orbit": quỹ đạo elip đồng tâm quanh Mặt trời, hành tinh xếp xoắn ốc ra xa.  TH.mapPath(pts, mode) → mảng chuỗi path từng chặng.
   TH.satLayout(N, W, H) → vị trí vệ tinh (các bài) quanh hành tinh ở bàn chủ đề: 1 vòng (N<=10) hoặc 2 vòng. */
(function () {
  var T = window.TH, lerp = function (a, b, t) { return a + (b - a) * t; };
  var pr = function (i) { return (T.PLANETS[i % 8] || { r: 0.8 }).r; };
  T.mapLayout = function (N, W, H, mode, view) {
    var o = { pts: [], orbits: [], sun: null }, i, t;
    if (mode === "orbit") {
      var k = Math.max(0.7, Math.min(1.2, W / 760, H / 540)), cx = W / 2, cy = H / 2 - 8 * k, v = view || {}, ratio = v.ratio || 0.6, az = v.az || 0;
      var sMax = 96 * k, rxMax = W / 2 - sMax / 2 - 8, ryMax = H / 2 - sMax / 2 - 44 * k;
      var rOut = Math.min(rxMax, ryMax / ratio), rIn = Math.min(104 * k, rOut * 0.4);
      o.sun = { x: cx, y: cy, r: 30 * k };
      for (i = 0; i < N; i++) {
        t = N > 1 ? i / (N - 1) : 0.5;
        var rx = lerp(rIn, rOut, t), ry = rx * ratio, a = Math.PI * 0.78 + i * (N > 6 ? 1.02 : 1.2) + az, d = (Math.sin(a) + 1) / 2;
        o.orbits.push({ rx: rx, ry: ry });
        o.pts.push({ x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a), s: Math.max(44, 96 * k * pr(i) / 1.09) * (0.88 + 0.12 * d), side: "b", d: d });
      }
      return o;
    }
    var pad = 50, step = N > 1 ? (H - pad * 2) / (N - 1) : 0, smax = Math.min(84, Math.max(46, step * 1.2));
    o.sun = { x: -6, y: H + 10, r: Math.min(60, W * 0.17) };
    for (i = 0; i < N; i++) {
      t = N > 1 ? i / (N - 1) : 0.5;
      var right = i % 2 === 0;
      o.pts.push({ x: W * (right ? 0.7 : 0.3), y: N > 1 ? H - pad - i * step : H / 2, s: Math.max(44, smax * pr(i) / 1.09), side: right ? "l" : "r" });
    }
    if (N === 1) o.pts[0].x = W / 2;
    return o;
  };
  T.mapPath = function (p, mode) {
    var out = [], i, a, b, f = function (n) { return n.toFixed(1); };
    for (i = 0; i < p.length - 1; i++) {
      a = p[i]; b = p[i + 1];
      if (mode === "orbit") {
        var p0 = p[i - 1] || a, p3 = p[i + 2] || b;
        out.push("M" + f(a.x) + " " + f(a.y) + "C" + f(a.x + (b.x - p0.x) / 6) + " " + f(a.y + (b.y - p0.y) / 6) + " " + f(b.x - (p3.x - a.x) / 6) + " " + f(b.y - (p3.y - a.y) / 6) + " " + f(b.x) + " " + f(b.y));
      } else {
        var m = (a.y + b.y) / 2;
        out.push("M" + f(a.x) + " " + f(a.y) + "C" + f(a.x) + " " + f(m) + " " + f(b.x) + " " + f(m) + " " + f(b.x) + " " + f(b.y));
      }
    }
    return out;
  };
  /* Bàn chủ đề: hành tinh to bên trái (hoặc dải ngang trên cùng ở phone), thẻ bài ở cột phải cuộn riêng.
     TH.sysGeom(W, H, fs) → { wide, ps (cỡ hộp SVG hành tinh), cx, cy (tâm hành tinh), pr (bán kính thân), band (cao dải trên, phone) }. */
  T.sysGeom = function (W, H, fs) {
    var colW = Math.max(W * 0.55, 440), wide = W >= 680 && W - colW >= 200 && fs < 1.3, ps, cx, cy, band = 0, colL = 8; /* cột thẻ luôn >= 440px, không đủ chỗ thì hành tinh lên trên */
    if (wide) { colL = W - colW - 8; ps = Math.min(H * 1.1, colL * 0.85); cx = colL / 2; cy = H / 2; }
    else {
      band = fs >= 1.3 ? 84 : Math.max(112, Math.min(150, H * 0.28));
      ps = (band - 28) / 0.7; cx = W / 2; cy = band / 2; /* phone: hành tinh trọn vẹn, giữa ngang, trên thẻ tiêu đề */
    }
    return { colL: colL, wide: wide, ps: ps, cx: cx, cy: cy, pr: ps * 0.35, band: band };
  };
})();
