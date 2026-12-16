/* Tương thích: nạp css/vc-speaking.css (kiểu trạng thái đang đọc của thẻ từ: .vc-tile.speaking, .vc-round.hear.speaking). Logic bấm/đang đọc đã chuyển sang lõi dùng chung js/ui/speak-btn.js (bindSpeak);
   sayActive giữ lại cho nơi cũ: bấm nút → đọc bằng speakBest, nút nhận .speaking tới khi xong. Trả false nếu máy không đọc được. */
import { speakBest } from "../learn/speak-best.js";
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
  const ok = speakBest(text, lang, { onend: () => { if (cur === btn) off(btn); }, onNoVoice: () => off(btn) });
  if (!ok) off(btn);
  return ok;
}
