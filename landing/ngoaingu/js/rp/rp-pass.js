/* Gói AI Ngoại Ngữ đang có trên thiết bị này: { plan, exp (ISO), token, email } trong localStorage "ngai_pass" (trang mua: js/pay/*, giống Night Pass).
   Quyền thật nằm ở server (ng_passes); ở đây chỉ để biết số phút hiển thị và gửi token kèm mỗi lượt AI. */
import { readAcct } from "./rp-acct.js";
const KEY = "ngai_pass";
export function readPass() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch (e) {
    return null;
  }
}
export function savePass(p) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch (e) {}
}
export const isActive = (p) => !!p && new Date(p.exp) > new Date();
/* số phút/ngày theo gói còn hạn: "ngai60_month" → 60; không có gói → 0 */
export function passMinutes(p = readPass()) {
  const m = isActive(p) && /^ngai(30|60|120)_/.exec(String(p.plan));
  return m ? +m[1] : 0;
}
/* header Authorization cho lượt gọi AI: gói trả phí còn hạn thì dùng token gói; không thì dùng token TÀI KHOẢN miễn phí (rp-acct.js) nếu đã đăng nhập */
export function authHeaders() {
  const p = readPass();
  if (isActive(p) && p.token) return { authorization: "Bearer " + p.token };
  const a = readAcct();
  return a ? { authorization: "Bearer " + a.token } : {};
}
