/* Lưu kết quả kiểm tra trình độ: localStorage "ng-placement-v1" = { level, skills:{vocab:{asked,right},…}, at }. Khoá học: ghi "ng-course-pos" để trang /hoc/ mở đúng cấp. */
const KEY = "ng-placement-v1", POS = "ng-course-pos";
export function load() {
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); return o && typeof o.level === "string" ? o : null; } catch (e) { return null; }
}
export function save(sum) {
  const o = { level: sum.level, skills: sum.skills, at: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  return o;
}
/* "Bắt đầu từ cấp này": đặt vị trí khoá EN ở cấp đó (js/course/app.js đọc ng-course-pos), không cần tham số URL */
export function setCoursePos(level) {
  try { localStorage.setItem(POS, JSON.stringify({ lang: "en", level })); } catch (e) {}
}
