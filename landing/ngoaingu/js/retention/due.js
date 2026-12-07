/* API nhỏ cho trang chủ / nhắc nhở: số từ Sổ từ đến hạn ôn hôm nay. Không phụ thuộc DOM; chỉ đọc localStorage "ng-notebook". */
import { isDue, byUrgency } from "../vocab/srs.js";
const read = () => {
  try {
    const a = JSON.parse(localStorage.getItem("ng-notebook") || "[]");
    return Array.isArray(a) ? a : [];
  } catch (e) {
    return [];
  }
};
/* lang: "en" | "ja" | "ko" | undefined (tất cả). Trả mảng bản ghi sổ từ đến hạn, gấp nhất trước. */
export function listDue(lang, now) {
  return read()
    .filter((x) => (!lang || lang === "all" || x.lang === lang) && isDue(x, now))
    .sort(byUrgency);
}
export const dueCount = (lang, now) => listDue(lang, now).length;
export const totalWords = () => read().length;
