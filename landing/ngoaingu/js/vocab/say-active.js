/* Nút nghe có trạng thái "đang đọc": bấm → nút nhận .speaking + aria-pressed/aria-busy = true tới khi đọc xong (onend của Speech.speak);
   bấm nút khác thì nút trước tắt ngay. Kiểu: css/vc-speaking.css (tự nạp). Trả false nếu máy không đọc được. */
import * as Speech from "../learn/speech.js";
if (!document.querySelector("link[data-vc-speaking]")) {
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = new URL("../../css/vc-speaking.css", import.meta.url).href; l.dataset.vcSpeaking = "";
  document.head.append(l);
}
let cur = null;
const off = (b) => { b.classList.remove("speaking"); b.setAttribute("aria-pressed", "false"); b.removeAttribute("aria-busy"); if (cur === b) cur = null; };
export function sayActive(btn, text, lang) {
  if (cur && cur !== btn) off(cur);
  btn.classList.add("speaking"); btn.setAttribute("aria-pressed", "true"); btn.setAttribute("aria-busy", "true"); cur = btn;
  const ok = Speech.speak(text, lang, { onend: () => { if (cur === btn) off(btn); }, onNoVoice: () => off(btn) });
  if (!ok) off(btn);
  return ok;
}
