/* Trình độ ước lượng của người học (do AI đánh giá ở báo cáo cuối phiên), lưu riêng trên máy; chỉ là GỢI Ý khởi đầu cho các phiên sau. Mặc định A2. */
const KEY = "ng-rp-level",
  OK = ["A1", "A2", "B1", "B2"];
export const getLevel = () => {
  try {
    const v = localStorage.getItem(KEY);
    return OK.includes(v) ? v : null;
  } catch (e) {
    return null;
  }
};
export const startLevel = () => getLevel() || "A2";
export function setLevel(v) {
  if (!OK.includes(v)) return;
  try {
    localStorage.setItem(KEY, v);
  } catch (e) {}
}
