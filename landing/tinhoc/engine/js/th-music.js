/* Nhạc tập trung (không giọng đọc, không tệp âm thanh): WebAudio tự sinh, mỗi chủ đề một "cảnh" riêng (th-music-scenes.js, bộ phát th-music-synth.js).
   TH.music.scene("t3"|3|"lab") đặt cảnh (đang phát thì crossfade 1,5s); tắt nhạc thì chỉ nhớ cảnh.
   TH.makeMusic() → nút bật/tắt (icon nốt nhạc). Nhớ bật/tắt ở th-music; rời bài (stop) hoặc tab ẩn thì dừng. */
(function () {
  var T = window.TH,
    KEY = "th-music",
    AC = null,
    chain = null,
    run = null,
    timer = null,
    key = "lab",
    seed = 1,
    playing = false,
    subs = [];
  function ctx() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
    } catch (e) {}
    return AC;
  }
  function norm(k) {
    k = String(k == null ? "lab" : k);
    if (/^\d$/.test(k)) k = "t" + k;
    return T.musicScenes && T.musicScenes[k] ? k : "lab";
  }
  function mk(fade) {
    return T.musicRun(AC, chain.input, T.musicScenes[key], { t0: AC.currentTime + 0.05, seed: seed++ * 7919 + (Date.now() % 1000), fadeIn: fade });
  }
  function schedule() {
    if (playing && AC && run) run.schedule(AC.currentTime + 1.5);
  }
  /* Đổi cảnh: cảnh cũ mờ dần 1,5s rồi giải phóng hết node; cảnh mới hiện dần cùng lúc (không click) */
  function scene(k) {
    k = norm(k);
    if (k === key) return;
    key = k;
    if (!playing || !AC || !chain) return;
    var old = run, t = AC.currentTime;
    old.fadeOut(t, 1.5);
    setTimeout(function () { old.kill(); }, 1800);
    run = mk(1.5);
    schedule();
  }
  function start() {
    if (playing || !ctx() || !T.musicRun) return;
    chain = T.musicChain(AC, AC.destination);
    if (duckF !== 1) chain.master.gain.value = 0.126 * duckF;
    run = mk(1.2);
    playing = true;
    schedule();
    timer = setInterval(schedule, 400);
    sync();
  }
  function stop() {
    if (!playing) return;
    playing = false;
    clearInterval(timer);
    var ch = chain, r = run;
    chain = run = null;
    try {
      ch.master.gain.setValueAtTime(ch.master.gain.value, AC.currentTime);
      ch.master.gain.linearRampToValueAtTime(0, AC.currentTime + 0.4);
    } catch (e) {}
    setTimeout(function () {
      try { r.kill(); } catch (e) {}
      try { ch.out.disconnect(); } catch (e) {}
    }, 600);
    sync();
  }
  var duckF = 1;
  /* Hạ/nâng âm lượng tổng (0..1), dùng khi có lời đọc; chain mới tạo lại thì áp lại. */
  function duck(f) {
    duckF = f;
    if (chain && AC) chain.master.gain.setTargetAtTime(0.126 * f, AC.currentTime, 0.3);
  }
  function sync() {
    subs.forEach(function (f) { f(); });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && playing) stop();
  });
  T.music = { duck: duck, start: start, stop: stop, scene: scene, sceneKey: function () { return key; }, isOn: function () { return playing; } };
  T.makeMusic = function () {
    var b = T.h("button", { class: "th-spk th-music th-ib", type: "button", "aria-pressed": "false", "aria-label": "Bật nhạc tập trung", title: "Nhạc tập trung" }, T.icon("music", 22));
    function paint() {
      b.setAttribute("aria-pressed", String(playing));
      b.setAttribute("aria-label", playing ? "Tắt nhạc tập trung" : "Bật nhạc tập trung");
      b.classList.toggle("on", playing);
    }
    b.addEventListener("click", function () {
      if (playing) {
        T.store.set(KEY, "0");
        stop();
      } else {
        T.store.set(KEY, "1");
        start();
      }
    });
    subs.push(paint);
    paint();
    if (T.store.get(KEY) === "1") {
      /* lần bật trước còn nhớ: trình duyệt cần một chạm rồi mới cho phát */
      var go = function () {
        document.removeEventListener("pointerdown", go, true);
        if (T.store.get(KEY) === "1" && b.isConnected) start();
      };
      document.addEventListener("pointerdown", go, true);
    }
    return b;
  };
})();
