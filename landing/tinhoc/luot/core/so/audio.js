/* Âm thanh phần học: tổng hợp bằng WebAudio (không tệp thu). Chỉ chạy sau lần chạm đầu, theo nút loa chung,
   dừng khi ẩn trang hoặc đóng sổ. Mọi tiếng đi qua một bộ nén để không có đỉnh vọt. */
import { isMuted } from "../sound.js";

let ac = null, master, bus, bed, meter, noise, on = false, chirp = 0, hum = null, ambient = "night";
const last = new Map();
/* nhật ký cho robot kiểm: tên tiếng + thời điểm */
export const log = [];

function build() {
  ac = new (window.AudioContext || window.webkitAudioContext)();
  master = ac.createGain();
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 10; comp.attack.value = 0.003; comp.release.value = 0.2;
  meter = ac.createAnalyser();
  meter.fftSize = 2048;
  bus = ac.createGain();
  bus.connect(comp);
  comp.connect(master);
  master.connect(meter);
  meter.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noise.getChannelData(0);
  let v = 0;
  /* tiếng ồn "nâu" nhẹ, đỡ chói hơn ồn trắng */
  for (let i = 0; i < d.length; i++) { v = (v + 0.04 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3; }
}
const ready = () => ac && on && !isMuted() && ac.state === "running";

function env(g, at, vol, dur, attack = 0.012) {
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
}
function tone(f, delay, dur, type, vol, to, out = bus) {
  const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(f, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + dur);
  env(g, at, vol, dur);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + dur + 0.03);
  return o;
}
function hiss(delay, dur, vol, type, f, to, q = 1) {
  const s = ac.createBufferSource(), flt = ac.createBiquadFilter(), g = ac.createGain(), at = ac.currentTime + delay;
  s.buffer = noise;
  s.loop = true;
  flt.type = type; flt.Q.value = q;
  flt.frequency.setValueAtTime(f, at);
  if (to) flt.frequency.exponentialRampToValueAtTime(to, at + dur);
  env(g, at, vol, dur, Math.min(0.08, dur / 3));
  s.connect(flt).connect(g).connect(bus);
  s.start(at, Math.random());
  s.stop(at + dur + 0.03);
}
/* âm nền nhỏ tự hạ xuống khi có tiếng chính */
function duck(sec = 0.7) {
  const t = ac.currentTime, g = bed.gain;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(0.25, t, 0.03);
  g.setTargetAtTime(1, t + sec, 0.4);
}
/* chạm dồn dập không chồng tiếng cùng loại */
function play(name, gap, fn, quietBed = 0.6) {
  if (!ready()) return;
  const t = performance.now();
  if (t - (last.get(name) || -1e9) < gap) return;
  last.set(name, t);
  log.push({ name, t: Math.round(t) });
  if (log.length > 300) log.shift();
  if (quietBed) duck(quietBed);
  fn();
}

function startBed() {
  if (bed || !ready()) return;
  bed = ac.createGain();
  bed.connect(bus);
  const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = noise; src.loop = true;
  lp.type = "lowpass"; lp.frequency.value = 320;
  g.gain.value = 0.008;
  src.connect(lp).connect(g).connect(bed);
  src.start();
  bed.src = src;
  /* dế đêm: vài tiếng rất nhỏ, thưa */
  chirp = setInterval(() => {
    if (!ready() || Math.random() < 0.45) return;
    /* xưởng máy: lâu lâu một tiếng gõ kim loại thay dế */
    if (ambient === "shop") {
      const f = 620 + Math.random() * 500;
      tone(f, 0, 0.09, "triangle", 0.007, 0, bed);
      tone(f * 1.5, 0.16, 0.07, "sine", 0.004, 0, bed);
      return;
    }
    /* vườn ban ngày: tiếng chim líu lo thay dế */
    if (ambient === "day") {
      const f = 2300 + Math.random() * 900;
      for (let i = 0; i < 3; i++) tone(f + i * 180, i * 0.09, 0.07, "sine", 0.006, f * 1.25 + i * 180, bed);
      return;
    }
    for (let i = 0; i < 3; i++) tone(4100 + Math.random() * 60, i * 0.07, 0.04, "sine", 0.0035, 0, bed);
  }, 1700);
}
function stopAll() {
  clearInterval(chirp);
  hum?.stop();
  hum = null;
  if (bed) { bed.src.stop(); bed.disconnect(); bed = null; }
}

export const audio = {
  /* gọi trong một cử chỉ (iPhone) */
  unlock() {
    if (!on || isMuted()) return;
    try {
      if (!ac) build();
      if (ac.state !== "running") ac.resume().then(startBed);
      else startBed();
    } catch (e) {}
  },
  open(kind = "night") { on = true; ambient = kind; this.sync(); },
  /* tiếng riêng của từng bài: make({ tone, hiss }) */
  fx(name, gap, make, quietBed) { play(name, gap, () => make({ tone, hiss }), quietBed); },
  close() { on = false; stopAll(); ac?.suspend(); },
  /* theo nút loa và việc ẩn trang */
  sync() {
    if (!ac) return;
    if (!on || isMuted() || document.hidden) {
      stopAll();
      master.gain.setValueAtTime(0, ac.currentTime);
      ac.suspend();
    } else {
      master.gain.setValueAtTime(1, ac.currentTime);
      ac.resume().then(startBed);
    }
  },
  swoosh() { play("swoosh", 160, () => hiss(0, 0.42, 0.11, "bandpass", 300, 1800, 0.8), 0.4); },
  /* cầu dao: "cạch" */
  clack(closed) {
    play("clack", 70, () => {
      tone(closed ? 190 : 140, 0, 0.09, "square", 0.09, 60);
      hiss(0, 0.04, 0.2, "highpass", closed ? 2600 : 1800);
      tone(closed ? 1900 : 1200, 0.012, 0.03, "triangle", 0.05);
    });
  },
  /* dòng điện chạy rì rì */
  current(dur = 0.6) {
    play("current", 120, () => {
      hum?.stop();
      const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), dep = ac.createGain();
      const t = ac.currentTime;
      o.type = "sawtooth";
      o.frequency.setValueAtTime(70, t);
      o.frequency.exponentialRampToValueAtTime(130, t + dur);
      lp.type = "lowpass"; lp.frequency.value = 520;
      lfo.frequency.value = 27; dep.gain.value = 12;
      lfo.connect(dep).connect(o.frequency);
      env(g, t, 0.055, dur + 0.5, 0.06);
      o.connect(lp).connect(g).connect(bus);
      o.start(); lfo.start();
      o.stop(t + dur + 0.55); lfo.stop(t + dur + 0.55);
      hum = { stop: () => { try { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.02); } catch (e) {} } };
    });
  },
  /* đèn sáng: "tinh" */
  ding() {
    play("ding", 140, () => {
      tone(1318, 0, 0.7, "sine", 0.1);
      tone(1976, 0.005, 0.5, "sine", 0.05);
      tone(2637, 0.01, 0.25, "sine", 0.02);
    }, 1);
  },
  /* hở mạch: tắt lịm, êm, không phải tiếng báo sai */
  fade() {
    play("fade", 140, () => {
      hum?.stop();
      tone(260, 0, 0.45, "sine", 0.09, 70);
      tone(392, 0, 0.3, "triangle", 0.025, 110);
    });
  },
  /* giá trị 1 cao, 0 thấp */
  bit(v) { play("bit" + (v ? 1 : 0), 60, () => tone(v ? 880 : 440, 0, 0.14, "triangle", 0.09), 0.3); },
  meow() {
    play("meow", 900, () => {
      const t = ac.currentTime, o = ac.createOscillator(), bp = ac.createBiquadFilter(), g = ac.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(520, t);
      o.frequency.linearRampToValueAtTime(780, t + 0.14);
      o.frequency.exponentialRampToValueAtTime(430, t + 0.45);
      bp.type = "bandpass"; bp.Q.value = 4;
      bp.frequency.setValueAtTime(900, t);
      bp.frequency.linearRampToValueAtTime(1700, t + 0.18);
      bp.frequency.linearRampToValueAtTime(850, t + 0.45);
      env(g, t, 0.16, 0.48, 0.05);
      o.connect(bp).connect(g).connect(bus);
      o.start(t);
      o.stop(t + 0.5);
    });
  },
  /* từng nốt ngũ cung: ô cửa sáng lần lượt */
  note(i) {
    const SCALE = [523, 587, 659, 784, 880, 1046, 1175, 1318, 1568, 1760, 2093, 2349];
    play("note" + (i % 12), 50, () => tone(SCALE[i % 12], 0, 0.35, "triangle", 0.06), 0.3);
  },
  /* hai làn đua: trái trầm, phải cao */
  zip(side) { play("zip" + side, 90, () => tone(side ? 520 : 330, 0, 0.22, "sawtooth", 0.035, side ? 1040 : 660), 0.4); },
  /* nắng lên: hợp âm sáng; trăng lên: hai nốt trầm êm */
  sun(day) {
    play(day ? "sun" : "moon", 200, () => (day ? [659, 831, 988] : [392, 294]).forEach((f, k) =>
      tone(f, k * 0.09, 0.6, day ? "triangle" : "sine", 0.055)), 0.9);
  },
  /* tô sáng một miền trên tường: tiếng cọ lướt */
  paint(k = 0) { play("paint", 90, () => { hiss(0, 0.3, 0.14, "bandpass", 900 + k * 260, 2400 + k * 260, 2); tone(523 + k * 131, 0.05, 0.2, "sine", 0.04); }); },
  /* qua một cổng: "bụp" rồi nốt theo giá trị */
  gate(k, v) { play("gate" + k, 60, () => { tone(150 + k * 60, 0, 0.08, "square", 0.05, 90); tone(v ? 784 + k * 196 : 330 + k * 55, 0.04, 0.18, "triangle", 0.07); }); },
  tick() { play("tick", 60, () => tone(720, 0, 0.05, "sine", 0.06), 0); },
  /* đỉnh biên độ hiện tại, cho robot kiểm */
  peak() {
    if (!ac) return 0;
    const a = new Float32Array(meter.fftSize);
    meter.getFloatTimeDomainData(a);
    return a.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  },
  get state() { return ac?.state || "none"; },
};

addEventListener("pointerdown", () => audio.unlock(), { capture: true });
addEventListener("keydown", () => audio.unlock(), { capture: true });
document.addEventListener("visibilitychange", () => audio.sync());
