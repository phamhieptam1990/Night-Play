/* Tiến độ trong localStorage, tách theo ngôn ngữ đang học. Cấu trúc: {last, langs:{en:{sit:{done:[idx], best:{idx:điểm}}}}} */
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
export function stats() {
  const d = load();
  return { xp: d.xp || 0, streak: d.streak || 0 };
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
    const t = day();
    if (d.day !== t) {
      const y = new Date(Date.now() - 864e5),
        yd = y.getFullYear() + "-" + (y.getMonth() + 1) + "-" + y.getDate();
      d.streak = d.day === yd ? (d.streak || 0) + 1 : 1;
      d.day = t;
    }
  }
  save(d);
  return { s, gain };
}
export function starsFor(lang, sit) {
  const s = get(lang, sit);
  return Object.keys(s.best).reduce((a, k) => a + starsOf(s.best[k]), 0);
}
export function doneCount(lang, sit) {
  return get(lang, sit).done.length;
}

/* cộng XP trực tiếp (lộ trình ngày), cập nhật chuỗi ngày như khi chấm câu */
export function addXp(n) {
  const d = load();
  d.xp = (d.xp || 0) + n;
  const t = day();
  if (d.day !== t) {
    const y = new Date(Date.now() - 864e5),
      yd = y.getFullYear() + "-" + (y.getMonth() + 1) + "-" + y.getDate();
    d.streak = d.day === yd ? (d.streak || 0) + 1 : 1;
    d.day = t;
  }
  save(d);
  return n;
}
