/* Tiếng "tách" nhựa tổng hợp bằng WebAudio (không dùng tệp âm). Bật/tắt: RB.set 'sound' (false = tắt), tab Cài đặt. */
import { get } from './rb-set.js';
let ctx = null, lastAt = 0, noiseBuf = null;
const on = () => get('sound', true) !== false;

function getCtx() {
  if (ctx) return ctx;
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
  ctx = new A();
  noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  return ctx;
}
export function unlock() { const c = getCtx(); if (c && c.state === 'suspended') c.resume(); }

export function click(strength = 1) {
  if (!on()) return;
  const c = getCtx(); if (!c) return;
  if (c.state === 'suspended') c.resume();
  const t = c.currentTime; if (t - lastAt < 0.045) return; lastAt = t;
  const g = Math.min(1, strength) * 0.5;
  const src = c.createBufferSource(); src.buffer = noiseBuf; src.playbackRate.value = 0.9 + Math.random() * 0.25;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2300 + Math.random() * 500; bp.Q.value = 3.5;
  const ng = c.createGain(); ng.gain.setValueAtTime(g, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  src.connect(bp); bp.connect(ng); ng.connect(c.destination); src.start(t);
  const o = c.createOscillator(), og = c.createGain();   // thân "cộc" trầm ngắn
  o.type = 'sine'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.04);
  og.gain.setValueAtTime(g * 0.7, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  o.connect(og); og.connect(c.destination); o.start(t); o.stop(t + 0.06);
}
