/* Đọc trạng thái học để dựng trang chủ cá nhân hoá (chỉ đọc localStorage + Progress; không DOM). */
import * as Progress from "../learn/progress.js";
import * as Store from "../plan/store.js";
import { load as loadAct, units } from "../retention/activity.js";
import { totalWords } from "../retention/due.js";
const json = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null") || d;
  } catch (e) {
    return d;
  }
};
export const LANGS = ["en", "ja", "ko"];
export const currentLang = () => (LANGS.indexOf(Progress.lastLang()) >= 0 ? Progress.lastLang() : "en");
/* người đã có tiến độ thì mới thấy khối "Tiếp tục hôm nay"; người mới vẫn thấy trang giới thiệu */
export function hasProgress() {
  return units(loadAct().tot) > 0 || totalWords() > 0 || Progress.stats().xp > 0 || !!json("ng-plan", {}).last;
}
/* ngày kế của lộ trình đang học; null nếu chưa bắt đầu lộ trình nào */
export function planNext(lang) {
  const raw = json("ng-plan", {});
  if (!raw.last && !Store.doneCount(lang, "seven") && !Store.doneCount(lang, "thirty")) return null;
  const { plan, day } = Store.getLast(),
    total = plan === "thirty" ? 30 : 7;
  const n = Store.getDay(lang, plan, day).done && day < total ? day + 1 : day;
  return { plan, total, day: n, finished: n >= total && Store.getDay(lang, plan, n).done };
}
const sitRec = (lang) => json("ng-sit", {})[lang] || {};
/* gợi ý tình huống kế: điểm cao nhất thấp nhất (<75) -> chưa làm cùng chủ đề đang học -> chưa làm đầu tiên */
export function nextSit(list, lang) {
  const rec = sitRec(lang),
    done = list.filter((s) => rec[s.id] && rec[s.id].n > 0);
  const low = done.filter((s) => rec[s.id].best < 75).sort((a, b) => rec[a.id].best - rec[b.id].best)[0];
  if (low) return { s: low, kind: "low", best: rec[low.id].best };
  const ref = done.slice().sort((a, b) => rec[b.id].n - rec[a.id].n)[0],
    fresh = list.filter((s) => !(rec[s.id] && rec[s.id].n > 0));
  const same = ref && fresh.find((s) => s.ic === ref.ic);
  if (same) return { s: same, kind: "topic" };
  return fresh.length ? { s: fresh[0], kind: "new" } : null;
}
