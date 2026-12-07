/* Tài khoản MIỄN PHÍ của Ngoại Ngữ (đăng nhập email + mã 6 số, server/ng-free.js): token lưu trên máy ("ng-rp-acct": {token, exp}).
   Phút free mỗi ngày tính theo TÀI KHOẢN ở server, nên xoá dữ liệu trình duyệt chỉ mất token — đăng nhập lại là xong, không lấy lại được phút đã dùng. */
const KEY = "ng-rp-acct";
export function readAcct() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    return v && typeof v.token === "string" && v.exp > Date.now() ? v : null;
  } catch (e) {
    return null;
  }
}
export function saveAcct(token, exp) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ token, exp }));
  } catch (e) {}
}
export function clearAcct() {
  try {
    localStorage.removeItem(KEY);
  } catch (e) {}
}
