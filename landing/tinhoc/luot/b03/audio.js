/* Tiếng của nhà máy, tổng hợp bằng WebAudio (không tệp thu sẵn, không giọng đọc, không tiếng "sai").
   Chỉ chạy sau lần chạm đầu, theo nút loa, ngừng khi ẩn trang. Mỗi kênh một tiếng: tiếng mới làm tiếng cũ cùng kênh tắt. */
import { isMuted } from "../core/sound.js";

let ac, out, amb, noiseBuf, clank = 0;
const lanes = {}, lastAt = {}, log = [];
const ready = () => ac && ac.state === "running" && !isMuted();

function noise() {
  if (noiseBuf) return noiseBuf;
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0, s = 9; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741824 - 1; }
  return noiseBuf;
}
/* một nốt: tần số f (lướt tới to), trễ t, dài d */
function tone(to0, f, t, d, { type = "sine", vol = 0.1, to } = {}) {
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
}
/* tiếng xào xạo lọc dải: cho tiếng cạch, xè, vút */
function hiss(to0, f, t, d, { vol = 0.1, q = 1, type = "bandpass", to } = {}) {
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
}

/* tên -> [kênh, cách dựng tiếng] */
const SOUNDS = {
  /* băng chuyền chạy: lạch cạch đều, khớp lúc món đi */
  belt: ["move", (n) => { for (let i = 0; i < 6; i++) { hiss(n, 900, i * 0.085, 0.035, { vol: 0.09, q: 3 }); tone(n, 95, i * 0.085, 0.05, { type: "triangle", vol: 0.07 }); } }],
  claw: ["move", (n) => { tone(n, 130, 0, 0.42, { type: "sawtooth", vol: 0.025, to: 210 }); hiss(n, 1800, 0, 0.4, { vol: 0.025, q: 6 }); }],
  fall: ["move", (n) => tone(n, 900, 0, 0.42, { vol: 0.05, to: 260 })],
  thud: ["hit", (n) => { tone(n, 140, 0, 0.14, { vol: 0.2, to: 60 }); hiss(n, 500, 0, 0.07, { vol: 0.07 }); }],
  /* bốn máy, mỗi máy một giọng */
  so: ["mach", (n) => { [0, 0.09, 0.18].forEach((t) => hiss(n, 2400, t, 0.03, { vol: 0.12, q: 4 })); tone(n, 1320, 0.28, 0.45, { vol: 0.09 }); tone(n, 1980, 0.28, 0.3, { vol: 0.045 }); }],
  vb: ["mach", (n) => {
    [0, 0.07, 0.13, 0.22, 0.28, 0.36].forEach((t, i) => { hiss(n, 3200 - i * 120, t, 0.028, { vol: 0.13, q: 5 });
    tone(n, 240, t, 0.03, { type: "square", vol: 0.02 }); }); tone(n, 2100, 0.46, 0.25, { vol: 0.05 });
  }],
  lg: ["mach", (n) => {
    tone(n, 190, 0, 0.09, { type: "square", vol: 0.09, to: 80 }); tone(n, 100, 0.1, 0.35, { type: "sawtooth", vol: 0.035 });
    tone(n, 880, 0.12, 0.12, { type: "triangle", vol: 0.08 });
  }],
  pic: ["mach", (n) => { hiss(n, 4200, 0, 0.05, { vol: 0.14, q: 2 }); hiss(n, 2600, 0.11, 0.07, { vol: 0.11, q: 2 }); tone(n, 660, 0.2, 0.22, { vol: 0.06, to: 990 }); }],
  ring: ["mach", (n) => [0, 0.16, 0.32, 0.56, 0.72, 0.88].forEach((t) => { tone(n, 1568, t, 0.2, { vol: 0.07 }); tone(n, 2093, t, 0.14, { vol: 0.035 }); })],
  noise: ["mach", (n) => { for (let i = 0; i < 9; i++) hiss(n, 700 + ((i * 1373) % 4200), i * 0.06, 0.07, { vol: 0.08, q: 2 }); }],
  /* kết quả buồn cười: nấc, phì, nảy ra. Vui chứ không phạt. */
  boing: ["mach", (n) => {
    tone(n, 190, 0, 0.13, { type: "triangle", vol: 0.13, to: 520 }); tone(n, 520, 0.13, 0.16, { type: "triangle", vol: 0.11, to: 230 });
    tone(n, 230, 0.29, 0.22, { type: "triangle", vol: 0.09, to: 640 });
  }],
  cough: ["mach", (n) => { hiss(n, 420, 0, 0.13, { vol: 0.2, q: 1.5 }); hiss(n, 360, 0.18, 0.18, { vol: 0.17, q: 1.5 }); tone(n, 180, 0.34, 0.3, { type: "triangle", vol: 0.09, to: 420 }); }],
  snip: ["mach", (n) => { hiss(n, 5200, 0, 0.04, { vol: 0.15, q: 3 }); hiss(n, 3800, 0.09, 0.05, { vol: 0.15, q: 3 }); tone(n, 700, 0.2, 0.25, { type: "triangle", vol: 0.08, to: 250 }); }],
  grow: ["mach", (n) => { tone(n, 300, 0, 0.35, { vol: 0.08, to: 900 }); tone(n, 1200, 0.33, 0.2, { vol: 0.06 }); }],
  chop: ["hit", (n) => { hiss(n, 2600, 0, 0.1, { vol: 0.16, q: 1.5, to: 700 }); tone(n, 320, 0.05, 0.08, { type: "triangle", vol: 0.1, to: 140 }); }],
  saw: ["move", (n) => { tone(n, 160, 0, 0.18, { type: "sawtooth", vol: 0.03, to: 240 }); hiss(n, 3400, 0, 0.18, { vol: 0.04, q: 8 }); }],
  dial: ["tick", (n) => hiss(n, 2200, 0, 0.025, { vol: 0.12, q: 6 })],
  stamp: ["hit", (n) => { hiss(n, 900, 0, 0.06, { vol: 0.14 }); tone(n, 110, 0.005, 0.16, { vol: 0.18, to: 55 }); tone(n, 1760, 0.09, 0.14, { type: "triangle", vol: 0.04 }); }],
  lever: ["hit", (n) => { hiss(n, 1400, 0, 0.05, { vol: 0.12, q: 3 }); tone(n, 160, 0.07, 0.1, { type: "square", vol: 0.05, to: 90 }); }],
  on: ["tick", (n) => { hiss(n, 2800, 0, 0.02, { vol: 0.1, q: 4 }); tone(n, 620, 0.01, 0.12, { type: "triangle", vol: 0.08, to: 930 }); }],
  off: ["tick", (n) => { hiss(n, 2000, 0, 0.02, { vol: 0.1, q: 4 }); tone(n, 520, 0.01, 0.1, { type: "triangle", vol: 0.06, to: 340 }); }],
  pipe: ["move", (n) => { hiss(n, 300, 0, 0.7, { vol: 0.12, q: 3, to: 2600 }); tone(n, 220, 0.05, 0.6, { vol: 0.05, to: 700 }); tone(n, 180, 0.66, 0.1, { vol: 0.15, to: 90 }); }],
  valve: ["hit", (n) => { [0, 0.08, 0.16, 0.24].forEach((t, i) => hiss(n, 1100 + i * 250, t, 0.04, { vol: 0.11, q: 7 })); hiss(n, 4000, 0.3, 0.2, { vol: 0.05, type: "highpass" }); }],
  plonk: ["tick", (n) => tone(n, 420, 0, 0.13, { vol: 0.13, to: 210 })],
  printer: ["move", (n) => { for (let i = 0; i < 14; i++) { hiss(n, 1600 + (i % 3) * 500, i * 0.09, 0.05, { vol: 0.07, q: 4 }); } tone(n, 1500, 1.32, 0.25, { vol: 0.07 }); }],
  slide: ["tick", (n, v) => tone(n, 200 + v * 400, 0, 0.09, { type: "triangle", vol: 0.07 })],
  tick: ["tick", (n) => tone(n, 760, 0, 0.05, { vol: 0.07 })],
  pop: ["tick", (n) => tone(n, 330, 0, 0.09, { vol: 0.12, to: 760 })],
  good: ["tune", (n) => [392, 523, 784].forEach((f, i) => tone(n, f, i * 0.07, 0.35, { type: "triangle", vol: 0.07 }))],
  win: ["tune", (n) => [523, 659, 784, 1046].forEach((f, i) => tone(n, f, i * 0.09, 0.45, { type: "triangle", vol: 0.08 }))],
};

/* đổi trạm: tiếng đang kêu của trạm cũ (máy in, ống, băng chuyền) tắt theo */
export function hush() {
  if (ac) for (const g of Object.values(lanes)) g.gain.setTargetAtTime(0, ac.currentTime, 0.03);
}
export function play(name, v = 0) {
  if (!ready()) return;
  const [lane, make] = SOUNDS[name], now = ac.currentTime;
  if (lane === "tick" && now - (lastAt[name] || -1) < 0.045) return;
  lastAt[name] = now;
  if (lanes[lane]) lanes[lane].gain.setTargetAtTime(0, now, 0.012);
  const n = (lanes[lane] = ac.createGain());
  n.connect(out);
  make(n, v);
  log.push(name);
  if (log.length > 60) log.shift();
}

/* âm nền: máy chạy rì rì và thỉnh thoảng một tiếng cạch xa, rất nhỏ */
function ambient() {
  amb = ac.createGain();
  amb.gain.value = 0;
  amb.connect(out);
  const s = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise();
  s.loop = true;
  lp.type = "lowpass";
  lp.frequency.value = 240;
  g.gain.value = 0.05;
  s.connect(lp).connect(g).connect(amb);
  s.start();
  const hum = ac.createOscillator(), hg = ac.createGain();
  hum.frequency.value = 58;
  hg.gain.value = 0.012;
  hum.connect(hg).connect(amb);
  hum.start();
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
    ambient();
    setInterval(() => {
      if (!ready()) return;
      clank++;
      hiss(amb, clank % 2 ? 620 : 480, 0, 0.09, { vol: 0.018, q: 9 });
      hiss(amb, 340, 0.22, 0.07, { vol: 0.012, q: 7 });
    }, 2600);
  }
  sync();
}
addEventListener("pointerdown", unlock, { capture: true });
addEventListener("pointerup", unlock, { capture: true });
addEventListener("keydown", unlock, { capture: true });
addEventListener("click", (e) => e.target.closest?.("#snd") && setTimeout(() => (isMuted() ? sync() : unlock()), 0));
document.addEventListener("visibilitychange", sync);
export const audioState = () => ({ state: ac?.state || "none", muted: isMuted(), log });
