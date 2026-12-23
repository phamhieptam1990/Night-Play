// Bộ phát nền âm thanh theo thiên thể: dùng CHUNG ctx + master của vt-cine-audio (không tạo AudioContext thứ hai).
// play(id): crossfade ~1,2 s; stop(): tắt mượt rồi giải phóng nút. Duck theo lời kể + tắt khi Âm thanh tắt đều do master của vt-cine-audio lo.
import { profile, sources } from './vt-sound-bodies.js';
import { build } from './vt-sound-build.js';

const FADE = 0.35; // hằng số thời gian (~1,2 s đến 95%)
export function createBodySound(audio) {
  let want = null, cur = null, lvl = 1, timer = 0;
  const ramp = (c, v) => { const e = audio.ext(); if (e) c.h.out.gain.setTargetAtTime(v, e.ctx.currentTime, FADE); };
  function kill(c) { ramp(c, 0); setTimeout(() => { c.h.stop(); }, 1800); } // giải phóng sau khi đã tắt dần
  function tick() { const e = audio.ext(); if (cur && e) { const t = e.ctx.currentTime; cur.h.sched(Math.max(cur.horizon, t), t + 1.5); cur.horizon = t + 1.5; } }
  function sync() {
    const e = audio.ext(); if (!e || !audio.running) return;
    const id = audio.on ? want : null;
    if (cur && cur.id === id) return;
    if (cur) { kill(cur); cur = null; clearInterval(timer); }
    if (!id) return; const p = profile(id); if (!p) return;
    const h = build(e.ctx, e.master, p, e.noise); h.out.gain.value = 0; cur = { id, h, horizon: e.ctx.currentTime };
    ramp(cur, lvl); tick(); timer = setInterval(tick, 500);
  }
  audio.hook(sync);
  return {
    play(id) { want = id; audio.bodyOwn(!!profile(id)); sync(); }, stop() { want = null; audio.bodyOwn(false); sync(); },
    level(v) { lvl = v; if (cur) ramp(cur, v); }, // hạ cánh vào khí quyển: nền thiên thể nhỏ lại
    profile(id) { const p = profile(id); return p ? { id, ...p, sources: sources(p) } : null; },
    get current() { return cur && cur.id; },
  };
}
