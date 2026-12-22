// Âm thanh theo khu: bảng hồ sơ (gió, sóng, nhạc, máy, xúc than, bếp, hầm, nền phòng, vực sâu) + các lớp nền sinh bằng WebAudio, cross-fade khi đổi khu.
import { getBus, noise, noiseLayer, lfo } from './tt-audio-bus.js';
import { createMusic } from './tt-audio-music.js';
import { S } from './tt-state.js';

// w gió · s sóng · m nhạc · e máy · c xúc than · k bếp · h hầm hàng · r nền phòng · d vực sâu · f mặt sàn cho bước chân
const OUT = { w: 0.5, s: 0.8, f: 'wood' };
export const PROFILES = {
  exterior: OUT, voyage: {}, deep: { d: 1, f: 'steel' },
  'promenade-a': { w: 0.8, s: 0.7, f: 'wood' }, 'boat-deck-bridge': { w: 0.8, s: 0.6, f: 'wood' }, 'crows-nest': { w: 1, s: 0.3, f: 'steel' }, forecastle: { w: 0.9, s: 0.8, f: 'steel' },
  'boat-deck': { w: 0.9, s: 0.6, f: 'wood' }, funnels: { w: 0.8, s: 0.5, e: 0.12, f: 'wood' }, 'poop-deck': { w: 0.8, s: 0.8, f: 'wood' }, propellers: { w: 0.3, r: 0.2, f: 'steel' },
  'well-deck': { w: 0.7, s: 0.7, f: 'wood' }, 'promenade-b': { w: 0.6, s: 0.7, f: 'wood' }, gangway: { w: 0.5, s: 0.4, r: 0.1, f: 'steel' },
  'first-lounge': { m: 0.9, r: 0.25, f: 'carpet' }, squash: { r: 0.3, f: 'wood' }, 'dynamo-room': { e: 0.9, r: 0.15, f: 'steel' },
  verandah: { w: 0.2, s: 0.3, m: 0.4, r: 0.15, f: 'wood' },
  'grand-staircase': { m: 0.9, r: 0.2, f: 'wood' }, reception: { m: 1, r: 0.25, f: 'carpet' }, 'dining-saloon': { m: 0.8, r: 0.35, f: 'carpet' }, 'a-la-carte': { m: 0.6, r: 0.3, f: 'carpet' },
  'cafe-parisien': { m: 0.6, r: 0.3, f: 'wood' }, 'reading-writing-room': { m: 0.25, r: 0.2, f: 'carpet' }, 'smoking-room': { m: 0.3, r: 0.3, f: 'wood' },
  'cabin-first': { m: 0.1, s: 0.15, r: 0.2, f: 'carpet' }, 'cabin-b52': { m: 0.15, s: 0.12, r: 0.2, f: 'carpet' },
  gym: { r: 0.3, f: 'wood' }, 'swimming-bath': { s: 0.35, r: 0.35, f: 'steel' }, 'turkish-bath': { r: 0.35, f: 'steel' },
  'dining-2': { m: 0.15, r: 0.3, f: 'wood' }, 'library-2': { r: 0.2, f: 'carpet' }, 'smoking-2': { r: 0.25, f: 'wood' }, 'stair-2': { r: 0.25, f: 'wood' }, 'cabin-2': { s: 0.12, r: 0.2, f: 'wood' },
  'general-3': { r: 0.4, f: 'wood' }, 'dining-3': { k: 0.15, r: 0.35, f: 'wood' }, 'cabin-3': { s: 0.15, e: 0.12, r: 0.2, f: 'wood' }, 'gates-3': { e: 0.2, r: 0.2, f: 'steel' },
  marconi: { e: 0.12, r: 0.2, f: 'wood' }, captain: { s: 0.12, r: 0.2, f: 'carpet' },
  boiler: { e: 1, c: 1, f: 'steel' }, engine: { e: 1.1, r: 0.1, f: 'steel' }, galley: { k: 1, e: 0.1, r: 0.2, f: 'steel' },
  cargo: { h: 1, s: 0.5, f: 'steel' }, mail: { h: 0.7, s: 0.4, f: 'wood' }, watertight: { h: 1, s: 0.6, e: 0.15, f: 'steel' },
};
export const profileOf = (id) => PROFILES[id] || (id ? { r: 0.25, f: 'wood' } : PROFILES.exterior);
export const surfaceOf = (id) => profileOf(id).f || 'wood';

export function createAmbient() {
  const b = getBus(), c = b.ctx, out = b.ambient, L = {}, jobs = [];
  const mk = (k, nl, extra) => { const x = nl; x.g.gain.value = 0; L[k] = x.g; extra?.(x); };
  const mod = (nl, rate, depth) => { const m = c.createGain(); m.gain.value = 1 - depth / 2; nl.f.disconnect(); nl.f.connect(m); m.connect(nl.g); lfo(m.gain, rate, depth / 2); };
  const sinePair = (g, freqs, ph) => freqs.forEach((f, i) => { const o = c.createOscillator(); o.type = i ? 'sawtooth' : 'sine'; o.frequency.value = f; const og = c.createGain(); og.gain.value = ph[i]; const lp = c.createBiquadFilter(); lp.frequency.value = 150; o.connect(lp); lp.connect(og); og.connect(g); o.start(); });
  mk('w', noiseLayer(out, { type: 'bandpass', freq: 450, q: 0.6 }), (x) => { lfo(x.f.frequency, 0.07, 220); mod(x, 0.13, 0.7); });
  mk('s', noiseLayer(out, { type: 'lowpass', freq: 650, q: 0.5 }), (x) => mod(x, 0.11, 0.8));
  mk('r', noiseLayer(out, { type: 'lowpass', freq: 170, q: 0.5 }));
  mk('h', noiseLayer(out, { type: 'lowpass', freq: 240, q: 1.2 }), (x) => mod(x, 0.07, 0.6));
  mk('d', noiseLayer(out, { type: 'lowpass', freq: 85, q: 0.7 }), (x) => { sinePair(x.g, [37], [0.5]); mod(x, 0.05, 0.4); });
  mk('k', noiseLayer(out, { type: 'highpass', freq: 3600, q: 0.4 }), (x) => mod(x, 0.9, 0.6));
  const eng = noiseLayer(out, { type: 'lowpass', freq: 210, q: 0.7 }); mk('e', eng, (x) => { sinePair(x.g, [31, 46], [0.7, 0.18]); const pm = c.createGain(); pm.gain.value = 0.7; x.f.disconnect(); x.f.connect(pm); pm.connect(x.g); lfo(pm.gain, 1.7, 0.3); });
  mk('c', noiseLayer(out, { type: 'lowpass', freq: 340, q: 0.6 }), (x) => mod(x, 0.35, 0.5));   // tiếng lò than gầm
  const music = createMusic(out); L.m = { gain: { setTargetAtTime: (v, t, k) => music.setLevel(v) } };
  const burst = (t, dur, type, freq, q, vol, to) => { const s = c.createBufferSource(); s.buffer = noise();
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(f); f.connect(g); g.connect(to || out); s.start(t, Math.random() * 3, dur + 0.05); };
  const ping = (t, f, dur, vol, to) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); o.connect(g); g.connect(to || out); if (to === b.rev) g.connect(out); o.start(t); o.stop(t + dur + 0.05); };
  const cur = { v: {} }, due = { c: 0, k: 0, h: 0, d: 0 };
  const level = (k) => cur.v[k] || 0;
  function pulse() {   // việc theo dịp (không phải nền liên tục): xúc than, bát đĩa, kẽo kẹt, sonar
    if (!b.ctx || c.state !== 'running' || S.battery) return; const t = c.currentTime + 0.05;
    if (level('c') > 0.1 && t > due.c) { due.c = t + 2.6 + Math.random() * 1.6; burst(t, 0.45, 'bandpass', 1500, 0.9, 0.22 * level('c')); burst(t + 0.5, 0.18, 'bandpass', 700, 2, 0.3 * level('c')); ping(t + 0.8, 430, 0.5, 0.05 * level('c')); }
    if (level('k') > 0.1 && t > due.k) { due.k = t + 0.35 + Math.random() * 1.1; burst(t, 0.06, 'bandpass', 2500 + Math.random() * 2500, 3, 0.14 * level('k')); if (Math.random() < 0.6) ping(t + 0.01, 1900 + Math.random() * 1400, 0.12, 0.03 * level('k')); }
    if (level('h') > 0.1 && t > due.h) { due.h = t + 6 + Math.random() * 7; const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(170 + Math.random() * 60, t); o.frequency.exponentialRampToValueAtTime(110, t + 1.2); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 6; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05 * level('h'), t + 0.4); g.gain.linearRampToValueAtTime(0, t + 1.3); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + 1.4); }
    if (level('d') > 0.1 && t > due.d) { due.d = t + 9; ping(t, 1180, 1.6, 0.04 * level('d'), b.rev); }
  }
  setInterval(pulse, 350);
  return {
    set(p, k = 1) {   // hồ sơ khu → mức từng lớp (k: hệ số chung, Tiết kiệm pin hạ thấp)
      const t = c.currentTime, v = {}; ['w', 's', 'm', 'e', 'c', 'k', 'h', 'r', 'd'].forEach((n) => { v[n] = (p[n] || 0) * k; });
      if (S.battery) { v.m = 0; v.k *= 0.6; v.c *= 0.6; }
      cur.v = v; Object.entries(L).forEach(([n, g]) => { (g.gain || g).setTargetAtTime?.(n === 'm' ? v[n] * 1.8 : v[n] * (n === 'w' ? 0.85 : n === 's' ? 0.6 : n === 'e' ? 0.7 : n === 'd' ? 0.3 : 1), t, 1.1); });
    },
    level: (n) => cur.v[n] || 0, burst: (...a) => burst(...a), ping: (...a) => ping(...a), music,
  };
}
