/* TRƯỢT NƯỚC · nhạc nền vui (WebAudio tự sinh, không tệp): bass + giai điệu ngũ cung theo vòng hợp âm C–Am–F–G + trống nhẹ; nhịp nhanh dần theo tốc độ trượt (KC.slideP.sp).
   Nhẹ: mỗi nốt 1 dao động ngắn, lập lịch bằng setTimeout từng nốt móc đơn. Tôn trọng nút loa (PlaySound.on()) và ẩn tab. Dừng nhạc cảnh chợ (PlayMusic) khi vào game, phát lại khi thoát. */
(function () {
  "use strict";
  const M = KC.slideMusic = {}, CH = [[48, 55, 60], [45, 52, 57], [41, 48, 53], [43, 50, 55]], SC = [0, 2, 4, 7, 9, 12, 14, 16];   /* gốc hợp âm theo ô nhịp; thang ngũ cung */
  const f = m => 440 * Math.pow(2, (m - 69) / 12);
  let timer = 0, step = 0, on = false, noise = null, melo = 3;
  const ac = () => { const A = KC.slideAC || (KC.slideAC = new (window.AudioContext || window.webkitAudioContext)()); if (A.state === "suspended") A.resume(); return A; };
  const tone = (A, m, d, v, ty, t0) => { const o = A.createOscillator(), g = A.createGain(); o.type = ty; o.frequency.value = f(m); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .01); g.gain.exponentialRampToValueAtTime(.0005, t0 + d); o.connect(g); g.connect(A.destination); o.start(t0); o.stop(t0 + d + .03); };
  const hat = (A, v, t0) => { if (!noise) { const n = A.sampleRate * .05 | 0; noise = A.createBuffer(1, n, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); } const s = A.createBufferSource(), g = A.createGain(); g.gain.value = v; s.buffer = noise; s.connect(g); g.connect(A.destination); s.start(t0); };
  function tick() {
    if (!on) return; const sp = (KC.slideP && KC.slideP.sp) || 1, dur = 60 / (118 + 40 * Math.min(1.6, sp)) / 2;   /* nốt móc đơn */
    if (!document.hidden && (!window.PlaySound || PlaySound.on())) { try { const A = ac(), t = A.currentTime + .02, bar = Math.floor(step / 8) % 4, b = step % 8, chord = CH[bar];
      if (b % 2 === 0) tone(A, chord[0] - 12, dur * 1.6, .1, "triangle", t);                       /* bass đánh mỗi phách */
      if (b === 0 || b === 4) tone(A, chord[1], dur * 3, .035, "sine", t); if (b === 2 || b === 6) tone(A, chord[2], dur * 2, .03, "sine", t);   /* hợp âm */
      if (Math.random() < .8) { melo = Math.max(0, Math.min(SC.length - 1, melo + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); tone(A, 72 + SC[melo], dur * 1.8, .05, "triangle", t); }   /* giai điệu đi bộ trên thang ngũ cung */
      hat(A, b % 2 ? .05 : .025, t); } catch (e) {} }
    step++; timer = setTimeout(tick, dur * 1000);
  }
  M.start = () => { if (on) return; on = true; step = 0; try { if (window.PlayMusic) PlayMusic.stop(); ac(); } catch (e) {} tick(); };
  M.stop = (resume) => { on = false; clearTimeout(timer); if (resume && window.PlayMusic) try { PlayMusic.start({ root: 67, step: .55, wave: "triangle", vol: .045 }); } catch (e) {} };
})();
