/* Máy tiếng của bài kể chuyện, tự tổng hợp bằng WebAudio (không tệp thu sẵn). Mỗi lúc chỉ một "màn tiếng": tiếng mới làm tiếng cũ tắt dần.
   Chỉ chạy sau lần chạm đầu, theo nút loa, ngừng khi ẩn trang. Âm nền phòng đêm rất nhỏ.
   createAudio(CUES): CUES = { "tên"(k) { k.tone(f, lúc, dài, opts); k.hiss(lúc, dài, f, opts) } }; tên kết thúc bằng "bad" là tiếng hỏng. */
import { isMuted } from "./sound.js";

export function createAudio(CUES) {
  let ac = null, master = null, voice = null, noise = null, chirp = 0;

  function start() {
    if (ac || isMuted()) return;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const limit = ac.createDynamicsCompressor();
    limit.threshold.value = -18;
    limit.connect(ac.destination);
    master = ac.createGain();
    master.connect(limit);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ambience();
  }
  /* gió đêm rất khẽ và thỉnh thoảng tiếng dế */
  function ambience() {
    const src = ac.createBufferSource(), low = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noise; src.loop = true;
    low.type = "lowpass"; low.frequency.value = 260;
    g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.016, ac.currentTime + 2);
    src.connect(low).connect(g).connect(master);
    src.start();
    chirp = setInterval(() => {
      if (!ac || ac.state !== "running" || isMuted()) return;
      const k = kit(master);
      for (let i = 0; i < 3; i++) k.tone(4100, i * 0.085, 0.045, { vol: 0.0045 });
    }, 4300);
  }
  /* bộ nhạc cụ: tone = nốt có thể trượt cao độ, hiss = tiếng gió lọc */
  function kit(bus) {
    const env = (g, at, d, vol, attack) => {
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + Math.min(attack, d / 2));
      g.gain.exponentialRampToValueAtTime(0.0001, at + d);
    };
    return {
      tone(f, t, d, { type = "sine", vol = 0.06, to, attack = 0.015, wob } = {}) {
        const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t;
        o.type = type;
        o.frequency.setValueAtTime(f, at);
        if (to) o.frequency.exponentialRampToValueAtTime(to, at + d);
        if (wob) {
          const l = ac.createOscillator(), a = ac.createGain();
          l.frequency.value = wob; a.gain.value = f * 0.14;
          l.connect(a).connect(o.frequency);
          l.start(at); l.stop(at + d);
        }
        env(g, at, d, vol, attack);
        o.connect(g).connect(bus);
        o.start(at); o.stop(at + d + 0.03);
      },
      hiss(t, d, f, { to, q = 1.2, vol = 0.05, attack = 0.05, type = "bandpass" } = {}) {
        const s = ac.createBufferSource(), flt = ac.createBiquadFilter(), g = ac.createGain(), at = ac.currentTime + t;
        s.buffer = noise; s.loop = true;
        flt.type = type; flt.Q.value = q;
        flt.frequency.setValueAtTime(f, at);
        if (to) flt.frequency.exponentialRampToValueAtTime(to, at + d);
        env(g, at, d, vol, attack);
        s.connect(flt).connect(g).connect(bus);
        s.start(at); s.stop(at + d + 0.03);
      },
    };
  }
  function fadeOut() {
    if (!voice) return;
    const old = voice;
    voice = null;
    old.gain.setTargetAtTime(0.0001, ac.currentTime, 0.04);
    setTimeout(() => old.disconnect(), 400);
  }
  function live() { return ac && !isMuted() && !document.hidden; }

  function stopCue() { if (ac) fadeOut(); }
  /* name = tên trong cues.js; short: máy giảm chuyển động thì chỉ giữ tiếng chốt ở cuối */
  function cue(name, short) {
    if (!live() || !CUES[name]) return;
    fadeOut();
    voice = ac.createGain();
    voice.connect(master);
    const k = kit(voice);
    if (!short) return CUES[name](k);
    k.tone(name.endsWith("bad") ? 330 : 784, 0, 0.3, { type: "triangle", vol: 0.05, to: name.endsWith("bad") ? 220 : 1046 });
  }
  let lastPing = 0;
  function ping(mine) {
    if (!live() || ac.currentTime - lastPing < 0.3) return;
    lastPing = ac.currentTime;
    const k = kit(master);
    k.tone(mine ? 620 : 880, 0.02, 0.09, { vol: 0.03 });
    k.tone(mine ? 830 : 1175, 0.09, 0.13, { vol: 0.025 });
  }

  function initAudio() {
    const wake = () => {
      start();
      if (ac && ac.state === "suspended" && !document.hidden) ac.resume();
    };
    addEventListener("pointerdown", wake, { capture: true });
    addEventListener("keydown", wake, { capture: true });
    document.addEventListener("visibilitychange", () => {
      if (!ac) return;
      if (document.hidden) ac.suspend(); else ac.resume();
    });
    /* chạy sau nút loa (đã đăng kí trước đó) nên isMuted() là trạng thái mới */
    document.querySelector("#snd").addEventListener("click", () => {
      if (!isMuted()) wake();
      if (master) master.gain.value = isMuted() ? 0 : 1;
    });
  }
  const audioState = () => ({ made: !!ac, state: ac?.state, voice: !!voice, chirp: !!chirp });
  return { initAudio, cue, ping, stopCue, audioState };
}
