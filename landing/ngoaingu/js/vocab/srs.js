/* SRS đơn giản cho Sổ từ: khoảng ôn 1-3-7-14-30 ngày. Thuần dữ liệu, không DOM.
   Trường mỗi từ: ivl = khoảng ngày hiện tại (0 = mới/vừa quên), due = mốc (ms) đến hạn, box cũ (0-2) vẫn giữ để tương thích. */
export const STEPS = [1, 3, 7, 14, 30];
export const RETRY_MS = 10 * 60 * 1000; // quên thì quay lại sau ~10 phút (trong phiên cũng được xếp lại ngay)
const DAY = 86400000;
/* đầu ngày địa phương của mốc t */
const dayStart = (t) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
/* chuẩn hoá bản ghi cũ (chỉ có box) mà không ghi đè dữ liệu mới */
export function norm(x) {
  if (x.due == null || x.ivl == null) {
    const b = x.box || 0;
    x.ivl = x.ivl != null ? x.ivl : b >= 2 ? 3 : b === 1 ? 1 : 0;
    x.due = x.due != null ? x.due : 0; // từ cũ: đến hạn ngay
  }
  return x;
}
export const isDue = (x, now) => norm(x).due <= (now == null ? Date.now() : now);
/* khoảng kế tiếp lớn hơn khoảng hiện tại; đã 30 ngày thì giữ 30 */
export const nextIvl = (ivl) => STEPS.find((s) => s > ivl) || STEPS[STEPS.length - 1];
/* chấm một lần ôn. relearn = lượt ôn lại ngay sau khi quên trong cùng phiên: đúng thì hẹn ngày mai, không tăng bậc */
export function review(x, ok, relearn, now) {
  now = now == null ? Date.now() : now;
  norm(x);
  if (relearn) {
    if (ok) x.due = dayStart(now) + DAY;
    else x.due = now + RETRY_MS;
    x.ivl = 0;
  } else if (ok) {
    x.ivl = nextIvl(x.ivl);
    x.due = dayStart(now) + x.ivl * DAY;
  } else {
    x.ivl = 0;
    x.due = now + RETRY_MS;
  }
  x.box = ok && !relearn ? Math.min(2, (x.box || 0) + 1) : 0;
  x.last = now;
  return x;
}
/* từ khó (hay quên) lên đầu: ivl nhỏ và quá hạn lâu trước */
export const byUrgency = (a, b) => norm(a).due - norm(b).due || a.ivl - b.ivl;
