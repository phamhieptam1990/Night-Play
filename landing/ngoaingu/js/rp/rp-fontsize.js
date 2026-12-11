/* Cỡ chữ tuỳ chỉnh cho khung gọi AI + màn kết quả + hộp "AI nhớ gì". Lưu trên máy (ng-rp-fs); đặt biến CSS --rp-fs lên <html> (rp-fs.css nhân vào cỡ chữ đọc).
   row(t): hàng [Aa  Cỡ chữ  A−  ●●○○  A+] cho menu ⋯ và màn kết quả. Đổi cỡ phát sự kiện "rp-fs" để phụ đề tính lại số chữ mỗi trang. */
import { el } from "../learn/ui-parts.js";
const STEPS = [0.92, 1, 1.15, 1.3, 1.5], KEY = "ng-rp-fs";
let idx = 1;
try {
  const v = parseInt(localStorage.getItem(KEY), 10);
  if (v >= 0) idx = Math.min(v, STEPS.length - 1);   // chung khoá với js/font-size.js (5 mức)
} catch (e) {}
export const scale = () => STEPS[idx];
function apply() {
  document.documentElement.style.setProperty("--rp-fs", String(STEPS[idx]));
  document.dispatchEvent(new Event("rp-fs"));
}
apply();
function set(i) {
  idx = Math.max(0, Math.min(STEPS.length - 1, i));
  try { localStorage.setItem(KEY, String(idx)); } catch (e) {}
  apply();
}
export function row(t, cls) {
  const r = el("div", "rp-fs-row " + (cls || "")),
    ic = el("span", "rp-fs-ic", "Aa"),
    lb = el("span", "rp-fs-t", t("rp.fs")),
    dn = el("button", "rp-fs-b", "A"),
    up = el("button", "rp-fs-b big", "A"),
    dots = el("span", "rp-fs-dots");
  dn.type = up.type = "button";
  dn.setAttribute("aria-label", t("rp.fsDown"));
  up.setAttribute("aria-label", t("rp.fsUp"));
  dn.dataset.nounlock = up.dataset.nounlock = "1";
  for (let i = 0; i < STEPS.length; i++) dots.appendChild(el("i"));
  const paint = () => {
    [...dots.children].forEach((d, i) => d.classList.toggle("on", i <= idx));
    dn.disabled = idx === 0;
    up.disabled = idx === STEPS.length - 1;
  };
  dn.onclick = (e) => (e.stopPropagation(), set(idx - 1), paint());
  up.onclick = (e) => (e.stopPropagation(), set(idx + 1), paint());
  paint();
  r.append(ic, lb, dn, dots, up);
  return r;
}
