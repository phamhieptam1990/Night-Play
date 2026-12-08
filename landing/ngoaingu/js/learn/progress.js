/* Tiến độ trong localStorage, tách theo ngôn ngữ đang học. Cấu trúc: {last, langs:{en:{sit:{done:[idx], best:{idx:điểm}}}}} */
import * as Act from "../retention/activity.js";
import * as Freeze from "../retention/freeze.js";
import { check as checkBadges } from "../retention/badges.js";
import { announce } from "../retention/toast.js";
const KEY = "ng-progress";
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "null");
    if (d && d.langs) return d;
  } catch (e) {}
  return { last: null, langs: {} };
}
function save(d) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch (e) {}
}
export function lastLang() {
  return load().last;
}
export function setLastLang(l) {
  const d = load();
  d.last = l;
  save(d);
}
export function get(lang, sit) {
  const d = load();
  return (d.langs[lang] || {})[sit] || { done: [], best: {} };
}
const day = () => {
  const n = new Date();
  return n.getFullYear() + "-" + (n.getMonth() + 1) + "-" + n.getDate();
};
export const starsOf = (p) => (p >= 90 ? 3 : p >= 75 ? 2 : p >= 60 ? 1 : 0);
/* chuỗi còn sống: đã học hôm nay/hôm qua, hoặc lỡ đúng 1 ngày mà còn lượt đóng băng */
function liveStreak(d) {
  if (!d.streak || !d.day) return 0;
  const g = Freeze.gapDays(d.day);
  return g <= 1 || (g === 2 && Freeze.available()) ? d.streak : 0;
}
export function stats() {
  const d = load();
  return { xp: d.xp || 0, streak: liveStreak(d) };
}
/* cho cảnh báo "chuỗi sắp mất": freeze = chuỗi sẽ tự dùng đóng băng nếu học hôm nay */
export function streakInfo() {
  const d = load(),
    n = liveStreak(d),
    doneToday = !!d.day && Freeze.gapDays(d.day) === 0;
  return { streak: n, doneToday, atRisk: n > 0 && !doneToday, willFreeze: n > 0 && !doneToday && Freeze.gapDays(d.day) === 2, freezeLeft: Freeze.available() };
}
/* tăng chuỗi khi có hoạt động trong ngày mới; lỡ đúng 1 ngày thì tự đóng băng (1 lần/tuần) */
function touchDay(d) {
  const t = day();
  if (d.day === t) return;
  const g = d.day ? Freeze.gapDays(d.day) : 99;
  if (g === 1) d.streak = (d.streak || 0) + 1;
  else if (g === 2 && d.streak && Freeze.available()) {
    Act.markFrozen(Act.dk()); /* ghi ngày DÙNG lượt, tính hạn mức theo tuần */
    d.streak += 1;
  } else d.streak = 1;
  d.best = Math.max(d.best || 0, d.streak);
  d.day = t;
}
/* ghi một hoạt động vào nhật ký ngày (ng-activity): type = speak | review | sit | plan | xp.
   Nơi khác (sit-ui, vocab flash, plan store) chỉ cần gọi record("sit", 1) / record("review", n). */
export function record(type, n = 1) {
  Act.record(type, n);
  let fresh = [];
  try {
    fresh = checkBadges(Math.max(stats().streak, 0), Act.units(Act.today()) >= goalN());
  } catch (e) {}
  announce(fresh, stats().streak); /* phát "ng:activity" + toast huy hiệu mới */
}
function goalN() {
  const g = Act.load().goal;
  return (g && g.n) || 10;
}
/* ghi điểm một câu; trả {s, gain}: +10 XP lần đầu đạt >=60, +5 nếu >=90; chuỗi ngày tăng khi có XP trong ngày mới */
export function mark(lang, sit, idx, pts) {
  const d = load(),
    L = (d.langs[lang] = d.langs[lang] || {}),
    s = (L[sit] = L[sit] || { done: [], best: {} });
  let gain = 0;
  if (pts >= 60 && s.done.indexOf(idx) < 0) {
    s.done.push(idx);
    gain = pts >= 90 ? 15 : 10;
  }
  s.best[idx] = Math.max(s.best[idx] || 0, pts);
  if (gain) {
    d.xp = (d.xp || 0) + gain;
    touchDay(d);
  }
  save(d);
  if (pts > 0) record("speak", 1);
  if (gain) record("xp", gain);
  return { s, gain };
}
export function starsFor(lang, sit) {
  const s = get(lang, sit);
  return Object.keys(s.best).reduce((a, k) => a + starsOf(s.best[k]), 0);
}
export function doneCount(lang, sit) {
  return get(lang, sit).done.length;
}

/* giữ chuỗi ngày bằng một hoạt động nhẹ (lộ trình: xong bước 1 "nghe câu cần nhớ"); trả true nếu hôm nay chưa tính chuỗi trước đó */
export function keepStreak() {
  const was = streakInfo().doneToday,
    d = load();
  touchDay(d);
  save(d);
  record("speak", 1);
  return !was;
}
/* cộng XP trực tiếp (lộ trình ngày), cập nhật chuỗi ngày như khi chấm câu */
export function addXp(n) {
  const d = load();
  d.xp = (d.xp || 0) + n;
  touchDay(d);
  save(d);
  record("xp", n);
  record("plan", 1); /* addXp chỉ được lộ trình (plan/store.js bonus) gọi: mỗi lần = 1 ngày lộ trình hoàn thành */
  return n;
}

/* cộng XP bài học/kiểm tra chương của Trung tâm (js/course): tính chuỗi ngày + một hoạt động "luyện" */
export function addCourseXp(n) {
  const d = load();
  d.xp = (d.xp || 0) + n;
  touchDay(d);
  save(d);
  record("speak", 1);
  record("xp", n);
  return n;
}
