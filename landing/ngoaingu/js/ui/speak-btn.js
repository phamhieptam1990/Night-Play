/* Nút loa DÙNG CHUNG: speakBtn(text, lang, opts) tạo nút; bindSpeak(btn, getText, lang, opts) gắn vào nút có sẵn (giữ nguyên giao diện nút). Kiểu: css/speak-btn.css (tự nạp).
   Bấm → .speaking ngay; nếu phải chờ clip máy chủ >250 ms thì .loading (spinner) tới khi có tiếng → .speaking; đọc bằng speakBest (giọng thật nếu có, không thì giọng máy); trong lúc đọc nút có .speaking + aria-pressed/aria-busy = true; bấm lại = dừng;
   bấm nút khác thì nút trước tắt ngay. opts: size "sm"(32)|"md"(44)|"lg"(56), rate, label, cls, onNoVoice(btn) (mặc định báo "chưa có giọng" bằng thông báo nổi chung),
   onstart, onend. Trả về nút (speakBtn) / bỏ gắn (bindSpeak). */
import { icon } from "../icons.js";
import { speakBest, stopSpeak, warmup, voiceKind } from "../learn/speak-best.js";
if (!document.querySelector("link[data-spk-btn]")) {
  for (const f of ["speak-btn", "speak-real"]) {   // speak-real.css: hiệu ứng riêng cho giọng thật (giọng máy giữ kiểu chung của speak-btn.css)
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = new URL("../../css/" + f + ".css", import.meta.url).href; if (f === "speak-btn") l.dataset.spkBtn = "";
    document.head.append(l);
  }
}
const en = () => /^en/i.test(document.documentElement.lang || "vi");
const T = () => (en() ? { play: "Listen", stop: "Stop listening", none: "This device has no voice for this language yet. You can still practice by typing." }
  : { play: "Nghe", stop: "Dừng nghe", none: "Máy chưa có giọng đọc cho tiếng này. Bạn vẫn luyện được bằng cách gõ." });
const SIZE = { sm: 32, md: 44, lg: 56 }, ICON = { sm: 18, md: 24, lg: 30 };
let cur = null, toast = null, toastT = 0;
function off(b) {
  clearTimeout(b._spkT); if (b._spkPos) { b.style.position = ""; b._spkPos = 0; } b.classList.remove("speaking", "loading"); delete b.dataset.voice; b.setAttribute("aria-pressed", "false"); b.removeAttribute("aria-busy");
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
  /* bấm → .speaking NGAY (cùng frame, mọi đường); chỉ khi speakBest báo CHỜ clip (onloading) mà sau 250 ms vẫn chưa có tiếng → đổi sang .loading (spinner), onstart → .speaking; 6 s không onstart vẫn .speaking */
  let started = false, wT = 0;
  const live = () => cur === btn, go = () => { if (!live()) return; started = true; clearTimeout(btn._spkT); clearTimeout(wT); btn.classList.remove("loading"); btn.removeAttribute("aria-busy"); btn.classList.add("speaking"); btn.setAttribute("aria-pressed", "true"); };
  btn.classList.remove("loading"); cur = btn; started = false; go(); started = false;
  const wait = () => {
    clearTimeout(wT);
    wT = setTimeout(() => {
      if (!live() || started) return;
      if (getComputedStyle(btn).position === "static") { btn.style.position = "relative"; btn._spkPos = 1; }   // vòng quay ::after cần nút làm gốc toạ độ
      btn.classList.remove("speaking"); btn.classList.add("loading"); btn.setAttribute("aria-pressed", "false"); btn.setAttribute("aria-busy", "true");
    }, 250);
  };
  btn._spkT = setTimeout(go, 6000);
  if (btn._spkLabel) btn.setAttribute("aria-label", T().stop);
  const miss = () => { clearTimeout(wT); off(btn); o.onNoVoice ? o.onNoVoice(btn) : noVoiceNote(); };
  const ok = speakBest(text, lang, { rate: o.rate, onstart: () => { btn.dataset.voice = voiceKind(); go(); o.onstart && o.onstart(); }, onloading: wait, onNoVoice: miss, onend: () => { clearTimeout(wT); if (cur === btn) off(btn); o.onend && o.onend(); } });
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
  warmup(typeof lang === "string" ? lang : undefined);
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
