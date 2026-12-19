/* Nhạc tập trung (không giọng đọc, không tệp âm thanh): WebAudio tự sinh nền nhẹ (hợp âm pentatonic chậm + chuông thưa), âm lượng nhỏ.
   TH.makeMusic() → nút bật/tắt (icon nốt nhạc). Nhớ bật/tắt ở th-music; rời bài (stop) hoặc tab ẩn thì dừng. */
(function () {
  var T = window.TH,
    KEY = "th-music",
    AC = null,
    master = null,
    timer = null,
    nextAt = 0,
    step = 0,
    playing = false,
    subs = [];
  /* Hợp âm (Hz) vòng C – Am – F – G, nốt chuông lấy từ thang C pentatonic */
  var CH = [[130.8, 164.8, 196.0, 246.9], [110.0, 164.8, 196.0, 261.6], [87.3, 130.8, 174.6, 220.0], [98.0, 146.8, 196.0, 246.9]],
    BELL = [523.3, 587.3, 659.3, 784.0, 880.0, 1046.5];
  function ctx() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
    } catch (e) {}
    return AC;
  }
  function tone(f, t, len, type, vol, filt) {
    var o = AC.createOscillator(),
      g = AC.createGain(),
      lp = AC.createBiquadFilter();
    o.type = type;
    o.frequency.value = f;
    lp.type = "lowpass";
    lp.frequency.value = filt;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(1.6, len * 0.35));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(lp);
    lp.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + len + 0.05);
  }
  function schedule() {
    if (!playing || !AC) return;
    while (nextAt < AC.currentTime + 1.5) {
      var c = CH[Math.floor(step / 4) % CH.length];
      if (step % 4 === 0) c.forEach(function (f, i) { tone(f, nextAt + i * 0.12, 8.5, i < 2 ? "triangle" : "sine", 0.05, 900); });
      if (Math.random() < 0.7) tone(BELL[Math.floor(Math.random() * BELL.length)], nextAt + 0.3 + Math.random() * 0.8, 2.6, "sine", 0.028, 3000);
      nextAt += 2;
      step++;
    }
  }
  function start() {
    if (playing || !ctx()) return;
    master = AC.createGain();
    master.gain.value = 0.9;
    master.connect(AC.destination);
    playing = true;
    nextAt = AC.currentTime + 0.1;
    step = 0;
    schedule();
    timer = setInterval(schedule, 400);
    sync();
  }
  function stop() {
    if (!playing) return;
    playing = false;
    clearInterval(timer);
    var m = master;
    try {
      m.gain.setValueAtTime(m.gain.value, AC.currentTime);
      m.gain.linearRampToValueAtTime(0, AC.currentTime + 0.4);
    } catch (e) {}
    setTimeout(function () {
      try {
        m.disconnect();
      } catch (e) {}
    }, 600);
    sync();
  }
  function sync() {
    subs.forEach(function (f) { f(); });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && playing) stop();
  });
  T.music = { start: start, stop: stop, isOn: function () { return playing; } };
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
