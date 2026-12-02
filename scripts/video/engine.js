/* Bộ máy hoạt hình xác định theo thời gian: mọi phần tử là hàm của t (giây), nên chụp khung nào cũng giống nhau. */
(function () {
  var clamp = function (x, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, x)); };
  var EASE = {
    lin: function (x) { return x; },
    io: function (x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; },
    out: function (x) { return 1 - Math.pow(1 - x, 3); },
    back: function (x) { var c = 2.70158; return 1 + c * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2); }
  };
  var items = [], ticks = [], VID = { scenes: {}, sfx: [], voice: [], clamp: clamp, EASE: EASE };
  var DEF = { x: 0, y: 0, s: 1, r: 0, o: 1 };
  /* E(cha, class, html, css) → thẻ div đặt tuyệt đối */
  VID.E = function (p, cls, html, css) {
    var e = document.createElement("div"); e.className = cls || "";
    if (html !== null && html !== undefined) e.innerHTML = html;
    if (css) Object.assign(e.style, css);
    p.appendChild(e); return e;
  };
  /* anim(el, keys): keys = [[t,{x,y,s,r,o},easing?],…]; thuộc tính thiếu thì giữ giá trị trước; trước khóa đầu và sau khóa cuối thì giữ nguyên.
     opt.bob = [biên độ px, tốc độ, pha] cho nhịp nhún. */
  VID.anim = function (el, keys, opt) {
    var cur = Object.assign({}, DEF), ks = keys.map(function (k) { cur = Object.assign({}, cur, k[1]); return { t: k[0], v: cur, e: k[2] || "io" }; });
    items.push({ el: el, ks: ks, bob: (opt && opt.bob) || null });
    return el;
  };
  VID.tick = function (fn) { ticks.push(fn); };
  VID.lerp = function (a, b, p) { return a + (b - a) * p; };
  function val(ks, t) {
    if (t <= ks[0].t) return ks[0].v;
    for (var i = 1; i < ks.length; i++) if (t <= ks[i].t) {
      var a = ks[i - 1], b = ks[i], p = EASE[b.e]((t - a.t) / Math.max(1e-6, b.t - a.t)), o = {};
      for (var k in DEF) o[k] = a.v[k] + (b.v[k] - a.v[k]) * p;
      return o;
    }
    return ks[ks.length - 1].v;
  }
  VID.seek = function (t) {
    items.forEach(function (it) {
      var v = val(it.ks, t), bx = 0, by = 0;
      if (it.bob) { by = Math.sin(t * it.bob[1] + it.bob[2]) * it.bob[0]; bx = Math.cos(t * it.bob[1] * .7 + it.bob[2]) * it.bob[0] * .5; }
      it.el.style.opacity = v.o < .003 ? 0 : v.o;
      it.el.style.visibility = v.o < .003 ? "hidden" : "visible";
      it.el.style.transform = "translate(" + (v.x + bx).toFixed(2) + "px," + (v.y + by).toFixed(2) + "px) rotate(" + v.r.toFixed(2) + "deg) scale(" + v.s.toFixed(4) + ")";
    });
    ticks.forEach(function (f) { f(t); });
  };
  /* pop(el, a, b): hiện bật nảy lúc a, mờ đi lúc b (b bỏ trống = ở lại) */
  VID.pop = function (el, a, b, ex) {
    var k = [[a - .001, Object.assign({ o: 0, s: .4 }, ex || {})], [a + .35, { o: 1, s: 1 }, "back"]];
    if (b) k.push([b, { o: 1 }], [b + .25, { o: 0, s: .9 }]);
    return VID.anim(el, k);
  };
  VID.S = function (t, type) { VID.sfx.push([t, type]); };
  VID.say = function (t, text, voice) { VID.voice.push([t, text, voice || "Samantha"]); };
  window.VID = VID;
})();
