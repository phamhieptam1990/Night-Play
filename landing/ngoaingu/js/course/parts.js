/* Thành phần nhỏ dùng chung trong Trung tâm: nút nghe (giọng đọc dùng chung site), bong bóng linh vật dẫn, chuẩn hoá đáp án. */
import { el, avatar } from "../learn/ui-parts.js";
import { speakBest } from "../learn/speak-best.js";
import { icon } from "../icons.js";
import { bindSpeak } from "../ui/speak-btn.js";
export { el };
export const sayLine = (text, lang, rate, onend) => {
  const ok = speakBest(text, lang, { rate: rate || 0.9, onend });   // giọng thật (clip sinh sẵn / máy chủ) trước, giọng máy chỉ khi không có
  if (!ok && onend) onend();
  return ok;
};
export function speakBtn(text, lang, t, cls, rate, label) {
  const b = el("button", "cs-say" + (cls ? " " + cls : ""));
  b.type = "button";
  b.append(icon("speaker", 22));
  b.setAttribute("aria-label", label ? t("c.hear") + ": " + label : t("c.hear"));
  if (label) b.append(el("span", "", label));
  b.addEventListener("click", (e) => e.stopPropagation());
  bindSpeak(b, text, lang, { rate: rate || 0.9, onNoVoice: () => b.parentElement && flash(b.parentElement, t("c.noVoice")) });
  return b;
}
export function flash(host, msg) {
  const old = host.querySelector(".cs-flash");
  if (old) old.remove();
  const n = el("p", "cs-flash", msg);
  n.setAttribute("role", "status");
  host.appendChild(n);
  setTimeout(() => n.remove(), 3500);
}
/* linh vật dẫn + bong bóng (chế độ trẻ em) */
export function guide(text) {
  const g = el("div", "cs-guide"),
    b = el("p", "cs-bubble", text);
  g.append(avatar(), b);
  g.say = (s) => (b.textContent = s);
  return g;
}
export const norm = (s, lang) => {
  let x = String(s == null ? "" : s)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[.,!?;:"“”‘’'。、！？，…]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (lang === "ja" || lang === "ko") x = x.replace(/\s+/g, "");
  return x;
};
export const shuffle = (a) => {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};
export const wordsOf = (s, lang) => (lang === "ja" || lang === "ko" ? Array.from(String(s).replace(/\s+/g, "")) : String(s).split(/\s+/).filter(Boolean));
export function lockIcon() {
  const s = el("span", "cs-lockic");
  s.setAttribute("aria-hidden", "true");
  s.innerHTML =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
    '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  return s;
}
