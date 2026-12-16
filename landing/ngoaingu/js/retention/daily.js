/* Nội dung mới đều đặn: "Từ của ngày" và "Tình huống của tuần". Gắn: mountDailyWord(el,{lang,t,ui}), mountWeeklySit(el,{lang,t,ui}).
   lang = en|ja|ko (tiếng đang học), t(key,vars) = hàm dịch, ui = vi|en. Cần css/daily.css. */
import { loadWords, wordOfDay, loadSits, sitOfWeek } from "./daily-pick.js";
import { canSpeak } from "../learn/speech.js";
import { bindSpeak } from "../ui/speak-btn.js";
import * as NB from "../vocab/notebook.js";
import { h } from "./dom.js";
const HREF = {
  vocab: { vi: "/ngoaingu/tu-vung/", en: "/en/ngoaingu/vocab/" },
  sit: { vi: "/ngoaingu/tinh-huong/", en: "/en/ngoaingu/situations/" },
};
const LV = { A1: 1, A2: 2, B1: 3, B2: 4 };
const sitHash = (lang, id) => "#" + (lang === "en" ? "" : lang + "-") + id;
function cssOnce() {
  if (document.querySelector('link[href$="daily.css"]')) return;
  const l = h("link");
  l.rel = "stylesheet";
  l.href = "/ngoaingu/css/daily.css";
  document.head.appendChild(l);
}
const tt = (t, k, v) => (typeof t === "function" ? t(k, v) : k);
function btn(cls, label, fn) {
  const b = h("button", "dl-btn " + cls, label);
  b.type = "button";
  if (fn) b.addEventListener("click", fn);
  return b;
}
function link(cls, label, href) {
  const a = h("a", cls === "dl-cta" ? "btn sm dl-cta" : "dl-btn " + cls, label);
  a.href = href;
  return a;
}
function card(el, kind, title, tag) {
  cssOnce();
  const c = h("article", "dl-card dl-" + kind);
  c.append(h("p", "dl-tag", tag), h("h3", "dl-h", title));
  el.replaceChildren(c);
  return c;
}
export async function mountDailyWord(el, { lang = "en", t, ui = "vi" } = {}) {
  if (!el) return;
  let w;
  try {
    w = wordOfDay(await loadWords(lang), lang);
  } catch (e) {
    return;
  }
  if (!w) return;
  const c = card(el, "word", tt(t, "daily.wordTitle"), new Date().toLocaleDateString(ui === "vi" ? "vi-VN" : "en-US", { weekday: "long", day: "numeric", month: "numeric" }));
  const head = h("div", "dl-wordrow"),
    big = h("span", "dl-word", w.w);
  big.lang = lang;
  head.append(big);
  if (w.r) head.append(h("span", "dl-read", w.r));
  const meaning = ui === "vi" ? w.vi : lang === "en" ? (w.en && w.en !== w.w ? w.en : w.pos) : w.en;   /* en học en: nghĩa tiếng Anh, thiếu thì loại từ */
  c.append(head, h("p", "dl-mean", meaning));
  if (w.ex && lang === "en") c.append(h("p", "dl-ex", w.ex));
  const row = h("div", "dl-actions");
  if (canSpeak()) { const lb = btn("dl-listen", tt(t, "daily.listen"), () => {}); bindSpeak(lb, w.w, lang); row.append(lb); }
  const entry = { lang, w: w.w, r: w.r, pos: w.pos, gloss: w.en, vi: w.vi, ex: w.ex };
  const save = btn("dl-save", "");
  const paint = () => {
    const on = NB.has(entry);
    save.textContent = on ? tt(t, "daily.saved") : tt(t, "daily.save");
    save.classList.toggle("on", on);
    save.setAttribute("aria-pressed", String(on));
  };
  save.addEventListener("click", () => {
    NB.toggle(entry);
    paint();
  });
  paint();
  row.append(save, link("dl-more", tt(t, "daily.vocabLink"), HREF.vocab[ui]));
  c.append(row);
}
const readBest = (lang, id) => {
  try {
    const r = ((JSON.parse(localStorage.getItem("ng-sit") || "{}")[lang] || {})[id]) || null;
    return r && r.best > 0 ? Math.round(r.best) : 0;
  } catch (e) {
    return 0;
  }
};
export async function mountWeeklySit(el, { lang = "en", t, ui = "vi" } = {}) {
  if (!el) return;
  let s;
  try {
    s = sitOfWeek(await loadSits(lang), lang);
  } catch (e) {
    return;
  }
  if (!s) return;
  const c = card(el, "sit", ui === "vi" ? s.t : s.te, tt(t, "daily.sitTitle"));
  c.append(h("p", "dl-mean", ui === "vi" ? s.st : s.ste));
  const meta = h("div", "dl-meta");
  meta.append(h("span", "dl-chip", tt(t, "st.topic." + s.ic)), h("span", "dl-chip lv" + (LV[s.lv] || 1), s.lv));
  const best = readBest(lang, s.id);
  meta.append(h("span", "dl-chip " + (best ? "best" : "new"), best ? tt(t, "daily.best", { n: best }) : tt(t, "daily.notYet")));
  const row = h("div", "dl-actions");
  row.append(link("dl-cta", tt(t, "daily.practice"), HREF.sit[ui] + sitHash(lang, s.id)));
  c.append(meta, row);
}
