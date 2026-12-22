// Điều phối âm thanh Khám Phá Titanic: mở AudioContext sau lần chạm đầu, đổi nền theo khu / phim / Đêm / lặn, bước chân, tắt khi tab ẩn, áp cài đặt.
// Sự kiện nghe trên window: tt:zone {id|null}, tt:step {run}, tt:voyage-scene {id|null}, tt:dive-depth {depth|null}, tt:sfx {name}, tt:soft (T5, nhẹ nhàng). Im lặng nếu bị chặn.
import { S, onChange } from './tt-state.js';
import * as bus from './tt-audio-bus.js';
import { createAmbient, PROFILES, profileOf, surfaceOf } from './tt-audio-zones.js';
import { step, oneShot } from './tt-audio-sfx.js';

let amb = null, zone = null, voyage = false, depth = null, night = false, soft = false;
function profile() {
  if (voyage) return PROFILES.voyage;                                  // phim đã có biển + còi riêng (tt-voyage-audio.js)
  if (depth != null && depth > 40) { const k = Math.min(1, depth / 1500); return { d: k, w: 0, s: 0, r: 0 }; }
  if (night && !zone) return soft ? { w: 0.2, s: 0.15 } : { w: 0.65, s: 0.95 };   // Đêm định mệnh: biển phẳng, gió nhẹ; mốc 02:20 chỉ còn gió xa
  return zone ? profileOf(zone) : PROFILES.exterior;
}
function refresh() {
  if (!amb) return; const t = S.audio === false || document.hidden ? 0 : S.battery ? 0.7 : 1; amb.set(profile(), t);
}
function unlock() {
  if (!bus.hasCtx() && !bus.ensure()) return;
  bus.resume();
  if (!amb) { try { amb = createAmbient(); } catch (e) { console.warn('audio', e); return; } window.dispatchEvent(new CustomEvent('tt:audio-ready')); }
  bus.apply(); refresh();
}
['pointerdown', 'keydown', 'touchend'].forEach((n) => addEventListener(n, unlock, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (document.hidden) bus.suspend(); else { bus.resume(); refresh(); } });
addEventListener('tt:zone', (e) => { zone = e.detail?.id || null; refresh(); });
addEventListener('tt:voyage-scene', (e) => { voyage = !!e.detail?.id; refresh(); });
addEventListener('tt:dive-depth', (e) => { depth = e.detail?.depth ?? null; refresh(); });
addEventListener('tt:step', (e) => { if (S.audio !== false) step(surfaceOf(zone), !!e.detail?.run); });
addEventListener('tt:sfx', (e) => { if (S.audio !== false) oneShot(e.detail?.name, { gentle: !!S.gentle }); });
addEventListener('tt:soft', (e) => { soft = !!e.detail?.soft; refresh(); });
onChange((p) => { if ('audio' in p || 'vMusic' in p || 'vSfx' in p || 'vNarr' in p || 'battery' in p) { bus.apply(); refresh(); } });
export const setNight = (v, s = false) => { night = !!v; soft = !!s; refresh(); };
export const audioReady = () => !!amb && bus.getBus()?.ctx.state === 'running';
export const status = () => ({ ready: !!amb, state: bus.getBus()?.ctx.state || 'none', zone, voyage, depth, night, levels: amb ? Object.fromEntries(['w', 's', 'm', 'e', 'c', 'k', 'h', 'r', 'd'].map((n) => [n, amb.level(n)])) : null });
window.TTAudio = { status, oneShot: (n, o) => oneShot(n, { gentle: !!S.gentle, ...o }), bus, setNight };   // kiểm thử / T5 / T6 nối
