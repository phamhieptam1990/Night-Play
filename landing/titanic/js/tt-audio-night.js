// Nối âm thanh vào đồng hồ Đêm định mệnh (chỉ ĐỌC tt-night-clock.js, không sửa): hiệu ứng theo mốc + nền biển đêm. Cũng nghe sự kiện tt:night-mark {id, soft} nếu T5 phát.
// Chế độ nhẹ nhàng (S.gentle) bỏ morse/pháo hiệu; mốc soft (02:20) chỉ còn gió xa, không có hiệu ứng.
import { setNight } from './tt-audio.js';

const SFX = { 't-14-2339': 'bell3', 't-14-2340': 'impact', 't-15-0015': 'morse', 't-15-0045': 'rocket', 't-15-0130': 'creak', 't-15-0205': 'creak', 't-15-0217': 'lightsout' };
let last = { id: '', at: 0 }, clockRef = null;
function mark(id, soft, force) {
  const now = performance.now(); if (id === last.id && now - last.at < 400) return; last = { id, at: now };
  setNight(force || (clockRef ? clockRef.clock.on : true), soft);
  if (soft || (clockRef && clockRef.clock.playing && clockRef.clock.speed >= 60)) return;   // tua 60x không phát hiệu ứng chồng nhau
  const n = SFX[id]; if (n) window.dispatchEvent(new CustomEvent('tt:sfx', { detail: { name: n } }));
}
addEventListener('tt:night-mark', (e) => mark(e.detail?.id, !!e.detail?.soft, true));
import('./tt-night-clock.js').then((m) => {
  clockRef = m;
  m.onMarker((i, ev) => mark(ev?.id, !!ev?.soft));
  m.onState(() => setNight(m.clock.on, !!m.current()?.soft));
  m.onSoft((flag, d) => setNight(m.clock.on, !!d?.soft));
}).catch(() => { /* chưa có chế độ Đêm: bỏ qua */ });
