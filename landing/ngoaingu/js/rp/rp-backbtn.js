/* Nút ← quay lại ở thanh đầu khung chat (biểu tượng SVG: rp-glyph.js). */
import { el } from "../learn/ui-parts.js";
import { glyph } from "./rp-glyph.js";
export function backButton(label, onClick) {
  const b = el("button", "rp-back");
  b.type = "button";
  b.setAttribute("aria-label", label);
  b.append(glyph("back"));
  b.onclick = onClick;
  return b;
}
