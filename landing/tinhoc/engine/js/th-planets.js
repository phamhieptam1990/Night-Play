/* Lắp ráp hành tinh giàu chi tiết (thay TH.planet của th-objects.js): thân 3 tầng màu + chi tiết thật (th-planets-a/b.js), khí quyển, bóng chiều nắng (.pl-lit xoay theo --la),
   đèn đêm, quầng màu chủ đề (--tc) và 3 vệ tinh nhỏ mang chủ đề học (chỉ hiện ở bàn chủ đề .th-syscore, xem th-planets.css). */
(function () {
  var T = window.TH, h = T.h, uid = 0, R = 42, old = T.planet;
  var G = function (b) { return '<g class="pl-gl" fill="none">' + b + "</g>"; };
  var tx = function (t, y) { return '<text class="pl-gt" x="0" y="' + (y || 2.500) + '" text-anchor="middle">' + t + "</text>"; };
  /* glyph vẽ quanh gốc (0,0), cỡ ±4.5 */
  var GL = {
    d01: tx("01"), bars: G('<path d="M-3.500 3v-3M0 3v-6M3.500 3v-4.500"/>'), chip: G('<rect x="-3" y="-3" width="6" height="6" rx="1"/><path d="M-1.500-5v2M1.500-5v2M-1.500 3v2M1.500 3v2M-5-1.500h2M-5 1.500h2M3-1.500h2M3 1.500h2"/>'),
    globe: G('<circle r="4.500"/><ellipse rx="2" ry="4.500"/><path d="M-4.500 0h9"/>'), wifi: G('<path d="M-4.500-1a6.500 6.500 0 0 1 9 0M-2.500 1.200a3.500 3.500 0 0 1 5 0"/><circle cy="3.500" r=".6"/>'), nodes: G('<path d="M-3.500 2.500L0-3l3.500 5.500zM-3.500 2.500h7"/><circle cx="-3.500" cy="2.500" r="1"/><circle cy="-3" r="1"/><circle cx="3.500" cy="2.500" r="1"/>'),
    shield: G('<path d="M0-4.500l4 1.500v3c0 2.500-2 4-4 5-2-1-4-2.500-4-5v-3z"/><path d="M-1.500 .2l1.200 1.300 2.300-2.800"/>'), scale: G('<path d="M0-4.500v8.500M-3 4h6M-4-2h8"/><path d="M-4-2l-1.500 3h3zM4-2l-1.500 3h3z"/>'), lock: G('<rect x="-3.500" y="-.5" width="7" height="5" rx="1"/><path d="M-2 -.5v-1.500a2 2 0 0 1 4 0v1.500"/>'),
    palette: G('<path d="M0-4.500a4.500 4.500 0 1 0 0 9c1.200 0 1.500-1 .8-1.800-.7-.8-.2-1.700 1-1.700H3.500a1.800 1.800 0 0 0 1-3.300A4.500 4.500 0 0 0 0-4.500z"/><circle cx="-2" cy="-1.500" r=".6"/><circle cx="0" cy="-3" r=".6"/><circle cx="2.200" cy="-2" r=".6"/>'),
    pen: G('<path d="M-3.500 4l.8-3L2-3.700l1.700 1.700L-1 2.700zM.7-2.300l1.700 1.700"/>'), img: G('<rect x="-4.500" y="-3.500" width="9" height="7" rx="1"/><path d="M-4.500 2.500l3-3 2 2 1.500-1.500 3 3"/><circle cx="2" cy="-1.200" r=".8"/>'),
    code: tx("&lt;/&gt;", 2.200), brace: tx("{ }", 2.500), term: tx("&gt;_", 2.500),
    case_: G('<rect x="-4.500" y="-2.500" width="9" height="6.500" rx="1.200"/><path d="M-1.800-2.500v-1.500h3.600v1.500M-4.500 .5h9"/>'), gear: G('<circle r="1.800"/><circle r="3.800" stroke-dasharray="1.700 1.100" stroke-width="2"/>'), bulb: G('<path d="M-1.500 3.200h3M-1 4.500h2M0-4.200a3.300 3.300 0 0 0-1.800 6c.3.300.5.700.5 1.100h2.600c0-.4.200-.8.500-1.100a3.300 3.300 0 0 0-1.800-6z"/>'),
  };
  var SETS = { data: ["d01", "bars", "chip"], net: ["globe", "wifi", "nodes"], law: ["shield", "scale", "lock"], art: ["palette", "pen", "img"], code: ["code", "brace", "term"], career: ["case_", "gear", "bulb"] };
  var ORDER = ["data", "net", "law", "art", "code", "career"];
  var KEYS = [[/mạng|internet/, "net"], [/đạo đức|pháp luật|văn hóa|an toàn/, "law"], [/đồ h[oọ]a|ảnh|video|thiết kế|trình chiếu|đa phương/, "art"], [/python|lập trình|thuật toán|giải quyết|scratch|ngôn ngữ/, "code"], [/hướng nghiệp|nghề/, "career"], [/máy tính|dữ liệu|thông tin|tri thức|phần cứng/, "data"]];
  T.plKind = function (i) {
    var tp = (T.TOPICS || [])[i], t = tp ? ((tp.short || "") + " " + (tp.t || "")).toLowerCase() : "";
    for (var j = 0; j < KEYS.length; j++) if (KEYS[j][0].test(t)) return KEYS[j][1];
    return ORDER[i % 6];
  };
  /* quỹ đạo tròn r55: 3 vệ tinh đặt ngoài thân, bay lơ lửng nhẹ */
  var OA = [236, 322, 42], OR = [55, 55, 0];
  function orbitPt(a) {
    var t = (a * Math.PI) / 180, r = (OR[2] * Math.PI) / 180, x = OR[0] * Math.cos(t), y = OR[1] * Math.sin(t);
    return [60 + x * Math.cos(r) - y * Math.sin(r), 60 + x * Math.sin(r) + y * Math.cos(r)];
  }
  function sats(kind, orbit) {
    var out = "";
    SETS[kind].forEach(function (g, j) {
      var p = orbitPt(OA[j]);
      out += '<g class="pl-sat" transform="translate(' + p[0].toFixed(1) + " " + p[1].toFixed(1) + ')"><g class="pl-satb" style="animation-delay:-' + j * 1.4 + 's"><circle class="pl-sg" r="9.600"/><circle class="pl-sc" r="7"/>' + GL[g] + "</g></g>";
    });
    return (orbit ? '<ellipse class="pl-orbit" cx="60" cy="60" rx="' + OR[0] + '" ry="' + OR[1] + '" transform="rotate(' + OR[2] + ' 60 60)"/>' : "") + out;
  }
  T.planet = function (i, o) {
    var k = T.PLK && T.PLK[i % 8];
    if (!k) return old(i, o);
    var p = T.PLANETS[i % 8], id = "q" + ++uid, a = k.atm || "#fff", b = k.base, el = h("span", { class: "pl-art", "aria-hidden": "true" });
    var wob = k.wob ? '<g filter="url(#f' + id + ')">' + k.wob + "</g>" : "";
    var st = function (o1, c, op) { return '<stop offset="' + o1 + '" stop-color="' + c + '" stop-opacity="' + op + '"/>'; };
    el.innerHTML =
      '<svg viewBox="0 0 120 120" focusable="false"><defs>' +
      '<radialGradient id="g' + id + '" cx=".36" cy=".32" r=".82">' + st(0, b[0], 1) + st(0.5, b[1], 1) + st(1, b[2], 1) + "</radialGradient>" +
      '<radialGradient id="a' + id + '">' + st(0.76, a, 0) + st(0.9, a, k.atm ? 0.6 : 0) + st(1, a, 0) + "</radialGradient>" +
      '<radialGradient id="s' + id + '" cx=".3" cy=".27" r=".9">' + st(0.4, "#050816", 0) + st(0.8, "#050816", 0.52) + st(1, "#050816", 0.9) + "</radialGradient>" +
      '<radialGradient id="l' + id + '" cx=".3" cy=".26" r=".3">' + st(0, "#fff", 0.55) + st(1, "#fff", 0) + "</radialGradient>" +
      '<radialGradient id="hg' + id + '">' + st(0.55, a, 0.8) + st(1, a, 0) + "</radialGradient>" +
      '<clipPath id="c' + id + '"><circle cx="60" cy="60" r="' + R + '"/></clipPath>' +
      (k.wob ? '<filter id="f' + id + '" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".012 .045" numOctaves="1" seed="' + (i + 3) + '"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>' : "") + "</defs>" +
      '<circle class="pl-halo" cx="60" cy="60" r="58" fill="url(#hg' + id + ')"/><circle class="pl-tcr" cx="60" cy="60" r="' + (R + 7) + '"/>' + (k.back || "") +
      '<circle cx="60" cy="60" r="' + R + '" fill="url(#g' + id + ')"/><g clip-path="url(#c' + id + ')">' + (k.face || "") + wob + (k.top || "") + "</g>" +
      '<circle cx="60" cy="60" r="' + (R + 4) + '" fill="url(#a' + id + ')"/>' +
      '<g class="pl-lit"><g clip-path="url(#c' + id + ')"><circle cx="60" cy="60" r="' + R + '" fill="url(#s' + id + ')"/>' + (k.night ? '<g class="pl-night">' + k.night + "</g>" : "") + "</g>" +
      '<circle cx="60" cy="60" r="' + R + '" fill="url(#l' + id + ')"/><path d="M' + (60 - R * 0.7) + " " + (60 - R * 0.7) + "A" + R + " " + R + ' 0 0 1 ' + (60 + R * 0.2) + " " + (60 - R * 0.98) + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.400" stroke-linecap="round"/></g>' +
      (k.front || "") + '<g class="pl-sats">' + sats(T.plKind(i), !k.noOrb) + '</g><g class="pl-moon"><circle cx="60" cy="9" r="6" fill="#ffe27a" stroke="#fff" stroke-width="1.500"/></g></svg>';
    el.dataset.pname = p.name;
    return el;
  };
})();
