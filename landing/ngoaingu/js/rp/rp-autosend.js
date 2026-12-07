/* Tự gửi khi bé NGỪNG NÓI (mặc định bật). Tắt thì quay lại kiểu bấm micro để gửi.
   Lưu trên máy (ng-rp-autosend). silenceMs(): thời gian im lặng tính là "nói xong" (ms) — vừa đủ để bé thở giữa câu mà không bị cắt. */
import { el } from "../learn/ui-parts.js";
import { glyph } from "./rp-glyph.js";
const KEY = "ng-rp-autosend", QUIET = 800;
export const isOn = () => {
  try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; }
};
const save = (v) => {
  try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) {}
};
export const silenceMs = () => (isOn() ? QUIET : 60000);
/* mục menu ⋯: bật/tắt; có hiệu lực từ lần nghe kế tiếp */
export function row(t) {
  const b = el("button", "rp-fs-row rp-as"),
    ic = el("span", "rp-fs-ic"),
    lb = el("span", "rp-fs-t", t("rp.autoSend")),
    v = el("span", "rp-as-v");
  ic.append(glyph("bolt", 18));
  b.type = "button";
  b.dataset.nounlock = "1";
  b.setAttribute("role", "switch");
  const paint = () => {
    v.textContent = isOn() ? t("rp.on") : t("rp.off");
    b.setAttribute("aria-checked", String(isOn()));
  };
  b.onclick = (e) => (e.stopPropagation(), save(!isOn()), paint());
  paint();
  b.append(ic, lb, v);
  return b;
}
