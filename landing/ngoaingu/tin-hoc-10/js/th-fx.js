/* Hiệu ứng chuyển động dùng chung; tôn trọng prefers-reduced-motion (không chạy, trả về ngay). TH10.fx.run(el, keyframes, opts) → Promise. */
(function () {
  var T = window.TH10,
    mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  T.fx = {
    mode: "full",
    reduced: function () {
      return mq.matches || T.fx.mode === "reduced";
    },
    sleep: function (ms) {
      return new Promise(function (ok) {
        setTimeout(ok, T.fx.reduced() ? 0 : ms);
      });
    },
    run: function (el, frames, opts) {
      if (T.fx.reduced() || !el.animate) return Promise.resolve();
      return el.animate(frames, Object.assign({ duration: 400, easing: "ease-in-out", fill: "forwards" }, opts)).finished.catch(function () {});
    },
    pop: function (el) {
      return T.fx.run(el, [{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 260, fill: "none" });
    },
    shake: function (el) {
      return T.fx.run(
        el,
        [{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "translateX(0)" }],
        { duration: 260, fill: "none" },
      );
    },
    /* lật 3D quanh trục Y (máy xử lý) */
    flip: function (el) {
      return T.fx.run(el, [{ transform: "perspective(400px) rotateY(0)" }, { transform: "perspective(400px) rotateY(180deg) scale(1.08)" }, { transform: "perspective(400px) rotateY(360deg)" }], { duration: 420, fill: "none" });
    },
    /* bay một phần tử từ vị trí (rect) a sang b trong khung host (position:relative) */
    fly: function (host, el, a, b, ms) {
      var hr = host.getBoundingClientRect();
      el.style.position = "absolute";
      el.style.left = a.left - hr.left + "px";
      el.style.top = a.top - hr.top + "px";
      host.appendChild(el);
      var path = [{ transform: "translate(0,0)" }, { transform: "translate(" + (b.left - a.left) + "px," + (b.top - a.top) + "px)" }];
      if (T.motion && T.motion.full())
        [70, 140].forEach(function (d, i) {
          var g = el.cloneNode(true);
          g.classList.add("th-trail");
          host.appendChild(g);
          g.style.opacity = 0.4 - i * 0.18;
          T.fx.run(g, path, { duration: ms || 500, delay: d }).then(function () {
            g.remove();
          });
        });
      return T.fx.run(el, path, {
        duration: ms || 500,
      });
    },
  };
})();
/* Chuyển cảnh liền mạch: phóng một khung từ vị trí/cỡ của phần tử nguồn (zoomIn) hoặc thu về đó (zoomOut). Giảm chuyển động: đổi ngay. */
(function () {
  var T = window.TH10;
  function geo(el, from) {
    var a = from.getBoundingClientRect(),
      b = el.getBoundingClientRect();
    if (!a.width || !b.width) return null;
    return {
      dx: a.left + a.width / 2 - (b.left + b.width / 2),
      dy: a.top + a.height / 2 - (b.top + b.height / 2),
      s: Math.max(0.12, Math.min(a.width / b.width, a.height / b.height)),
    };
  }
  T.fx.zoomIn = function (el, from) {
    var g = from && geo(el, from);
    if (!g) return T.fx.run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
    return T.fx.run(
      el,
      [
        { transform: "translate(" + g.dx + "px," + g.dy + "px) scale(" + g.s + ")", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)", fill: "none" },
    );
  };
  T.fx.zoomOut = function (el, to) {
    var g = to && geo(el, to);
    if (!g) return T.fx.run(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "none" });
    return T.fx.run(
      el,
      [
        { transform: "none", opacity: 1 },
        { transform: "translate(" + g.dx + "px," + g.dy + "px) scale(" + g.s + ")", opacity: 0 },
      ],
      { duration: 320, easing: "ease-in", fill: "none" },
    );
  };
})();
