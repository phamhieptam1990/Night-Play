// Đêm định mệnh: khu có nước trong cảnh (data/flood.json) thì người rời đi TRƯỚC khi nước hiện, không bao giờ vẽ người trong nước.
// Chạy đồng hồ: mỗi người có giờ rời riêng và chỉ biến mất khi ở ngoài khung nhìn; còn ai trong khung sát giờ ngập thì tan dần. Tua đồng hồ: đổi ngay.
import { clock, loadFlood } from './tt-night-clock.js';
import { levelAt } from './tt-night-flood.js';

const EARLY = 30, LATE = 10, LAST = 8;                 // phút trước giờ ngập: bắt đầu rời, người cuối được rời, hạn chót
let F = null; const onset = new Map();
export function floodOnset(id) {                       // phút đầu tiên khu có nước thấy được (Infinity: cảnh không vẽ nước ở khu này)
  if (!F) return Infinity;
  if (!onset.has(id)) {
    const z = F.zones.find((q) => q.id === id); let at = Infinity;
    for (let T = 1300; z && T <= 1950; T += 0.5) if (levelAt(F, z.comp, T) - z.floor > 0.02) { at = T; break; }
    onset.set(id, at);
  }
  return onset.get(id);
}
export function createFloodExit(id) {
  loadFlood().then((d) => (F = d));
  let last = null;
  // đặt p.fade: 0 còn đó, 0..1 đang tan, 1 đã đi
  return function step(people, seen, dt) {
    const at = clock.on ? floodOnset(id) : Infinity, T = clock.T;
    const jump = last === null || Math.abs(T - last) > 1.5; last = at === Infinity ? null : T;
    people.forEach((p, i) => {
      const due = at - EARLY + (EARLY - LATE) * ((i * 0.618) % 1);
      if (!clock.on || T < due) { p.fade = 0; return; }
      if (jump || p.fade >= 1) { p.fade = 1; return; }
      if (p.fade > 0 || T >= at - LAST) p.fade = Math.min(1, (p.fade || 0) + dt / 1.5);
      else if (!seen(p)) p.fade = 1;
    });
  };
}
