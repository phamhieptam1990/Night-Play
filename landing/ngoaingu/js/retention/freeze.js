/* Đóng băng chuỗi: 1 lần mỗi tuần (tuần bắt đầu thứ Hai), tự dùng khi lỡ đúng 1 ngày. */
import { load, dk, addDays, parseDk } from "./activity.js";
export function weekStart(d = new Date()) {
  return addDays(d, -((d.getDay() + 6) % 7));
}
/* còn lượt đóng băng trong tuần chứa ngày d chưa */
export function available(d = new Date()) {
  const ws = dk(weekStart(d));
  return !load().frozen.some((f) => f >= ws);
}
export const gapDays = (fromKey, to = new Date()) =>
  Math.round((Date.UTC(to.getFullYear(), to.getMonth(), to.getDate()) -
    Date.UTC(parseDk(fromKey).getFullYear(), parseDk(fromKey).getMonth(), parseDk(fromKey).getDate())) / 864e5);
