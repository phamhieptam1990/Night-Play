/* Bài đọc có thể bấm từ: tách đoạn thành từng từ (cụm trong gloss giữ nguyên một khối), tô nhạt từ khó của bài, gạch chân từ đã lưu sổ.
   Bàn phím: khung chữ tabindex=0, mũi tên trái/phải chọn từ, Enter/Space mở nghĩa. renderText(L, {t, onWord(word, span)}) → { node, refresh() }. */
import { el } from "../listen/l-ui.js";
import * as NB from "../vocab/notebook.js";
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const WORD = "[A-Za-z]+(?:['’][A-Za-z]+)*";
export function savedSet() {
  try { return new Set(NB.list().filter((x) => x.lang === "en").map((x) => String(x.w).toLowerCase())); } catch (e) { return new Set(); }
}
export const isSaved = (set, w) => set.has(w) || set.has(w.replace(/(es|s)$/, "")) || set.has(w.replace(/ed$/, "")) || set.has(w.replace(/ing$/, ""));
export function renderText(L, o) {
  const keys = Object.keys(L.gloss || {}), low = {};
  keys.forEach((k) => { low[k.toLowerCase()] = k; });
  const phr = keys.filter((k) => /\s/.test(k)).sort((a, b) => b.length - a.length).map(esc);
  const re = new RegExp((phr.length ? "\\b(?:" + phr.join("|") + ")\\b|" : "") + WORD, "gi");
  const box = el("div", "rd-text"), words = [];
  let cur = -1, sv = savedSet();
  box.tabIndex = 0;
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", o.t("textLabel"));
  box.lang = "en";
  L.text.forEach((para) => {
    const p = el("p", "rd-p"), s = para.t;
    let at = 0, m;
    re.lastIndex = 0;
    while ((m = re.exec(s))) {
      if (m.index > at) p.append(document.createTextNode(s.slice(at, m.index)));
      const w = el("span", "rd-w", m[0]), lw = m[0].toLowerCase().replace(/’/g, "'");
      w.dataset.w = lw;
      if (low[lw]) { w.classList.add("rd-g"); w.dataset.g = low[lw]; }
      words.push(w); p.append(w);
      at = m.index + m[0].length;
    }
    if (at < s.length) p.append(document.createTextNode(s.slice(at)));
    box.append(p);
  });
  function refresh() {
    sv = savedSet();
    words.forEach((w) => w.classList.toggle("rd-s", isSaved(sv, w.dataset.w)));
  }
  const mark = (i) => {
    if (cur >= 0 && words[cur]) words[cur].classList.remove("rd-cur");
    cur = i;
    if (words[i]) { words[i].classList.add("rd-cur"); words[i].scrollIntoView({ block: "nearest" }); }
  };
  const open = (w) => o.onWord && o.onWord(w.dataset.w, w, w.dataset.g || "");
  box.addEventListener("click", (e) => {
    const w = e.target.closest(".rd-w");
    if (w) { mark(words.indexOf(w)); open(w); }
  });
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); mark(Math.max(0, Math.min(words.length - 1, (cur < 0 ? -1 : cur) + (e.key === "ArrowRight" ? 1 : -1)))); }
    else if ((e.key === "Enter" || e.key === " ") && words[cur]) { e.preventDefault(); open(words[cur]); }
  });
  refresh();
  return { node: box, refresh, wordCount: words.length };
}
