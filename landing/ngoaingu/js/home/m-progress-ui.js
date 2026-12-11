/* Màn Tiến độ trên điện thoại (≤600px) — các khối dashboard: thẻ hero (con vật trên bệ kính + XP), hàng 3 ô số, thẻ Tiếp theo, hàng Tuần này,
   và 2 popup đáy (mục tiêu / chi tiết tuần). Chỉ đọc dữ liệu có sẵn (goal.js, stats.js, xp-tree.js, state.js); không đổi cách tính. CSS: css/m-progress-v4.css. */
import { h, tr } from "../retention/dom.js";
import { goalProgress, setGoal, LEVELS } from "../retention/goal.js";
import { weekTotals } from "../retention/stats.js";
import { progressOf } from "../retention/xp-tree.js";
import { art } from "../retention/xp-tree-art.js";
import { units } from "../retention/activity.js";
import { dueCount } from "../retention/due.js";
import { mountBadges } from "../retention/badges.js";
import { mountDailyWord, mountWeeklySit } from "../retention/daily.js";
import { mountSyncBadge } from "../retention/sync.js";
import { mountRemindToggle } from "../retention/remind-ui.js";
import { planNext } from "./state.js";
import { dueCard } from "./cards.js";
import { openPop } from "../vocab/more-pop.js";
import * as Progress from "../learn/progress.js";
const NS = "http://www.w3.org/2000/svg", ISO = "/ngoaingu/assets/iso/";
export const L = {
  vi: { title: "Tiến độ", today: "Hôm nay", streak: "Chuỗi ngày", streakS: "Chuỗi", xpw: "XP tuần", open: "Mở tiến độ", goalT: "Mục tiêu hôm nay", weekT: "Tuần này", weekD: "Chi tiết tuần", weekNone: "Chưa có hoạt động tuần này", badgeT: "Huy hiệu",
    next: "Tiếp theo", petEmpty: "Học một chút, trứng sẽ nở.", acts: "{n} hoạt động", toolsT: "Nhắc học và đồng bộ", freezeAria: "Còn 1 lượt đóng băng chuỗi",
    planBig: "Lộ trình 7 ngày", planGo: "Tiếp tục lộ trình", firstBig: "Tình huống đầu tiên", firstSub: "Chỉ vài phút, nói thử vài câu.", firstGo: "Làm tình huống đầu tiên",
    xp: "{n} XP", ringAria: "Mục tiêu hôm nay: {a} trên {b}. Bấm để đổi mức." },
  en: { title: "Progress", today: "Today", streak: "Day streak", streakS: "Streak", xpw: "XP this week", open: "Open progress", goalT: "Today's goal", weekT: "This week", weekD: "Week details", weekNone: "No activity this week yet", badgeT: "Badges",
    next: "Up next", petEmpty: "Learn a little and it hatches.", acts: "{n} activities", toolsT: "Reminders and sync", freezeAria: "1 streak freeze left",
    planBig: "7-day plan", planGo: "Continue plan", firstBig: "Your first situation", firstSub: "A few minutes, say a few lines.", firstGo: "Do your first situation",
    xp: "{n} XP", ringAria: "Today's goal: {a} of {b}. Tap to change." },
};
const sub = (s, v) => Object.keys(v || {}).reduce((r, k) => r.split("{" + k + "}").join(v[k]), s);
const hashLang = (lang) => (lang === "en" ? "" : lang + "-");
const pcache = {};
let uid = 0;
/* Bệ kính của linh vật đang chọn (bỏ vật thể, giữ quầng + bệ) từ assets/iso/<id>.svg; id gradient/filter đổi riêng để không đụng bản khác */
export async function pedestal() {
  const id = document.documentElement.getAttribute("data-persona") || "default";
  pcache[id] = pcache[id] || fetch(ISO + id + ".svg").then((r) => (r.ok ? r.text() : "")).catch(() => "");
  const raw = await pcache[id];
  if (!raw) return "";
  const n = ++uid, tpl = document.createElement("template");
  tpl.innerHTML = raw.replace(/\bid="([^"]+)"/g, 'id="$1-p' + n + '"').replace(/url\(#([^)]+)\)/g, "url(#$1-p" + n + ")");
  const o = tpl.content.querySelector(".pn-iso-obj");
  if (o) o.remove();
  const s = tpl.content.querySelector("svg");
  return s ? s.outerHTML : "";
}
const petArt = (stage) => art(stage).replace(/\bxt(\d)/g, "mpz$1").replace(/<ellipse cx="60" cy="104"[^>]*\/>/, "");
export function heroCard(T, t, has, ped) {
  const s = Progress.stats(), p = progressOf(s.xp), c = h("section", "mp-hero mp-glass"), pet = h("div", "mp-pet"), info = h("div", "mp-hinfo");
  pet.innerHTML = ped || "";
  const fig = h("span", "mp-fig");
  fig.innerHTML = petArt(p.stage);
  pet.appendChild(fig);
  const bar = h("div", "mp-bar"), fill = h("i");
  fill.style.width = Math.round(p.pct * 100) + "%";
  bar.append(fill);
  bar.setAttribute("role", "progressbar");
  bar.setAttribute("aria-valuemin", "0");
  bar.setAttribute("aria-valuemax", "100");
  bar.setAttribute("aria-valuenow", String(Math.round(p.pct * 100)));
  bar.setAttribute("aria-label", tr(T, "xt.title"));
  const hint = p.last ? tr(T, "xt.max", { xp: p.xp }) : tr(T, "xt.next", { n: p.next, s: tr(T, "xt.s" + (p.stage + 1)) });
  info.append(h("p", "mp-xpn", sub(t.xp, { n: p.xp })), h("h2", "mp-stage", tr(T, "xt.s" + p.stage)), bar, h("p", has ? "mp-hint" : "mp-egg", has ? hint : t.petEmpty));
  c.append(pet, info);
  return c;
}
function ringSvg(p) {
  const R = 18, C = 2 * Math.PI * R, s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", "0 0 44 44");
  s.setAttribute("class", "mp-ring");
  [["bg", 0], ["fg" + (p.met ? " met" : ""), 1 - p.pct]].forEach(([c, off], i) => {
    const e = document.createElementNS(NS, "circle");
    ["cx", "cy"].forEach((a) => e.setAttribute(a, 22));
    e.setAttribute("r", R);
    e.setAttribute("class", "mp-r-" + c);
    if (i) { e.setAttribute("stroke-dasharray", C.toFixed(1)); e.setAttribute("stroke-dashoffset", (C * off).toFixed(1)); }
    s.appendChild(e);
  });
  return s;
}
export const miniRing = ringSvg;
const tile = (tag, cls, vis, lab) => {
  const e = h(tag, "mp-tile mp-glass " + cls), v = h("span", "mp-tv");
  v.append(...[].concat(vis));
  e.append(v, h("small", "", lab));
  return e;
};
export function tilesRow(T, t, onGoal) {
  const g = goalProgress(), s = Progress.stats(), i = Progress.streakInfo(), row = h("div", "mp-tiles");
  const rb = h("span", "mp-ringbox");
  rb.append(ringSvg(g), h("em", "", g.done + "/" + g.goal));
  const a = tile("button", "mp-t-goal", rb, t.today);
  a.type = "button";
  a.setAttribute("aria-label", sub(t.ringAria, { a: g.done, b: g.goal }));
  a.onclick = () => onGoal(a);
  const b = tile("div", "mp-t-streak" + (i.atRisk ? " risk" : ""), [h("i", "mp-ic", "🔥"), h("b", "", String(s.streak))], t.streak);
  if (i.freezeLeft) { const f = h("span", "mp-frz", "❄ 1"); f.setAttribute("role", "img"); f.setAttribute("aria-label", t.freezeAria); b.appendChild(f); }
  const w = weekTotals().total;
  row.append(a, b, tile("div", "mp-t-xp", [h("i", "mp-ic", "⚡"), h("b", "", String(w.xp))], t.xpw));
  return row;
}
/* thẻ Tiếp theo: MỘT mô tả + MỘT nút chính. Ưu tiên: lộ trình đang học > từ cần ôn > bắt đầu lộ trình > tình huống đầu tiên */
export function nextCard(P, lang, T, t, has) {
  const c = h("section", "mp-next mp-glass"), pn = planNext(lang), due = dueCount();
  let big, small, go, href;
  if (pn && !pn.finished) {
    big = tr(T, "home.planDay", { d: pn.day, n: pn.total }); small = tr(T, "home.planHint", { n: pn.total }); go = t.planGo;
    href = P.plan + "#" + hashLang(lang) + pn.total + "-" + pn.day;
  } else if (due) {
    big = tr(T, "home.dueN", { n: due }); small = tr(T, "home.dueHint"); go = tr(T, "home.dueGo"); href = P.vocab + "?tab=note";
  } else if (has) {
    big = t.planBig; small = tr(T, "home.planHint", { n: 7 }); go = tr(T, "home.planStart"); href = P.plan + "#" + hashLang(lang) + "7-1";
  } else {
    big = t.firstBig; small = t.firstSub; go = t.firstGo; href = P.sit;
  }
  const a = h("a", "mp-cta", go);
  a.href = href;
  c.append(h("p", "mp-tag", t.next), h("p", "mp-big", big), h("p", "mp-sub", small), a);
  return c;
}
export function weekRow(T, t, onOpen) {
  const { days } = weekTotals(), n = days.reduce((r, d) => r + units(d), 0), max = Math.max(1, ...days.map(units));
  const c = h("button", "mp-week mp-glass" + (n ? "" : " none")), head = h("span", "mp-wh");
  c.type = "button";
  c.setAttribute("aria-label", t.weekD + ". " + (n ? sub(t.acts, { n }) : t.weekNone));
  head.append(h("b", "", t.weekT), h("small", "", n ? sub(t.acts, { n }) : t.weekNone), h("span", "mp-go", "›"));
  c.appendChild(head);
  if (n) {
    const bars = h("span", "mp-bars");
    days.forEach((d, i) => {
      const u = units(d), col = h("span", "mp-col" + (i === days.length - 1 ? " today" : "") + (u ? " has" : "")), f = h("i");
      f.style.height = Math.max(u ? 28 : 8, Math.round((u / max) * 78)) + "%";
      if (u) f.appendChild(h("b", "", String(u)));   /* số trên cột: chỉ hiện ở màn cao (CSS) */
      col.append(f, h("em", "", tr(T, "goal.dow" + d.dow)));
      bars.appendChild(col);
    });
    c.appendChild(bars);
  }
  c.onclick = () => onOpen(c);
  return c;
}
/* thẻ Huy hiệu: 1 hàng 5 huy hiệu + "›", bấm mở popup đủ bộ */
export function badgesCard(T, t) {
  const c = h("button", "mp-bcard mp-glass"), head = h("span", "mp-wh"), g = h("div", "mp-brow");
  c.type = "button";
  c.setAttribute("aria-label", t.badgeT);
  head.append(h("b", "", t.badgeT), h("small", ""), h("span", "mp-go", "›"));
  mountBadges(g, T, Progress.stats().streak);
  c.append(head, g);
  c.onclick = () => {
    const box = h("div", "mp-pop mp-pbadges"), all = h("div");
    mountBadges(all, T, Progress.stats().streak);
    box.appendChild(all);
    openPop(t.badgeT, box, c);
  };
  return c;
}
/* Thẻ phụ khi màn cao còn chỗ (không giãn thẻ): Từ của ngày → Tình huống của tuần → Ôn từ. Mỗi thẻ chỉ giữ nếu thân màn không phải cuộn */
export async function extraCards(box, T, P, ui, lang) {
  if (innerHeight <= 600) return;
  const opt = { lang, t: (k, v) => tr(T, k, v), ui };
  const jobs = [(el) => mountDailyWord(el, opt), (el) => mountWeeklySit(el, opt), (el) => el.appendChild(badgesCard(T, L[ui])),
    (el) => dueCount() && el.appendChild(dueCard(P, opt.t))];
  for (const job of jobs) {
    const host = h("div", "mp-x mp-ex");
    box.appendChild(host);
    await job(host);
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 80)));
    const body = box.closest(".m-fs-body");
    if (!host.firstChild || (body && body.scrollHeight > body.clientHeight + 1)) { host.remove(); if (host.firstChild) break; }
    if (!box.isConnected) return;
  }
}
/* popup chọn mức mục tiêu (.m-seg) + ghi chú chuỗi/đóng băng + nhắc học/đồng bộ; đổi mức xong gọi onChange để vẽ lại ô số */
export function openGoal(T, t, ui, from, onChange) {
  const box = h("div", "mp-pop"), seg = h("div", "m-seg"), note = h("p", "mp-pn"), fz = h("p", "mp-pf"), info = Progress.streakInfo();
  seg.setAttribute("role", "radiogroup");
  seg.setAttribute("aria-label", tr(T, "goal.pick"));
  const paint = () => {
    const cur = goalProgress().goal;
    [...seg.children].forEach((b) => b.setAttribute("aria-checked", String(+b.dataset.n === cur)));
    note.textContent = tr(T, "goal.lv" + cur);
  };
  LEVELS.forEach((n) => {
    const b = h("button", "", String(n));
    b.type = "button";
    b.dataset.n = n;
    b.setAttribute("role", "radio");
    b.onclick = () => { setGoal(n); paint(); onChange(); };
    seg.appendChild(b);
  });
  paint();
  const k = info.streak ? (info.doneToday ? "goal.streakOk" : "goal.streakRisk") : "goal.noStreak";
  fz.textContent = tr(T, k, { n: info.streak }) + " " + tr(T, info.freezeLeft ? "goal.freezeLeft" : "goal.freezeUsed");
  const tools = h("div", "mp-ptools");
  mountSyncBadge(tools, { t: (a, v) => tr(T, a, v), ui });
  mountRemindToggle(tools, { t: (a, v) => tr(T, a, v), ui });
  box.append(seg, note, fz, tools);
  openPop(t.goalT, box, from);
}
export function openWeek(T, t, from) {
  const box = h("div", "mp-pop mp-pweek"), { days, total } = weekTotals(), tiles = h("ul", "mp-ptiles"), bars = h("div", "mp-pbars");
  const max = Math.max(1, ...days.map(units));
  [["review", "goal.sReview"], ["speak", "goal.sSpeak"], ["sit", "goal.sSit"], ["xp", "goal.sXp"]].forEach(([k, key]) => {
    const li = h("li", "mp-glass");
    li.append(h("b", "", String(total[k])), h("span", "", tr(T, key)));
    tiles.appendChild(li);
  });
  days.forEach((d, i) => {
    const u = units(d), col = h("div", "mp-pcol" + (i === days.length - 1 ? " today" : "") + (u ? " has" : "")), f = h("i");
    f.style.height = Math.max(u ? 12 : 4, Math.round((u / max) * 100)) + "%";
    col.append(h("b", "", u ? String(u) : ""), f, h("span", "", tr(T, "goal.dow" + d.dow)));
    bars.appendChild(col);
  });
  const bd = h("div", "mp-pbadges"), g = h("div");
  bd.append(h("h3", "", tr(T, "badge.title")), g);
  mountBadges(g, T, Progress.stats().streak);
  box.append(tiles, bars, bd);
  openPop(t.weekT, box, from);
}
