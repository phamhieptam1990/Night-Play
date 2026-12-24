// Khoảng thời gian xem được của sự kiện thiên văn và nhãn "Tối nay / Đang diễn ra / Còn N ngày". Tính theo giờ máy người xem. Không phụ thuộc DOM.
import { tx } from './vt-fx-i18n.js';

export const DAY = 86400000;
const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
export const dayDiff = (a, b) => Math.round((midnight(a) - midnight(b)) / DAY);
// ngày dương lịch (giờ máy) + giờ; cộng ngày bằng Date để đúng cả khi đổi giờ mùa hè
export const atHour = (d, addDays, hour) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + addDays, hour);

// ev: { start, end, day (ngày chính), dark (xem cả đêm: trăng, sao băng), night (cực đại rơi vào ban đêm) }
export function stateOf(ev, now = new Date()) {
  if (now > ev.end) return { kind: 'past', days: dayDiff(ev.day, now) };
  const live = now >= ev.start,
    days = dayDiff(ev.day, now),
    isNow = live || (ev.dark ? days <= 0 : dayDiff(ev.start, now) <= 0);
  if (!isNow) return { kind: 'next', days, live };
  if (ev.dark) return { kind: days < 0 ? 'live' : 'tonight', days, live };
  return { kind: live ? 'live' : ev.night ? 'tonight' : 'today', days, live };
}
export const isToday = (st) => st.kind === 'tonight' || st.kind === 'today' || st.kind === 'live';
export function stateLabel(st) {
  if (st.kind === 'tonight') return tx('sk.tonight');
  if (st.kind === 'today') return tx('sk.today');
  if (st.kind === 'live') return tx('sk.live');
  if (st.kind === 'past') return tx('past');
  return st.days <= 1 ? tx('sk.tomorrow') : tx('sk.inDays', { n: st.days });
}
// sự kiện của hôm nay lên đầu (quan trọng trước), còn lại theo thời gian
export function sortEvents(list, now = new Date()) {
  return list
    .map((ev) => ({ ev, st: stateOf(ev, now) }))
    .filter((x) => x.st.kind !== 'past')
    .sort((a, b) => {
      const x = isToday(a.st),
        y = isToday(b.st);
      if (x !== y) return x ? -1 : 1;
      return x ? b.ev.rank - a.ev.rank || a.ev.at - b.ev.at : a.ev.start - b.ev.start || b.ev.rank - a.ev.rank;
    });
}
