/* Thống kê 7 ngày gần nhất: từ ôn, câu nói, tình huống, XP + cột theo ngày. API: mountWeekStats(el, T), weekTotals(). */
import { lastDays, units } from "./activity.js";
import { h, tr } from "./dom.js";
import { mountBadges } from "./badges.js";
import * as Progress from "../learn/progress.js";
export function weekTotals() {
  const days = lastDays(7),
    t = { review: 0, speak: 0, sit: 0, plan: 0, xp: 0 };
  days.forEach((d) => Object.keys(t).forEach((k) => (t[k] += d[k] || 0)));
  return { days, total: t };
}
export function mountWeekStats(el, T = {}, opts = {}) {
  const { days, total } = weekTotals(),
    box = h("div", "rt-week"),
    max = Math.max(1, ...days.map(units)),
    bars = h("div", "rt-bars");
  const tiles = h("ul", "rt-tiles");
  [["review", "goal.sReview"], ["speak", "goal.sSpeak"], ["sit", "goal.sSit"], ["xp", "goal.sXp"]].forEach(([k, key]) => {
    const li = h("li", "rt-t-" + k);
    li.append(h("b", "", total[k]), h("span", "", tr(T, key)));
    tiles.appendChild(li);
  });
  days.forEach((d, i) => {
    const u = units(d),
      col = h("div", "rt-bar" + (i === days.length - 1 ? " today" : "") + (u ? " has" : "")),
      fill = h("i");
    fill.style.height = Math.max(u ? 12 : 4, Math.round((u / max) * 100)) + "%";
    col.title = d.date + ": " + u;
    col.append(h("em", "", u || ""), fill, h("span", "", tr(T, "goal.dow" + d.dow)));
    bars.appendChild(col);
  });
  box.append(h("h3", "", tr(T, "goal.weekTitle")), tiles, bars);
  if (opts.badges !== false) {
    const bd = h("div", "rt-badge-wrap");
    bd.appendChild(h("h3", "", tr(T, "badge.title")));
    const g = h("div");
    bd.appendChild(g);
    mountBadges(g, T, Progress.stats().streak);
    box.appendChild(bd);
  }
  el.replaceChildren(box);
}
