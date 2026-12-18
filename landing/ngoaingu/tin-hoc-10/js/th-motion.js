/* Chuyển động 3D nhẹ dùng chung (CSS 3D + Canvas 2D, không thư viện): chế độ Hiệu ứng, một vòng rAF chung, nghiêng cảnh theo ngón tay,
   hạt dữ liệu, pháo hạt, số cuộn, linh vật phản ứng. Chỉ animate transform/opacity. Chế độ "reduced": tĩnh, chỉ đổi mờ/sáng. */
(function () {
  var T = window.TH10,
    h = T.h,
    KEY = "th10-fx",
    subs = [],
    raf = 0,
    last = 0;
  function dflt() {
    var weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
    return weak || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "reduced" : "full";
  }
  var mode = dflt();
  try {
    mode = localStorage.getItem(KEY) || mode;
  } catch (e) {}
  T.fx.mode = mode;
  function apply() {
    document.documentElement.classList.toggle("th-fx-full", mode === "full");
    document.documentElement.classList.toggle("th-fx-off", mode !== "full");
  }
  function frame(t) {
    raf = 0;
    if (document.hidden || !subs.length) return;
    var dt = t - last;
    if (dt >= 33) {
      last = t;
      subs = subs.filter(function (f) {
        return f(t, dt) !== false;
      });
    }
    if (subs.length) raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (!raf && subs.length && !document.hidden) raf = requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", function () {
    document.documentElement.classList.toggle("th-fx-pause", document.hidden);
    kick();
  });
  T.motion = {
    mode: function () {
      return mode;
    },
    full: function () {
      return mode === "full" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    },
    set: function (m) {
      mode = m;
      T.fx.mode = m;
      try {
        localStorage.setItem(KEY, m);
      } catch (e) {}
      apply();
      document.dispatchEvent(new Event("th10-fx"));
    },
    /* đăng ký hàm chạy mỗi khung (~30fps); trả false để tự gỡ */
    tick: function (f) {
      subs.push(f);
      kick();
    },
    /* hạt dữ liệu trôi chậm sau vật thể: canvas, tối đa 30 hạt; tự dừng khi canvas rời trang hoặc ở chế độ Giảm */
    particles: function (host, n) {
      var cv = h("canvas", { class: "th-parts", "aria-hidden": "true" }),
        g = cv.getContext("2d"),
        W = 0,
        H = 0,
        ps = [],
        col = "";
      host.prepend(cv);
      function size() {
        var r = host.getBoundingClientRect(),
          z = r.width / (host.offsetWidth || 1) || 1;
        W = cv.width = Math.max(1, Math.round(host.offsetWidth));
        H = cv.height = Math.max(1, Math.round(host.offsetHeight));
        return z;
      }
      size();
      col = getComputedStyle(host).getPropertyValue("--accent").trim() || "#2f6fa8";
      for (var i = 0; i < Math.min(n || 24, 30); i++) ps.push({ x: Math.random() * W, y: Math.random() * H, v: 4 + Math.random() * 8, s: 8 + Math.random() * 7, a: 0.1 + Math.random() * 0.22, c: Math.random() < 0.5 ? "0" : Math.random() < 0.5 ? "1" : "" });
      function draw() {
        g.clearRect(0, 0, W, H);
        g.fillStyle = col;
        ps.forEach(function (p) {
          g.globalAlpha = p.a;
          if (p.c) {
            g.font = "800 " + p.s + "px Inter,system-ui,sans-serif";
            g.fillText(p.c, p.x, p.y);
          } else {
            g.beginPath();
            g.arc(p.x, p.y, 1.8, 0, 6.3);
            g.fill();
          }
        });
      }
      draw();
      if (!T.motion.full()) return cv;
      T.motion.tick(function (t, dt) {
        if (!cv.isConnected || !T.motion.full()) return false;
        if (!host.offsetParent) return;
        ps.forEach(function (p) {
          p.y -= (p.v * dt) / 1000;
          if (p.y < -12) {
            p.y = H + 8;
            p.x = Math.random() * W;
          }
        });
        draw();
      });
      return cv;
    },
    /* nghiêng nhẹ cả cảnh theo ngón (±8°), nhả tay thì trả về mượt; đặt --tx/--ty (-1..1) cho lớp parallax */
    tilt: function (stage, el) {
      var sx = 0,
        sy = 0,
        on = false;
      function set(x, y) {
        el.style.setProperty("--tx", x.toFixed(3));
        el.style.setProperty("--ty", y.toFixed(3));
        stage.style.transform = x || y ? "perspective(800px) rotateX(" + (-y * 8).toFixed(2) + "deg) rotateY(" + (x * 8).toFixed(2) + "deg)" : "";
      }
      stage.addEventListener("pointerdown", function (e) {
        if (!T.motion.full()) return;
        sx = e.clientX;
        sy = e.clientY;
        on = true;
        stage.classList.remove("th-rel");
      });
      stage.addEventListener("pointermove", function (e) {
        if (!on) return;
        var c = function (v) {
          return Math.max(-1, Math.min(1, v / 110));
        };
        set(c(e.clientX - sx), c(e.clientY - sy));
      });
      function rel() {
        if (!on) return;
        on = false;
        stage.classList.add("th-rel");
        set(0, 0);
      }
      ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) {
        stage.addEventListener(n, rel);
      });
    },
    /* vật xoay 360° rồi mới vào bàn chủ đề; các vật khác mờ đi */
    spin: function (btn, floor) {
      if (T.sfx) T.sfx("whoosh");
      if (!T.motion.full()) return Promise.resolve();
      floor.classList.add("th-dolly");
      btn.classList.add("th-picked");
      var im = btn.querySelector("img");
      return T.fx.run(im, [{ transform: "perspective(500px) rotateY(0) scale(1)" }, { transform: "perspective(500px) rotateY(360deg) scale(1.18)" }], { duration: 600, easing: "ease-in-out", fill: "none" });
    },
    /* số cuộn (odometer) từ a tới b trong ~320ms */
    count: function (el, a, b) {
      if (!T.motion.full() || a === b) {
        el.textContent = b;
        return;
      }
      var t0 = performance.now();
      T.motion.tick(function (t) {
        var k = Math.min(1, (t - t0) / 320);
        el.textContent = Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3)));
        if (k >= 1) return false;
      });
    },
    /* pháo hạt ≤40 hạt, ~700ms, rồi gỡ; (x,y) theo toạ độ trong host (position:relative) */
    burst: function (host, x, y, n) {
      if (!T.motion.full()) return;
      var box = h("div", { class: "th-burst", "aria-hidden": "true" });
      host.append(box);
      for (var i = 0; i < Math.min(n || 28, 40); i++) {
        var a = Math.random() * 6.28,
          d = 30 + Math.random() * 50,
          p = h("i", { class: "th-bp" + (i % 3 ? "" : " st") });
        p.style.left = x + "px";
        p.style.top = y + "px";
        box.append(p);
        T.fx.run(p, [{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: "translate(" + Math.cos(a) * d + "px," + (Math.sin(a) * d + 24) + "px) scale(.3)", opacity: 0 }], { duration: 500 + Math.random() * 250, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" });
      }
      setTimeout(function () {
        box.remove();
      }, 900);
    },
    /* sự kiện sân chơi: ok (nhiệm vụ xong, el = nút trên trục số), bad, card (thẻ vào), win */
    react: function (kind, el, host) {
      if (T.sfx) T.sfx(kind === "bad" ? "no" : kind === "card" ? "flip" : "ok");
      if (kind === "win" && T.sfx) setTimeout(function () { T.sfx("unlock"); }, 260);
      if (kind === "ok" && el && host) {
        var a = el.getBoundingClientRect(),
          b = host.getBoundingClientRect();
        T.motion.burst(host, a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, 26);
        T.motion.fox("ok");
      } else if (kind === "bad") T.motion.fox("think");
      else if (kind === "card" && el) {
        el.classList.remove("th-flip");
        void el.offsetWidth;
        el.classList.add("th-flip");
      } else if (kind === "win" && host) {
        T.motion.burst(host, host.clientWidth / 2, host.clientHeight * 0.35, 40);
        T.motion.fox("cheer");
      }
    },
    /* Cyber Fox (nút nổi) phản ứng: ok = nhảy, think = nghiêng đầu, cheer = vẫy */
    fox: function (kind) {
      var b = document.getElementById("m-dict-btn");
      if (!b || !T.motion.full() || !b.animate) return;
      var K = {
        ok: [{ translate: "0 0" }, { translate: "0 -14px" }, { translate: "0 0" }, { translate: "0 -6px" }, { translate: "0 0" }],
        think: [{ rotate: "0deg" }, { rotate: "-9deg" }, { rotate: "0deg" }],
        cheer: [{ rotate: "0deg" }, { rotate: "12deg" }, { rotate: "-12deg" }, { rotate: "9deg" }, { rotate: "-6deg" }, { rotate: "0deg" }],
      };
      b.animate(K[kind] || K.ok, { duration: kind === "cheer" ? 900 : 520, easing: "ease-out" });
    },
  };
  apply();
})();
