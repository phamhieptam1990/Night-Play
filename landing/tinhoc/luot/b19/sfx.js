/* Tiếng riêng của bài 19 (WebAudio, không tệp thu). Theo nút loa chung (core/sound.js), chỉ sau lần chạm đầu. */
import { isMuted } from "../core/sound.js";

let ac, out, noise, meter;
const last = new Map();
export const log = [];
function ensure() {
  if (isMuted() || document.hidden) return false;
  try {
    if (!ac) {
      if (!navigator.userActivation?.hasBeenActive) return false;
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 10;
      meter = ac.createAnalyser();
      out = ac.createGain();
      out.connect(comp); comp.connect(meter); meter.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === "suspended") ac.resume();
    return true;
  } catch (e) { return false; }
}
function env(g, at, vol, dur) {
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + Math.min(0.015, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
}
function tone(f, t = 0, d = 0.1, type = "sine", vol = 0.09, to) {
  const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t;
  o.type = type;
  o.frequency.setValueAtTime(f, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + d);
  env(g, at, vol, d);
  o.connect(g).connect(out);
  o.start(at); o.stop(at + d + 0.03);
}
function hiss(t, d, vol, type, f, to, q = 1) {
  const s = ac.createBufferSource(), flt = ac.createBiquadFilter(), g = ac.createGain(), at = ac.currentTime + t;
  s.buffer = noise;
  flt.type = type; flt.Q.value = q;
  flt.frequency.setValueAtTime(f, at);
  if (to) flt.frequency.exponentialRampToValueAtTime(to, at + d);
  env(g, at, vol, d);
  s.connect(flt).connect(g).connect(out);
  s.start(at, Math.random() * 0.4); s.stop(at + d + 0.03);
}
const make = (name, gap, fn) => (...a) => {
  if (!ensure()) return;
  const t = performance.now();
  if (t - (last.get(name) || -1e9) < gap) return;
  last.set(name, t);
  log.push(name);
  if (log.length > 200) log.shift();
  fn(...a);
};
export const sfx = {
  rain: make("rain", 500, () => { hiss(0, 0.7, 0.09, "highpass", 2500); for (let i = 0; i < 5; i++) tone(1400 + Math.random() * 900, i * 0.11, 0.05, "sine", 0.03, 700); }),
  sun: make("sun", 200, () => [659, 831, 988].forEach((f, i) => tone(f, i * 0.07, 0.4, "triangle", 0.05))),
  cloud: make("cloud", 200, () => { hiss(0, 0.5, 0.07, "lowpass", 500, 1200); tone(330, 0, 0.3, "sine", 0.05, 280); }),
  yes: make("yes", 90, () => { tone(988, 0, 0.22, "sine", 0.1); tone(1480, 0.05, 0.3, "sine", 0.06); }),
  no: make("no", 90, () => tone(330, 0, 0.2, "sine", 0.09, 220)),
  water: make("water", 80, (k = 0) => { hiss(0, 0.28, 0.1, "bandpass", 2400, 900, 3); for (let i = 0; i < 3; i++) tone(900 + k * 80 + i * 210, 0.04 + i * 0.05, 0.07, "sine", 0.04, 1500); }),
  roll: make("roll", 70, (k = 0) => { tone(220 + k * 40, 0, 0.14, "triangle", 0.07, 340 + k * 40); hiss(0, 0.12, 0.05, "bandpass", 700, 1100, 4); }),
  gate: make("gate", 120, (open) => { hiss(0, 0.22, 0.09, "bandpass", open ? 500 : 1400, open ? 1600 : 400, 6); tone(open ? 392 : 196, 0.18, 0.12, "square", 0.04); }),
  bump: make("bump", 200, () => { tone(110, 0, 0.14, "square", 0.08, 60); hiss(0, 0.06, 0.12, "lowpass", 900); }),
  flag: make("flag", 70, (k = 0) => { tone(523 * 2 ** (k / 6), 0, 0.12, "triangle", 0.09); hiss(0, 0.08, 0.06, "highpass", 3000); }),
  umbrella: make("umbrella", 90, () => { hiss(0, 0.12, 0.12, "bandpass", 900, 3000, 2); tone(294, 0.06, 0.12, "sine", 0.06, 392); }),
  swap: make("swap", 150, () => { tone(300, 0, 0.18, "triangle", 0.07, 600); tone(600, 0.1, 0.18, "triangle", 0.07, 300); }),
  coin: make("coin", 150, () => { tone(1568, 0, 0.12, "square", 0.05); tone(2093, 0.08, 0.3, "square", 0.05); }),
  meter: make("meter", 55, (k = 0) => tone(300 + k * 30, 0, 0.06, "square", 0.05)),
  day: make("day", 90, (k = 0, mood = "vui") => {
    const f = 523 * 2 ** ([0, 2, 4, 7, 9, 12, 14][k % 7] / 12);
    if (mood === "vui") { tone(f, 0, 0.25, "triangle", 0.09); tone(f * 2, 0.04, 0.2, "sine", 0.03); }
    else if (mood === "kho") { hiss(0, 0.1, 0.12, "highpass", 3500); tone(f / 2, 0, 0.18, "sawtooth", 0.03); }
    else tone(260, 0, 0.25, "sine", 0.1, 120);
  }),
  done: make("done", 300, () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.4, "sine", 0.08))),
};
export function peak() {
  if (!meter) return 0;
  const a = new Float32Array(meter.fftSize);
  meter.getFloatTimeDomainData(a);
  return a.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
}
