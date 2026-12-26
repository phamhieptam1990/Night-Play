// Gom sự kiện của MỌI hiện tượng đã đăng ký (def.events(now, n)) cho thẻ màn đầu, lịch, chấm báo và link #su-kien.
import { fx } from './vt-fx.js';
import { sortEvents, isToday } from './vt-events-time.js';

export function allEvents(now = new Date(), n = 3) {
  const out = [];
  for (const def of fx.list()) {
    if (!def.events) continue;
    try {
      def.events(now, n).forEach((ev) => out.push({ ...ev, fx: def.id }));
    } catch (e) {
      console.warn('events', def.id, e);
    }
  }
  return sortEvents(out, now);
}
// sự kiện đáng báo (bỏ loại rất yếu)
export const notable = (now = new Date(), n = 2) => allEvents(now, n).filter((x) => !x.ev.minor);
export const hasToday = (now = new Date()) => notable(now).some((x) => isToday(x.st));
// sự kiện đang hoặc sắp diễn ra gần nhất
export const nearest = (now = new Date()) => notable(now)[0] || null;
