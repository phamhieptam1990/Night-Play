/* Tờ phủ toàn màn (ảnh, clip, link...): có nút Đóng, giữ tiêu điểm, Esc. */
import { $, el } from "./ui.js";

let last;
export function openSheet(title, build, onClose) {
  const m = $("#modal");
  closeSheet();
  last = document.activeElement;
  const close = el("button", { type: "button", class: "x", "aria-label": "Đóng", "data-k": "close", text: "Đóng" });
  const h = el("h2", { text: title, id: "shT" });
  const body = el("div", { class: "body" });
  const sh = el("section", { class: "sheet", role: "dialog", "aria-modal": "true", "aria-labelledby": "shT" }, [close, h, body]);
  const done = () => { closeSheet(); onClose?.(); };
  close.onclick = done;
  sh.addEventListener("keydown", (e) => {
    if (e.key === "Escape") done();
    if (e.key !== "Tab") return;
    const f = [...sh.querySelectorAll("button, a[href], input")];
    const k = f.indexOf(document.activeElement);
    e.preventDefault();
    f[(k + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
  });
  m.append(sh);
  build(body);
  close.focus({ preventScroll: true });
}
export function closeSheet() {
  const m = $("#modal");
  if (!m.firstChild) return;
  m.textContent = "";
  last?.focus?.({ preventScroll: true });
}
