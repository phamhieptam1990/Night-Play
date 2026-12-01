/* NHẠC NỀN VƯỜN THÚ (WebAudio tự sinh, không tệp): có GIAI ĐIỆU + hợp âm + bass + nhịp nhẹ (không còn vài nốt thưa của PlayMusic). Hai bản: "garden" (cảnh các chuồng: êm, vui, 88 nhịp/phút)
   và "play" (mở hoạt động / ấp trứng, có lớp phủ .hx: nhanh hơn, nhảy nhót 112). Theo nút loa của trang (PlaySound.on / onChange); tự NHỎ ĐI khi thú / bé đang NÓI (Voice, NPTTS); dừng khi ẩn tab.
   Bắt đầu NGAY khi bé chạm lần đầu (chạm màn "Bật loa" là có nhạc; chính sách autoplay không cho phát trước đó). */
(function () {
  "use strict";
  const T = {
    garden: { bpm: 88, swing: .1, vol: 1, root: 60, prog: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]], mel: [0, 2, 4, 7, 9, 12, 14], wave: "triangle", p: .6 },
    lotus: { bpm: 122, swing: .12, vol: 1, root: 67, prog: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], mel: [0, 2, 4, 7, 9, 12, 14, 16], wave: "triangle", p: .85 },   /* Nhảy lá sen: vui, nảy, nhanh dần theo quãng đường */
    play: { bpm: 112, swing: 0, vol: .95, root: 64, prog: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], mel: [0, 2, 4, 7, 9, 12, 14, 16], wave: "sine", p: .75 }
  };
  let AC = null, mg = null, timer = 0, th = "garden", step = 0, nextT = 0, on = false, duckT = 0, cur = "";
  const hz = m => 440 * Math.pow(2, (m - 69) / 12), want = () => document.querySelector(".hx .lt-cv") ? "lotus" : document.querySelector(".hx") ? "play" : "garden", okSound = () => !window.PlaySound || PlaySound.on();
  function ctx() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); mg = AC.createGain(); mg.gain.value = .9; const lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3400; mg.connect(lp); lp.connect(AC.destination); } catch (e) { return null; } }
    if (AC.state === "suspended") { try { AC.resume(); } catch (e) {} } return AC;
  }
  function tone(m, t, d, v, wave, att) {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = wave; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (att || .015)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(mg); o.start(t); o.stop(t + d + .05);
  }
  function hat(t, v) {
    const n = AC.sampleRate * .035 | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = "highpass"; f.frequency.value = 6500; g.gain.value = v; s.connect(f); f.connect(g); g.connect(mg); s.start(t);
  }
  function play(i, t) {   /* i = nốt móc đơn; 16 móc = 1 ô nhịp = 1 hợp âm */
    const c = T[th], ch = c.prog[Math.floor(i / 16) % 4], s = i % 16, v = c.vol * .085;
    if (s === 0 || s === 8) tone(c.root - 24 + ch[0], t, .6, v * 1.7, "sine");
    if (th === "garden") { if (s % 4 === 0) ch.forEach((n, k) => tone(c.root + n, t + k * .02, .8, v * .55, "sine")); if (s % 4 === 2) hat(t, v * .5); }
    else { if (s % 2 === 0) hat(t, v * .4); if (s % 4 === 0) tone(c.root - 12 + ch[(s / 4) % ch.length], t, .2, v * .9, "triangle"); }
    if (s % 2 === 0 && Math.random() < c.p) tone(c.root + 12 + c.mel[Math.floor(Math.random() * c.mel.length)], t, th === "garden" ? .4 : .24, v * 1.15, c.wave, .008);
  }
  function tick() {
    if (on && !okSound()) { stop(); return; }   /* tắt loa (HUD) → dừng ngay, không cần đăng ký sự kiện */
    if (!on || !AC || document.hidden) return; const n = want(); if (n !== cur) { cur = n; th = n; step = 0; }
    const c = T[th], L = window.VT && VT.lotusState, dur = 60 / (c.bpm + (th === "lotus" && L && L.NR ? 30 * Math.max(0, Math.min(1, L.pos / L.NR)) : 0)) / 4;   /* lotus: nhịp nhanh dần */ if (nextT < AC.currentTime) nextT = AC.currentTime + .05;
    while (nextT < AC.currentTime + .4) { play(step, nextT + (step % 2 ? dur * c.swing : 0)); nextT += dur; step++; }
  }
  /* MỞ KHOÁ ÂM THANH: trình duyệt (nhất là iPad/Safari) chỉ cho AudioContext chạy trong một cú CHẠM THẬT (click / touchend / pointerup, KHÔNG phải pointerdown) → mỗi cú chạm như vậy đều resume() và phát một tiếng im lặng để mở khoá */
  function unlock() {
    if (!ctx()) return; try { if (AC.state !== "running") AC.resume(); const o = AC.createOscillator(), g = AC.createGain(); g.gain.value = 0; o.connect(g); g.connect(AC.destination); o.start(0); o.stop(AC.currentTime + .02); } catch (e) {}
  }
  function start() { if (!okSound() || !ctx()) return; unlock(); if (on) return; on = true; step = 0; nextT = 0; clearInterval(timer); timer = setInterval(tick, 120); }
  function stop() { on = false; clearInterval(timer); }
  function duck(ms) { if (!mg) return; const t = AC.currentTime; mg.gain.cancelScheduledValues(t); mg.gain.setTargetAtTime(.25, t, .08); clearTimeout(duckT); duckT = setTimeout(() => { if (mg) mg.gain.setTargetAtTime(.9, AC.currentTime, .4); }, ms || 2800); }
  /* nhỏ nhạc khi có giọng nói (Voice.say / Voice.speak của learn/voice.js, NPTTS.speak của shared/tts.js) */
  const wrap = (o, k) => { if (o && typeof o[k] === "function" && !o[k].__duck) { const f = o[k]; o[k] = function (t) { duck(Math.min(5000, 1200 + String(t || "").length * 70)); return f.apply(this, arguments); }; o[k].__duck = 1; } };
  const hook = () => { wrap(window.Voice, "say"); wrap(window.Voice, "speak"); wrap(window.NPTTS, "speak"); };
  let sub = false;
  const first = () => { hook(); if (!sub && window.PlaySound && PlaySound.onChange) { sub = true; PlaySound.onChange(v => { if (v) start(); else stop(); }); } if (okSound()) start(); };
  ["click", "touchend", "pointerup", "keydown"].forEach(e => addEventListener(e, first, { passive: true, capture: true }));   /* mỗi cú chạm đều mở khoá + thử phát (loa vừa bật lại thì phát tiếp); capture để không bị chặn */
  document.addEventListener("visibilitychange", () => { if (!AC) return; if (document.hidden) { try { AC.suspend(); } catch (e) {} } else if (on) { try { AC.resume(); } catch (e) {} } });
})();
