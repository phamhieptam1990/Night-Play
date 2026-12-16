/* Nút loa DÙNG CHUNG: speakBtn(text, lang, opts) tạo nút; bindSpeak(btn, getText, lang, opts) gắn vào nút có sẵn (giữ nguyên giao diện nút). Kiểu: css/speak-btn.css (tự nạp).
   Bấm → đọc bằng speakBest (giọng thật nếu có, không thì giọng máy); trong lúc đọc nút có .speaking + aria-pressed/aria-busy = true; bấm lại = dừng;
   bấm nút khác thì nút trước tắt ngay. opts: size "sm"(32)|"md"(44)|"lg"(56), rate, label, cls, onNoVoice(btn) (mặc định báo "chưa có giọng" bằng thông báo nổi chung),
   onstart, onend. Trả về nút (speakBtn) / bỏ gắn (bindSpeak). */
import { icon } from "../icons.js";
import { speakBest, stopSpeak, warmup } from "../learn/speak-best.js";
if (!document.querySelector("link[data-spk-btn]")) {
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = new URL("../../css/speak-btn.css", import.meta.url).href; l.dataset.spkBtn = "";
  document.head.append(l);
}
const en = () => /^en/i.test(document.documentElement.lang || "vi");
const T = () => (en() ? { play: "Listen", stop: "Stop listening", none: "This device has no voice for this language yet. You can still practice by typing." }
  : { play: "Nghe", stop: "Dừng nghe", none: "Máy chưa có giọng đọc cho tiếng này. Bạn vẫn luyện được bằng cách gõ." });
const SIZE = { sm: 32, md: 44, lg: 56 }, ICON = { sm: 18, md: 24, lg: 30 };
let cur = null, toast = null, toastT = 0;
function off(b) {
  b.classList.remove("speaking"); b.setAttribute("aria-pressed", "false"); b.removeAttribute("aria-busy");
  if (b._spkLabel) b.setAttribute("aria-label", b._spkLabel);
  if (cur === b) cur = null;
}
/* thông báo nổi chung "chưa có giọng" (vùng role=status, tự tắt sau 4 s) */
export function noVoiceNote(msg) {
  if (!toast) { toast = document.createElement("div"); toast.className = "spk-toast"; toast.setAttribute("role", "status"); document.body.append(toast); }
  toast.textContent = msg || T().none; toast.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("on"), 4000);
}
function press(btn, text, lang, o) {
  if (cur === btn) { stopSpeak(); off(btn); return true; }   // bấm lại = dừng
  if (cur) off(cur);
  btn.classList.add("speaking"); btn.setAttribute("aria-pressed", "true"); btn.setAttribute("aria-busy", "true"); cur = btn;
  if (btn._spkLabel) btn.setAttribute("aria-label", T().stop);
  const miss = () => { off(btn); o.onNoVoice ? o.onNoVoice(btn) : noVoiceNote(); };
  const ok = speakBest(text, lang, { rate: o.rate, onstart: o.onstart, onNoVoice: miss, onend: () => { if (cur === btn) off(btn); o.onend && o.onend(); } });
  if (!ok) miss();
  return ok;
}
export function bindSpeak(btn, getText, lang, opts) {
  const o = opts || {}, h = (e) => {
    const tx = typeof getText === "function" ? getText() : getText;
    if (tx) press(btn, tx, typeof lang === "function" ? lang() : lang, o);
  };
  if (!btn.hasAttribute("aria-pressed")) btn.setAttribute("aria-pressed", "false");
  btn.classList.add("spk-on");   // nút có sẵn gắn bằng bindSpeak: css/speak-btn.css tô trạng thái .speaking chung (vòng sáng + loa nhấp nháy)
  btn.addEventListener("click", h);
  warmup();
  return () => { btn.removeEventListener("click", h); if (cur === btn) { stopSpeak(); off(btn); } };
}
export function speakBtn(text, lang, opts) {
  const o = opts || {}, sz = SIZE[o.size] ? o.size : "md", b = document.createElement("button");
  b.type = "button"; b.className = "spk-btn spk-" + sz + (o.cls ? " " + o.cls : "");
  b._spkLabel = o.label || T().play; b.setAttribute("aria-label", b._spkLabel); b.title = b._spkLabel;
  b.append(icon("speaker", ICON[sz]));
  bindSpeak(b, text, lang, o);
  return b;
}
