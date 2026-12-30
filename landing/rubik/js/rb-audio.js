/* rb-audio.js - máy phát âm hiệu ứng (WebAudio): âm lượng tổng -> bộ nén -> loa; giới hạn số tiếng chồng nhau; tiếng dựng sẵn (rb-sfx-bank.js).
 * Mở khoá ở lần chạm/bấm phím bất kỳ, kể cả sau khi quay lại từ nền (iOS để context ở 'suspended' hoặc 'interrupted'). Bật/tắt: RB.set 'sound' (false = tắt), 'vol' 0..1.
 * iPhone: để mặc định (không đổi navigator.audioSession) nên gạt im lặng thì KHÔNG có tiếng, giống tiếng gõ phím của máy.
 * API: createEngine(ctx) -> { play(name, {vol, delay, rate}), setVolume(v), voices() } (dùng cả cho OfflineAudioContext) · play(name, opts) · unlock() · click(strength) · state(). */
import { get } from './rb-set.js';
import { makeBank } from './rb-sfx-bank.js';

export const MAX_VOICES = 5;
const GAP = { turn: 0.05, snap: 0.035, rotate: 0.12, undo: 0.09, scramble: 0.6, place: 0.18, layer: 0.5, solved: 1.2 };

export function createEngine(c) {
  const master = c.createGain(), comp = c.createDynamicsCompressor();
  comp.threshold.value = -6; comp.knee.value = 4; comp.ratio.value = 12; comp.attack.value = 0.002; comp.release.value = 0.12;
  master.connect(comp); comp.connect(c.destination);
  const data = makeBank(c.sampleRate), bank = {}, live = [], last = {}, turn = {};
  Object.keys(data).forEach((k) => { bank[k] = data[k].map((d) => { const b = c.createBuffer(1, d.length, c.sampleRate); b.getChannelData(0).set(d); return b; }); });
  const prune = (t) => { for (let i = live.length - 1; i >= 0; i--) if (live[i].end <= t) live.splice(i, 1); };
  return {
    setVolume(v) { master.gain.value = Math.max(0, Math.min(1, v)); },
    voices: () => { prune(c.currentTime); return live.length; },
    play(name, o = {}) {
      const list = bank[name]; if (!list) return false;
      const t = c.currentTime + (o.delay || 0);
      if (last[name] !== undefined && Math.abs(t - last[name]) < GAP[name]) return false;
      last[name] = t; prune(t);
      while (live.length >= MAX_VOICES) { const v = live.shift(); v.g.gain.setTargetAtTime(0, t, 0.006); try { v.src.stop(t + 0.03); } catch (e) { /* đã dừng */ } }
      turn[name] = ((turn[name] || 0) + 1) % list.length;   // đổi biến thể + cao độ: mỗi lần nghe khác một chút
      const src = c.createBufferSource(), g = c.createGain(); src.buffer = list[turn[name]];
      src.playbackRate.value = o.rate || (GAP[name] < 0.1 ? 0.93 + Math.random() * 0.14 : 1);
      g.gain.value = o.vol === undefined ? 1 : o.vol; src.connect(g); g.connect(master); src.start(t);
      live.push({ src, g, end: t + src.buffer.duration / src.playbackRate.value });
      return true;
    }
  };
}

let ctx = null, engine = null, resumedAt = -1e9;
const on = () => get('sound', true) !== false;
export const audioCtx = () => ctx;   // giọng Rubi (rb-voice.js) dùng chung context đã mở khoá
export function unlock() {
  if (!on() && get('voice', true) === false) return;
  if (!ctx) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { ctx = new A(); engine = createEngine(ctx); } catch (e) { console.warn('Không mở được âm thanh', e); ctx = null; return; }
  }
  if (ctx.state !== 'running') {
    resumedAt = performance.now(); const p = ctx.resume(); if (p && p.catch) p.catch(() => {});
    const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0);   // iOS cần phát một mẫu trong cử chỉ
  }
}
['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach((t) => addEventListener(t, unlock, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && ctx && ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } });

export function play(name, o) {
  if (!on() || !ctx || !engine) return false;
  if (ctx.state !== 'running' && performance.now() - resumedAt > 400) return false;   // đang khoá: bỏ, không dồn tiếng lại phát một lượt
  engine.setVolume(+get('vol', 0.8)); return engine.play(name, o);
}
export const click = (strength = 1) => play('snap', { vol: Math.min(1, strength) });
export const state = () => (ctx ? ctx.state : 'none');
export const voices = () => (engine ? engine.voices() : 0);
