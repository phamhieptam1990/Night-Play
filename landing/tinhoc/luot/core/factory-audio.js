/* Máy phát tiếng của một bài (WebAudio, không tệp thu, không giọng đọc, không tiếng "sai"):
   createAudio(SOUNDS, ambient) -> { play(tên, v), hush(), state() }. SOUNDS: tên -> [kênh, ({tone, hiss}, v) => void].
   Chỉ chạy sau lần chạm đầu, theo nút loa, ngừng khi ẩn trang. Mỗi kênh một tiếng: tiếng mới làm tiếng cũ cùng kênh tắt. */
import { isMuted } from "./sound.js";

export function createAudio(SOUNDS, ambient = {}) {
  let ac, out, amb, noiseBuf;
  const lanes = {}, lastAt = {}, log = [];
  const ready = () => ac && ac.state === "running" && !isMuted();
  function noise() {
    if (noiseBuf) return noiseBuf;
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0, s = 9; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741824 - 1; }
    return noiseBuf;
  }
  /* bộ dụng cụ gắn vào một đầu ra: tone(f, trễ, dài, {type, vol, to}), hiss(f, trễ, dài, {vol, q, type, to}) */
  const kit = (to0) => ({
    tone(f, t, d, { type = "sine", vol = 0.1, to } = {}) {
      const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t;
      o.type = type;
      o.frequency.setValueAtTime(f, at);
      if (to) o.frequency.exponentialRampToValueAtTime(to, at + d);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g).connect(to0);
      o.start(at);
      o.stop(at + d + 0.02);
    },
    hiss(f, t, d, { vol = 0.1, q = 1, type = "bandpass", to } = {}) {
      const s = ac.createBufferSource(), flt = ac.createBiquadFilter(), g = ac.createGain(), at = ac.currentTime + t;
      s.buffer = noise();
      flt.type = type;
      flt.Q.value = q;
      flt.frequency.setValueAtTime(f, at);
      if (to) flt.frequency.exponentialRampToValueAtTime(to, at + d);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      s.connect(flt).connect(g).connect(to0);
      s.start(at, (t * 0.37) % 1);
      s.stop(at + d + 0.02);
    },
  });
  function startAmbient() {
    amb = ac.createGain();
    amb.gain.value = 0;
    amb.connect(out);
    const s = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise();
    s.loop = true;
    lp.type = "lowpass";
    lp.frequency.value = ambient.cut || 260;
    g.gain.value = 0.045;
    s.connect(lp).connect(g).connect(amb);
    s.start();
    if (ambient.every) {
      let n = 0;
      setInterval(() => ready() && ambient.tick(kit(amb), ++n), ambient.every);
    }
  }
  function sync() {
    if (!ac) return;
    const want = !isMuted() && !document.hidden;
    if (want && ac.state === "suspended") ac.resume().then(sync);
    else if (!want && ac.state === "running") ac.suspend();
    amb.gain.setTargetAtTime(want ? 1 : 0, ac.currentTime, 0.4);
  }
  function unlock() {
    if (isMuted() || document.hidden) return;
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ac = new C();
      out = ac.createGain();
      out.connect(ac.destination);
      startAmbient();
    }
    sync();
  }
  addEventListener("pointerdown", unlock, { capture: true });
  addEventListener("pointerup", unlock, { capture: true });
  addEventListener("keydown", unlock, { capture: true });
  addEventListener("click", (e) => e.target.closest?.("#snd") && setTimeout(() => (isMuted() ? sync() : unlock()), 0));
  document.addEventListener("visibilitychange", sync);
  return {
    play(name, v = 0) {
      if (!ready()) return;
      const [lane, make] = SOUNDS[name], now = ac.currentTime;
      if (lane === "tick" && now - (lastAt[name] || -1) < 0.045) return;
      lastAt[name] = now;
      if (lanes[lane]) lanes[lane].gain.setTargetAtTime(0, now, 0.012);
      const n = (lanes[lane] = ac.createGain());
      n.connect(out);
      make(kit(n), v);
      log.push(name);
      if (log.length > 60) log.shift();
    },
    /* đổi trạm: tiếng đang kêu của trạm cũ tắt theo */
    hush() { if (ac) for (const g of Object.values(lanes)) g.gain.setTargetAtTime(0, ac.currentTime, 0.03); },
    state: () => ({ state: ac?.state || "none", muted: isMuted(), log }),
  };
}
