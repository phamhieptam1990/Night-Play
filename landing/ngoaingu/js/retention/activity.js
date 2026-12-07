/* Nhật ký hoạt động theo ngày, localStorage "ng-activity" (dạng dễ gộp khi đồng bộ tài khoản):
   {v:1, t:mốcGiờ, days:{"YYYY-MM-DD":{speak,review,sit,plan,xp}}, tot:{...tổng đời}, goal:{n,t}, frozen:["YYYY-MM-DD"], badges:{id:ngày}}
   Gộp hai bản: days/tot lấy max từng trường, frozen/badges hợp, goal theo goal.t mới hơn.
   Các nơi ghi hoạt động chỉ cần gọi record(type, n) (qua learn/progress.js). */
const KEY = "ng-activity";
export const TYPES = ["speak", "review", "sit", "plan", "xp"];
const KEEP_DAYS = 120;
const pad = (n) => (n < 10 ? "0" + n : "" + n);
export const dk = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
export const parseDk = (s) => {
  const p = String(s).split("-");
  return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1);
};
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export function load() {
  let a = null;
  try {
    a = JSON.parse(localStorage.getItem(KEY) || "null");
  } catch (e) {}
  if (!a || typeof a !== "object") a = {};
  a.v = 1;
  a.days = a.days || {};
  a.tot = a.tot || {};
  a.frozen = a.frozen || [];
  a.badges = a.badges || {};
  return a;
}
export function save(a) {
  a.t = Date.now();
  const keys = Object.keys(a.days).sort();
  while (keys.length > KEEP_DAYS) delete a.days[keys.shift()];
  a.frozen = a.frozen.slice(-30);
  try {
    localStorage.setItem(KEY, JSON.stringify(a));
  } catch (e) {}
}
export function record(type, n = 1) {
  if (TYPES.indexOf(type) < 0 || !(n > 0)) return;
  const a = load(),
    k = dk(),
    day = (a.days[k] = a.days[k] || {});
  day[type] = (day[type] || 0) + n;
  a.tot[type] = (a.tot[type] || 0) + n;
  save(a);
}
/* số hoạt động của một ngày: câu nói + từ ôn + tình huống + ngày lộ trình */
export const units = (day) => day ? (day.speak || 0) + (day.review || 0) + (day.sit || 0) + (day.plan || 0) : 0;
export const today = () => load().days[dk()] || {};
/* n ngày gần nhất (cũ -> mới, cuối là hôm nay) */
export function lastDays(n) {
  const a = load(),
    now = new Date(),
    out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = addDays(now, -i),
      k = dk(d);
    out.push(Object.assign({ date: k, dow: d.getDay() }, a.days[k] || {}));
  }
  return out;
}
export function markFrozen(date) {
  const a = load();
  if (a.frozen.indexOf(date) < 0) a.frozen.push(date);
  save(a);
}
