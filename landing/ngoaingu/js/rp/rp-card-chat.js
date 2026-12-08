/* Nút biểu tượng "Hội thoại" ở góc trái thẻ micro (đối xứng chip EN/VI bên phải): bấm mở ngăn kéo hội thoại. */
import { icon } from "../icons.js";
import { el } from "../learn/ui-parts.js";
export function chatBtn(label, open) {
  const b = el("button", "rp-cchat");
  b.type = "button";
  b.setAttribute("aria-label", label);
  b.title = label;
  b.appendChild(icon("g-chat", 18));
  b.onclick = (e) => (e.stopPropagation(), open());   // không kích hoạt tapMic của thẻ
  return b;
}
