// Đồng hồ Đêm định mệnh (giờ tàu): 21:40 14/4 → 08:30 15/4, tua 1× / 8× / 60×, dừng, nhảy mốc (data/timeline.json). Không phụ thuộc three.js.
// T = phút kể từ 00:00 ngày 14/4/1912. Móc: onTick (giờ đổi), onMarker (đổi mốc), onState (bật/tắt, phát/dừng, tốc độ), onSoft (chế độ nhẹ nhàng / mốc nhạy cảm, cho âm thanh pha T7).
import { S } from './tt-state.js';

export const T_START = 1300, T_END = 1950, SPEEDS = [1, 8, 60];
const JUMP_DT = { 1419: 0.4 };                                                       // nhảy tới 23:39 thì dừng ở ~23:39:24 (tảng băng đã lọt vào tầm mắt)
const subs = { tick: new Set(), marker: new Set(), state: new Set(), soft: new Set() };
export const clock = { T: T_START, playing: false, speed: 8, on: false, idx: 0, events: [] };
let loading = null;
export const loadEvents = () => (loading ||= fetch('data/timeline.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => { clock.events = d.events
  || []; clock.idx = indexAt(clock.T); return clock.events; }).catch(() => []));
let fcache = null;
export const loadFlood = () => (fcache ||= fetch('data/flood.json',
  { cache: 'no-cache' }).then((r) => r.json()).catch(() => null));   // đường cong nghiêng/chìm + mực nước (tạo bởi scripts/titanic/gen-flood.js)
export const indexAt = (T) => { let k = 0; clock.events.forEach((e, i) => { if (T >= e.t) k = i; }); return k; };
const emit = (k, ...a) => subs[k].forEach((f) => { try { f(...a); } catch (e) { console.warn('night', k, e); } });
export const onTick = (f) => (subs.tick.add(f), () => subs.tick.delete(f));
export const onMarker = (f) => (subs.marker.add(f), () => subs.marker.delete(f));
export const onState = (f) => (subs.state.add(f), () => subs.state.delete(f));
export const onSoft = (f) => (subs.soft.add(f), () => subs.soft.delete(f));         // f(flag, {gentle, soft, marker}): flag = gentle (bỏ âm thanh cầu cứu); soft = mốc 02:20 chỉ âm thanh xa
export const current = () => clock.events[clock.idx] || null;
export function emitSoft() { const m = current(); emit('soft', !!S.gentle, { gentle: !!S.gentle, soft: !!m?.soft, marker: m }); }
function setMarker(i, force) { if (i === clock.idx && !force) return; clock.idx = i; emit('marker', i, clock.events[i]); emitSoft(); }
// tốc độ thật: tua 60× tự giảm còn 8× ở đoạn gay cấn 02:10 → 02:21 để xem kịp cảnh
const eff = () => (clock.T >= 1570 && clock.T < 1581 ? Math.min(clock.speed, 8) : clock.speed);
export function step(dt) {
  if (!clock.on || !clock.playing) return;
  clock.T = Math.min(T_END, clock.T + (dt * eff()) / 60);
  const i = indexAt(clock.T); if (i !== clock.idx) setMarker(i);
  if (clock.T >= T_END) { clock.playing = false; emit('state'); }
  emit('tick', clock.T);
}
export function seek(T) { clock.T = Math.max(T_START, Math.min(T_END, T)); setMarker(indexAt(clock.T)); emit('tick', clock.T); }
export function jump(i) {
  const e = clock.events[Math.max(0, Math.min(clock.events.length - 1, i))]; if (!e) return;
  clock.T = e.t + (JUMP_DT[e.t] || 0); setMarker(clock.events.indexOf(e), true); emit('tick', clock.T);
}
export const play = () => { if (clock.T >= T_END) clock.T = T_START; clock.playing = true; emit('state'); };
export const pause = () => { clock.playing = false; emit('state'); };
export const toggle = () => (clock.playing ? pause() : play());
export function setSpeed(v) { clock.speed = v; emit('state'); }
export function setOn(v) { if (clock.on === v) return; clock.on = v; if (!v) clock.playing = false; emit('state'); if (v) { emit('tick', clock.T); emit('marker', clock.idx, current()); } }
// vị trí trên thanh mốc: 0..(n-1), nội suy tuyến tính theo giờ giữa hai mốc; và ngược lại
export function barPos(T) {
  const ev = clock.events; if (!ev.length) return 0; if (T <= ev[0].t) return 0; const n = ev.length; if (T >= ev[n - 1].t) return n - 1;
  const i = indexAt(T); return i + (T - ev[i].t) / (ev[i + 1].t - ev[i].t);
}
export function barTime(p) { const ev = clock.events, i = Math.min(ev.length - 2, Math.max(0, Math.floor(p))); return ev[i].t + (p - i) * (ev[i + 1].t - ev[i].t); }
export const hhmm = (T, sec) => { const m = ((Math.floor(T) % 1440) + 1440) % 1440, s = Math.floor((T % 1) * 60), p = (n) => String(n).padStart(2, '0');
  return `${p(Math.floor(m / 60))}:${p(m % 60)}${sec ? ':' + p(s) : ''}`; };
export const dayOf = (T) => (T >= 1440 ? 15 : 14);
