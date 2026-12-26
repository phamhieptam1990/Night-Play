/* Tiếng nhỏ WebAudio (chỉ sau cử chỉ, có nút tắt) và rung nhẹ. */
let ac, muted = false;
try { muted = localStorage.getItem("th-luot-mute") === "1"; } catch (e) {}

export function unlock() {
  if (muted) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
  } catch (e) {}
}
function tone(f, t, d, type = "sine", vol = 0.09, to) {
  if (!ac || muted) return;
  const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t;
  o.type = type;
  o.frequency.setValueAtTime(f, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + d);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, at + d);
  o.connect(g).connect(ac.destination);
  o.start(at);
  o.stop(at + d + 0.02);
}
export const sfx = {
  clack(on) { tone(on ? 210 : 150, 0, 0.07, "square", 0.07, 70); tone(on ? 1500 : 900, 0, 0.03, "triangle", 0.05); buzz(12); },
  power() { [392, 523, 784].forEach((f, i) => tone(f, i * 0.07, 0.4, "triangle", 0.06)); buzz([8, 40, 18]); },
  off() { tone(300, 0, 0.2, "sine", 0.05, 90); },
  fizz() { for (let i = 0; i < 4; i++) tone(900 + i * 230, 0.12 + i * 0.05, 0.04, "sawtooth", 0.018); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.45, "triangle", 0.07)); buzz([15, 50, 15, 50, 30]); },
  meow() { tone(620, 0, 0.16, "triangle", 0.07, 900); tone(900, 0.16, 0.22, "triangle", 0.06, 500); },
  tick() { tone(760, 0, 0.05, "sine", 0.05); },
  swoosh() { tone(240, 0, 0.28, "sine", 0.035, 520); },
};
export function buzz(p) { try { if (!muted && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); } catch (e) {} }
export function isMuted() { return muted; }
export function setMuted(m) {
  muted = m;
  try { localStorage.setItem("th-luot-mute", m ? "1" : "0"); } catch (e) {}
  if (!m) unlock();
}
