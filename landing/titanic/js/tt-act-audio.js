// Âm thanh Web Audio cho tương tác (chỉ phát sau khi người dùng chạm): chuông điện báo, chuông tổ chim, tiếng Morse liên tục, xúc than, cửa đóng. Tắt khi cài đặt âm thanh tắt.
import { S } from './tt-state.js';
let ctx = null;
const ac = () => { if (!S.audio) return null; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { return null;
  } return ctx; };
export const audible = () => !!S.audio;
function tone(freq, dur, { type = 'sine', gain = 0.2, at = 0, decay = true, f2 = 0 } = {}) {
  const c = ac(); if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq; if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  if (decay) g.gain.exponentialRampToValueAtTime(0.0001, t + dur); else { g.gain.setValueAtTime(gain, t + dur - 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
export const bell = (n = 1, base = 880) => { for (let i = 0; i < n; i++) { tone(base, 1.1, { gain: 0.16, at: i * 0.22 }); tone(base * 2.76, 0.6, { gain: 0.06, at: i * 0.22 }); } };
    // chuông điện báo: leng keng
export const crowBell = () => { tone(520, 1.6, { gain: 0.22 }); tone(520 * 2.4, 0.9, { gain: 0.08 }); tone(520 * 3.9, 0.5, { gain: 0.04 }); };
export const thud = () => tone(90, 0.25, { type: 'triangle', gain: 0.3, f2: 50 });
export const clank = () => { tone(180, 0.12, { type: 'square', gain: 0.07, f2: 120 }); tone(1300, 0.05, { type: 'square', gain: 0.03 }); };
export const ding = () => tone(1320, 0.4, { gain: 0.12 });
export const bad = () => tone(180, 0.2, { type: 'sawtooth', gain: 0.07, f2: 120 });
let key = null;                                                                                    // tiếng Morse liên tục (700 Hz) bật/tắt theo phím
export function keyOn() { const c = ac(); if (!c || key) return; const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 700; g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.18, c.currentTime + 0.006); o.connect(g).connect(c.destination); o.start(); key = { o, g, c }; }
export function keyOff() { if (!key) return; const { o, g, c } = key; key = null; g.gain.cancelScheduledValues(c.currentTime); g.gain.setValueAtTime(g.gain.value, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.012); o.stop(c.currentTime + 0.03); }
export const beep = (ms) => tone(700, ms / 1000, { gain: 0.18, decay: false });
