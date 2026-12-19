/* Bản đồ hành trình vũ trụ (trang chủ lớp) và bàn chủ đề. Lab: mỗi chủ đề là một hành tinh thật (TH.planet, thứ tự từ Mặt Trời), đường bay nối theo thứ tự; Bit đứng ở hành tinh đang học;
   xong thì có sao + vệ tinh sáng. Phóng/thu + kéo: th-map-zoom.js. Chạm hành tinh → bàn chủ đề: hành tinh ở giữa, mỗi bài là một vệ tinh quanh nó (chạm là vào bài).
   TH.lab.buildLab({ onTopic(n, el) }), TH.lab.buildBench(topic, { onLesson(n, el), onBack }). Hình học: th-lab-pos.js, hình vẽ: th-objects.js, kiểu: th-lab.css + th-iso.css. */
(function () {
  var T = window.TH,
    h = T.h;
  var STT = { done: "đã xong", open: "đang chờ em", lock: "sắp có" };
  function nextLesson() {
    for (var i = 0; i < T.TOPICS.length; i++)
      for (var j = 0; j < T.TOPICS[i].lessons.length; j++) {
        var l = T.TOPICS[i].lessons[j];
        if (T.progress.status(l.n) === "open") return { t: T.TOPICS[i], l: l };
      }
    return null;
  }
  function counts(tp) {
    var c = { done: 0, open: 0, lock: 0 };
    tp.lessons.forEach(function (l) {
      c[T.progress.status(l.n)]++;
    });
    return c;
  }
  function fxBtn() {
    var b = h("button", { class: "th-foxbtn th-fxbtn th-hb", type: "button", title: "Hiệu ứng chuyển động", on: { click: tog } }, T.icon("bolt", 22));
    function lab() {
      var on = T.motion.mode() === "full";
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", "Hiệu ứng chuyển động đang " + (on ? "bật" : "tắt") + ". Bấm để " + (on ? "tắt" : "bật") + ".");
      b.classList.toggle("off", !on);
      b.replaceChildren(T.icon("bolt", 22));
    }
    function tog() {
      T.motion.set(T.motion.mode() === "full" ? "reduced" : "full");
      lab();
    }
    lab();
    return b;
  }
  function musicBtn() {
    var b = T.makeMusic ? T.makeMusic() : h("span");
    b.classList.add("th-hb");
    return b;
  }
  function strip(say) {
    var d = 0,
      n = 0;
    T.TOPICS.forEach(function (tp) {
      tp.lessons.forEach(function (l) {
        n++;
        if (T.progress.status(l.n) === "done") d++;
      });
    });
    var big = function () {
      el.classList.toggle("th-big", (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ng-fs")) || 1) >= 1.3);
    };
    var el = h(
      "div",
      { class: "th-lstrip th-glass" },
      h("div", { class: "th-lrow" }, h("b", { text: "Đã học " + d + "/" + n + " bài" }), h("span", { class: "th-lbar" }, h("i", { style: { width: Math.round((100 * d) / n) + "%" } }))),
      say,
    );
    big();
    window.addEventListener("resize", big);
    return el;
  }
  var NS = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.300 6.100 20.500l1.200-6.500L2.500 9.400l6.600-.9z" fill="currentColor"/></svg>';
  var fsv = function () { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ng-fs")) || 1; };
  function curIdx() {
    var l = T.progress.last();
    if (l && l.cls === T.cls.id)
      for (var i = 0; i < T.TOPICS.length; i++) if (T.TOPICS[i].lessons.some(function (x) { return x.n === l.n; })) return i;
    var nx = nextLesson();
    return nx ? T.TOPICS.indexOf(nx.t) : 0;
  }
  function zbtn(label, icon, fn) {
    return h("button", { class: "th-zbtn", type: "button", "aria-label": label, on: { click: fn } }, icon);
  }
  var MINUS = function () { var s = h("span", { class: "th-zic" }); s.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/></svg>'; return s; };
  function buildLab(o) {
    var nx = nextLesson(), cur = curIdx(), N = T.TOPICS.length, tiles = {}, mode = "";
    var say = h("p", { class: "th-sub", role: "status", "aria-live": "polite" });
    function hint() {
      var done = T.TOPICS.every(function (tp) { return counts(tp).open === 0; });
      say.textContent = nx ? "Mình gợi ý Bài " + nx.l.n + ": " + nx.l.t + " (hành tinh đang nhấp sáng)." : done ? "Em đã mở hết các bài có sẵn. Mình sẽ có thêm bài mới sớm thôi!" : "Chạm một hành tinh để bay tới chủ đề.";
      Object.keys(tiles).forEach(function (k) { tiles[k].classList.toggle("sg", !!nx && nx.t.n === +k); });
    }
    var fox = h("button", { class: "th-foxbtn th-hb", type: "button", title: "Gợi ý", "aria-label": "Gợi ý bài nên học tiếp", on: { click: function () { hint(); T.fx.pop(fox); } } }, T.icon("bulb", 22));
    var world = h("div", { class: "th-mworld" }), route = h("span", { class: "th-mroute", "aria-hidden": "true" }), sunBox = h("span", { class: "th-msun", "aria-hidden": "true" });
    var view = h("div", { class: "th-mview", tabindex: "0", role: "group", "aria-label": "Bản đồ hệ Mặt Trời. Chạm hành tinh để vào chủ đề. Phím cộng, trừ để phóng to thu nhỏ, mũi tên để di chuyển, số 0 về vừa khung." }, world);
    world.append(route, sunBox);
    var VK = "th-mv-" + T.cls.id, vw = { az: 0, ratio: 0.6, orbit: false }, curMode = "", L = null, tween = 0;
    try { vw = Object.assign(vw, JSON.parse(sessionStorage.getItem(VK)) || {}); } catch (e) {}
    function saveV() { try { sessionStorage.setItem(VK, JSON.stringify(vw)); } catch (e) {} }
    function rot(da, dr) {
      vw.az += da;
      vw.ratio = Math.max(0.28, Math.min(1, vw.ratio + dr));
      saveV();
      place();
    }
    function spin(da) {
      if (curMode === "s") { vw.orbit = true; layout(); }
      var from = vw.az, t0 = performance.now(), dur = T.motion.full() ? 380 : 0;
      cancelAnimationFrame(tween);
      (function f(t) {
        var k = dur ? Math.min(1, (t - t0) / dur) : 1;
        vw.az = from + da * (1 - Math.pow(1 - k, 3));
        place();
        if (k < 1) tween = requestAnimationFrame(f); else saveV();
      })(t0);
    }
    function homeView() { cancelAnimationFrame(tween); vw = { az: 0, ratio: 0.6, orbit: false }; saveV(); zoom.reset(true); layout(); }
    var zoom = T.mapZoom(view, world, { canRot: function () { return curMode === "orbit"; }, rot: rot, onChange: function (z) { zin.disabled = z >= 3.99; zout.disabled = z <= 1.01; } });
    var zin = zbtn("Phóng to", T.icon("plus", 22), function () { zoom.by(1.5); }), zout = zbtn("Thu nhỏ", MINUS(), function () { zoom.by(1 / 1.5); }), zfit = zbtn("Về vừa khung và góc nhìn mặc định", T.icon("focus", 22), homeView), zrot = zbtn("Xoay góc nhìn 45 độ", T.icon("reset", 22), function () { spin(Math.PI / 4); });
    zout.disabled = true;
    var wrap = h("div", { class: "th-mwrap" }, T.sky(52), view, h("div", { class: "th-mzoom" }, zin, zout, zrot, zfit));
    var arts = [];
    T.TOPICS.forEach(function (tp, ti) {
      var c = counts(tp), P = T.PLANETS[ti % 8], full = c.done === tp.lessons.length && c.done > 0, art = T.planet(ti);
      var b = h("button", {
        class: "th-pl" + (c.open ? " has-open" : "") + (full ? " is-done" : "") + (!c.done && !c.open ? " is-soon" : "") + (ti === cur ? " is-cur" : ""), type: "button", "data-n": tp.n,
        "aria-label": "Chủ đề " + tp.n + ": " + tp.t + " (" + P.name + "). " + c.done + " bài đã xong, " + c.open + " bài đang chờ, " + c.lock + " bài sắp có." + (ti === cur ? " Em đang ở đây." : ""),
        on: { click: function () { if (T.sfx) T.sfx("whoosh"); o.onTopic(tp.n, art); } },
      }, art, h("span", { class: "pl-chip" }, h("b", { class: "pl-num", text: tp.n }), h("span", { class: "pl-tx" }, h("span", { class: "pl-nm", text: tp.short }), h("span", { class: "pl-pg", text: P.name + " · " + c.done + "/" + tp.lessons.length }))));
      b.style.setProperty("--ph", P.hue);
      if (full) b.append(h("i", { class: "pl-star", "aria-hidden": "true" }));
      if (full) b.lastChild.innerHTML = NS;
      if (ti === cur) b.append(T.bit());
      tiles[tp.n] = b;
      arts.push(art);
      world.append(b);
    });
    function layout() {
      var W = view.clientWidth, H = view.clientHeight;
      if (!W || !H) return;
      var m = fsv() >= 1.3 || W < 260 ? "list" : W >= 560 || vw.orbit ? "orbit" : "s";
      curMode = m;
      wrap.className = "th-mwrap th-m-" + m + (W < 560 ? " th-m-narrow" : "");
      zoom.enable(m !== "list");
      world.style.width = world.style.height = "";
      if (m === "list") {
        route.innerHTML = sunBox.innerHTML = "";
        T.TOPICS.forEach(function (tp) { var b = tiles[tp.n]; b.style.left = b.style.top = b.style.zIndex = ""; b.style.setProperty("--s", "52px"); b.className = b.className.replace(/ side-\w/, ""); b.firstChild.style.removeProperty("--la"); });
        return;
      }
      world.style.width = W + "px";
      world.style.height = H + "px";
      zoom.reset(false);
      sunBox.replaceChildren();
      place();
    }
    function place() {
      var W = view.clientWidth, H = view.clientHeight, m = curMode;
      if (!W || !H || m === "list") return;
      L = T.mapLayout(N, W, H, m, vw);
      var segs = T.mapPath(L.pts, m), svg = "";
      if (m === "orbit") L.orbits.forEach(function (r) { svg += '<ellipse class="mr-orb" cx="' + L.sun.x.toFixed(1) + '" cy="' + L.sun.y.toFixed(1) + '" rx="' + r.rx.toFixed(1) + '" ry="' + r.ry.toFixed(1) + '"/>'; });
      segs.forEach(function (d, i) { var c = counts(T.TOPICS[i]); svg += '<path class="mr-seg' + (c.done === T.TOPICS[i].lessons.length && c.done ? " lit" : "") + '" d="' + d + '"/>'; });
      route.innerHTML = '<svg width="' + W + '" height="' + H + '" focusable="false">' + svg + "</svg>";
      if (!sunBox.firstChild) sunBox.append(T.sun(L.sun.r));
      sunBox.style.left = L.sun.x + "px";
      sunBox.style.top = L.sun.y + "px";
      T.TOPICS.forEach(function (tp, i) {
        var b = tiles[tp.n], p = L.pts[i];
        b.style.left = p.x.toFixed(1) + "px";
        b.style.top = p.y.toFixed(1) + "px";
        b.style.zIndex = p.d == null ? "" : 2 + Math.round(p.d * 10);
        b.style.setProperty("--s", p.s.toFixed(1) + "px");
        b.className = b.className.replace(/ side-\w/, "") + " side-" + p.side;
        b.firstChild.style.setProperty("--la", (Math.atan2(L.sun.y - p.y, L.sun.x - p.x) * 180 / Math.PI + 135).toFixed(1) + "deg");
      });
    }
    var el = h("div", { class: "th-lab" }, h("div", { class: "th-lhead" }, h("div", {}, h("h2", { class: "th-t2" }, h("span", { text: "Bản đồ vũ trụ:" }), h("em", { text: " chạm hành tinh để bay" }))), fxBtn(), musicBtn(), fox), wrap, strip(say));
    if (window.ResizeObserver) new ResizeObserver(layout).observe(view);
    else window.addEventListener("resize", layout);
    requestAnimationFrame(layout);
    hint();
    say.textContent = "Hành tinh nhấp sáng là có bài chờ em.";
    return el;
  }
  var MOON = { done: ["#fff3b8", "#d9961c"], open: ["#f1f4fb", "#6d7896"], lock: ["#9aa1b5", "#3f455a"] };
  function moonArt(st, i, n) {
    var c = MOON[st], el = h("span", { class: "sat-moon", "aria-hidden": "true" }), id = "m" + i + st;
    el.innerHTML = '<svg viewBox="0 0 40 40" focusable="false"><defs><radialGradient id="' + id + '" cx=".34" cy=".3" r=".85"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></radialGradient>' +
      '<radialGradient id="' + id + 's" cx=".3" cy=".25" r=".9"><stop offset=".5" stop-color="#050816" stop-opacity="0"/><stop offset="1" stop-color="#050816" stop-opacity=".55"/></radialGradient></defs>' +
      '<circle cx="20" cy="20" r="17" fill="url(#' + id + ')"/><g fill="#000" fill-opacity=".16"><circle cx="14" cy="24" r="4"/><circle cx="26" cy="15" r="3"/><circle cx="25" cy="27" r="2.200"/></g><circle cx="20" cy="20" r="17" fill="url(#' + id + 's)"/></svg>';
    if (n) el.append(h("span", { class: "sat-n", text: n }));
    return el;
  }
  function planetIc(ti, n) { /* icon thẻ bài = hình riêng của bài (learn/bNN-1.svg) trong khung tròn kính; lỗi tải thì lùi về mini hành tinh */
    var el = h("span", { class: "sat-moon sat-pl", "aria-hidden": "true" }), im = h("img", { class: "sat-img", alt: "", loading: "lazy", src: "/tinhoc/" + document.documentElement.getAttribute("data-th-class") + "/img/learn/" + T.lid(n) + "-1.svg" });
    im.onerror = function () { im.replaceWith(T.planet(ti)); };
    el.append(im, h("span", { class: "sat-n", text: n }));
    return el;
  }
  function buildBench(tp, o) {
    var ti = T.TOPICS.indexOf(tp), P = T.PLANETS[ti % 8], N = tp.lessons.length, sats = [], dn = 0;
    var sys = h("div", { class: "th-sysv" }), rings = h("span", { class: "th-mroute", "aria-hidden": "true" }), center = h("span", { class: "th-syscore", "aria-hidden": "true" });
    center.append(T.planet(ti));
    tp.lessons.forEach(function (l, i) {
      var st = T.progress.status(l.n), name = "Bài " + l.n + ": " + l.t;
      if (st === "done") dn++;
      var b = h("button", {
        class: "th-sat pt-" + st, type: "button",
        "aria-label": name + ", " + STT[st] + (st === "done" ? ", " + (T.progress.get(T.lid(l.n)).stars || 0) + " sao" : ""),
        on: { click: function () { if (st === "lock") T.fx.shake(b); else o.onLesson(l.n, b); } },
      }, planetIc(ti, l.n), h("span", { class: "sat-tx" }, h("span", { class: "sat-t", text: l.t }), h("span", { class: "sat-s", text: "Bài " + l.n + " · " + STT[st] })), h("span", { class: "sat-cta", text: st === "done" ? "Xem lại" : st === "open" ? "Bắt đầu" : "Sắp có" }));
      if (st === "done") { var sr = h("i", { class: "sat-star", "aria-hidden": "true" }); sr.innerHTML = NS; b.append(sr); }
      b.style.setProperty("--cc", "var(--tc" + ((ti + i) % 6) + ")"); /* mỗi thẻ bài một màu, thẻ liền kề khác nhau */
      sats.push(b);
    });
    var head = h("div", { class: "th-schead" }, h("h2", { class: "th-btitle", text: tp.t }), h("div", { class: "th-lrow" }, h("b", { text: dn + "/" + N + " bài" }), h("span", { class: "th-lbar" }, h("i", { style: { width: Math.round((100 * dn) / N) + "%" } })), h("span", { class: "sys-pn", text: P.name + " · " + N + " bài · khoảng " + N * 10 + " phút" })));
    var col = h("div", { class: "th-scol" }, head, sats);
    var back = h("button", { class: "th-back th-bback", type: "button", "aria-label": "Về bản đồ vũ trụ", on: { click: o.onBack } }, T.icon("back", 22)), mus = musicBtn();
    mus.classList.add("th-bmus");
    sys.append(rings, center, col);
    var wrap = h("div", { class: "th-mwrap th-bsys" }, T.sky(40), sys, back, mus);
    wrap.style.setProperty("--ph", P.hue);
    wrap.style.setProperty("--tc", "var(--tc" + (ti % 6) + ")"); /* mỗi chủ đề một màu riêng (th-glass.css) */
    function layout() {
      var W = sys.clientWidth, H = sys.clientHeight;
      if (!W || !H) return;
      var g = T.sysGeom(W, H, fsv());
      wrap.className = "th-mwrap th-bsys " + (g.wide ? "th-sw" : "th-sp") + (N <= 3 ? " th-n-few" : N <= 8 ? " th-n-mid" : " th-n-many");
      center.style.cssText = "left:" + g.cx + "px;top:" + g.cy + "px;--s:" + g.ps.toFixed(0) + "px";
      rings.innerHTML = "";
      col.style.cssText = g.wide ? "left:" + Math.round(g.colL) + "px;top:8px;bottom:8px;right:8px" : "left:8px;right:8px;top:" + (g.band + 4) + "px;bottom:8px";
    }
    if (window.ResizeObserver) new ResizeObserver(layout).observe(sys);
    else window.addEventListener("resize", layout);
    requestAnimationFrame(layout);
    return h("div", { class: "th-bench" }, wrap);
  }
  T.lab = { buildLab: buildLab, buildBench: buildBench, nextLesson: nextLesson };
})();
