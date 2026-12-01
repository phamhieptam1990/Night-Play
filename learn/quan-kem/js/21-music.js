/* NHẠC NỀN QUÁN KEM (WebAudio tự sinh, không tệp): hai bản — "shop" (quầy, bàn, cửa hàng: nhịp vui kiểu bossa) và "kitchen" (gian bếp: nhanh hơn, tiếng gảy như marimba + lắc shaker).
   Theo nút âm thanh của quán (QK.sound): tắt loa là dừng. Tự nhỏ đi khi khách / bếp đang NÓI (QK.speak → duck). Chỉ bắt đầu sau lần chạm đầu (chính sách autoplay). Dừng khi ẩn tab. QK.music.theme("shop"|"kitchen"). */
(function () {
  "use strict";
  let AC = null, mg = null, timer = 0, th = "shop", step = 0, nextT = 0, on = false, duckT = 0;
  const T = {
    shop: { bpm: 96, swing: .12, vol: 1, prog: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]], root: 60, mel: [0, 2, 4, 7, 9, 12], wave: "triangle" },
    kitchen: { bpm: 124, swing: 0, vol: .9, prog: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], root: 62, mel: [0, 2, 4, 7, 9, 12, 14], wave: "sine" }
  };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function ctx() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); mg = AC.createGain(); mg.gain.value = .9; const lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3200; mg.connect(lp); lp.connect(AC.destination); } catch (e) { return null; } } if (AC.state === "suspended") { try { AC.resume(); } catch (e) {} } return AC; }
  function tone(m, t, d, vol, wave, att) {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = wave; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (att || .015)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(mg); o.start(t); o.stop(t + d + .05);
  }
  function hat(t, vol) {
    const n = AC.sampleRate * .04 | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = "highpass"; f.frequency.value = 6500; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(mg); s.start(t);
  }
  function play(i, t) {   /* i = số nốt móc đơn (16 móc = 1 ô nhịp; mỗi hợp âm 1 ô) */
    const c = T[th], bar = Math.floor(i / 16) % 4, s = i % 16, ch = c.prog[bar], v = c.vol * .05;
    if (s === 0 || s === 8) { tone(c.root - 24 + ch[0], t, .5, v * 1.5, "sine"); }
    if (th === "shop") { if (s % 4 === 0) ch.forEach((n, k) => tone(c.root + n, t + k * .018, .7, v * .5, "sine")); if (s % 4 === 2) hat(t, v * .5); }
    else { if (s % 2 === 0) hat(t, v * .35); if (s % 4 === 0) tone(c.root - 12 + ch[(s / 4) % ch.length], t, .18, v * .8, "triangle"); }
    if (s % 2 === 0 && Math.random() < (th === "shop" ? .55 : .7)) { const n = c.mel[Math.floor(Math.random() * c.mel.length)]; tone(c.root + 12 + n, t, th === "shop" ? .35 : .22, v * (th === "shop" ? 1 : 1.1), c.wave, .008); }
  }
  function tick() {
    if (!on || !AC) return; if (document.hidden) return; const c = T[th], dur = 60 / c.bpm / 4;
    if (nextT < AC.currentTime) nextT = AC.currentTime + .05;
    while (nextT < AC.currentTime + .4) { play(step, nextT + ((step % 2) ? dur * c.swing : 0)); nextT += dur; step++; }
  }
  const M = QK.music = {
    unlock() { if (!ctx()) return; try { if (AC.state !== "running") AC.resume(); const o = AC.createOscillator(), g = AC.createGain(); g.gain.value = 0; o.connect(g); g.connect(AC.destination); o.start(0); o.stop(AC.currentTime + .02); } catch (e) {} },   /* mở khoá trong cú chạm thật (iPad/Safari) */
    start() { if (!QK.sound() || !ctx()) return; M.unlock(); if (on) return; on = true; step = 0; nextT = 0; clearInterval(timer); timer = setInterval(tick, 120); },
    stop() { on = false; clearInterval(timer); },
    theme(n) { if (T[n] && th !== n) { th = n; step = 0; } },
    duck(ms) { if (!mg) return; const t = AC.currentTime; mg.gain.cancelScheduledValues(t); mg.gain.setTargetAtTime(.25, t, .08); clearTimeout(duckT); duckT = setTimeout(() => { if (mg) mg.gain.setTargetAtTime(.9, AC.currentTime, .4); }, ms || 2800); }
  };
  const sp = QK.speak; QK.speak = (t, r) => { M.duck(Math.min(5000, 1200 + String(t).length * 70)); return sp(t, r); };
  const ss = QK.setSound; QK.setSound = v => { ss(v); if (v) M.start(); else M.stop(); };
  const unlock = () => { if (QK.sound()) M.start(); };
  ["click", "touchend", "pointerup", "keydown"].forEach(e => addEventListener(e, unlock, { passive: true, capture: true }));   /* iPad/Safari: chỉ cú chạm THẬT (không phải pointerdown) mới mở được âm thanh */
  document.addEventListener("visibilitychange", () => { if (document.hidden) { if (AC) try { AC.suspend(); } catch (e) {} } else if (on && AC) { try { AC.resume(); } catch (e) {} } });
})();
