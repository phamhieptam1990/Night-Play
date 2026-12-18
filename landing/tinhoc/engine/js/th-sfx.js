/* Âm thanh hiệu ứng WebAudio (không tệp, không giọng đọc), cách viết theo learn/js/sound.js. T.sfx(kind): tap ok no flip whoosh tick unlock.
   1 AudioContext chung, gain <= 0.2, throttle 40ms mỗi loại, im khi tab ẩn / tắt tiếng chung (ng-rp-mute) / tắt riêng (th-sfx). */
(function () {
  var T = window.TH,
    AC = null,
    last = {},
    KEY = "th-sfx";
  function get(k) {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  }
  function on() {
    return T.store.get(KEY, "th10-sfx") !== "0" && get("ng-rp-mute") !== "1";
  }
  function ctx() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
    } catch (e) {}
    return AC;
  }
  /* [tần số, trễ giây, độ dài giây, kiểu sóng, âm lượng, tần số cuối?] */
  var SEQ = {
    tap: [[1100, 0, 0.05, "sine", 0.18, 600]],
    tick: [[1500, 0, 0.03, "square", 0.06, 1100]],
    ok: [[660, 0, 0.16, "sine", 0.18], [880, 0.09, 0.2, "sine", 0.18]],
    no: [[220, 0, 0.18, "triangle", 0.2, 170]],
    flip: [[520, 0, 0.07, "triangle", 0.14, 900], [780, 0.05, 0.08, "sine", 0.1]],
    whoosh: [[300, 0, 0.22, "sawtooth", 0.05, 1200]],
    unlock: [[523, 0, 0.14, "sine", 0.16], [659, 0.08, 0.14, "sine", 0.16], [784, 0.16, 0.14, "sine", 0.16], [1047, 0.24, 0.26, "sine", 0.16]],
  };
  T.sfx = function (kind) {
    var s = SEQ[kind];
    if (!s || document.hidden || !on()) return;
    var t = performance.now();
    if (last[kind] && t - last[kind] < 40) return;
    last[kind] = t;
    var a = ctx();
    if (!a) return;
    try {
      var now = a.currentTime;
      s.forEach(function (n) {
        var o = a.createOscillator(),
          g = a.createGain(),
          t0 = now + n[1];
        o.type = n[3];
        o.frequency.setValueAtTime(n[0], t0);
        if (n[5]) o.frequency.exponentialRampToValueAtTime(n[5], t0 + n[2]);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(Math.min(n[4], 0.2), t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[2]);
        o.connect(g);
        g.connect(a.destination);
        o.start(t0);
        o.stop(t0 + n[2] + 0.03);
      });
    } catch (e) {}
  };
  T.sfx.enabled = function () {
    return T.store.get(KEY, "th10-sfx") !== "0";
  };
  T.sfx.set = function (v) {
    try {
      localStorage.setItem(KEY, v ? "1" : "0");
    } catch (e) {}
    if (v) T.sfx("tap");
  };
  /* mở khoá ở cú chạm đầu (iPhone/Safari) */
  ["pointerdown", "touchstart", "keydown"].forEach(function (ev) {
    addEventListener(
      ev,
      function () {
        var a = ctx();
        try {
          var s = a.createBufferSource();
          s.buffer = a.createBuffer(1, 1, 22050);
          s.connect(a.destination);
          s.start(0);
        } catch (e) {}
      },
      { once: true, passive: true },
    );
  });
  /* gắn chung cho MỌI nút/tab/ô/thanh kéo trong khung (widget + màn), không phải vá từng chỗ */
  document.addEventListener(
    "click",
    function (e) {
      var b = e.target.closest && e.target.closest("button, [role=tab], [role=radio], [role=switch], label");
      if (!b || !b.closest("#thApp, .th-fxbtn")) return;
      T.sfx(b.classList.contains("bt-sw") || b.classList.contains("th-step") ? "tick" : "tap");
    },
    true,
  );
  document.addEventListener(
    "input",
    function (e) {
      if (e.target.closest && e.target.closest("#thApp") && /range|number|text/.test(e.target.type)) T.sfx("tick");
    },
    true,
  );
})();
