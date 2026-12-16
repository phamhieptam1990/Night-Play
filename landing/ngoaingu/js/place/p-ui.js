/* Phần tử dùng chung của Kiểm tra trình độ (mượn el/btn/svg của Luyện nghe). */
import { el, btn, svg, pickLoc } from "../listen/l-ui.js";
export { el, btn, svg, pickLoc };
export function bar(n, m, label) {
  const b = el("div", "pc-bar"), i = el("i");
  i.style.width = Math.round((100 * n) / Math.max(1, m)) + "%";
  b.setAttribute("role", "progressbar");
  b.setAttribute("aria-valuemin", "0"); b.setAttribute("aria-valuemax", String(m)); b.setAttribute("aria-valuenow", String(n));
  if (label) b.setAttribute("aria-label", label);
  b.append(i);
  return b;
}
