/* Giới hạn phiên thử với AI: 3 phiên/ngày/thiết bị (localStorage). Hết lượt vẫn luyện được bằng kịch bản có sẵn. */
const KEY = "ng-rp-day",
  MAX = 3;
const today = () => new Date().toISOString().slice(0, 10);
function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    return v && v.d === today() ? v : { d: today(), n: 0 };
  } catch (e) {
    return { d: today(), n: 0 };
  }
}
export const max = MAX;
export const canUse = () => read().n < MAX;
export function bump() {
  const v = read();
  v.n++;
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch (e) {}
}
