/* Popup nghĩa của từ trong bài đọc (sheet đáy, js/vocab/more-pop.js): nghĩa Việt từ gloss của bài trước, thiếu thì tra từ điển (js/vocab/dict.js);
   nút nghe từ (nút loa chung js/ui/speak-btn.js) và lưu / bỏ lưu sổ từ (js/vocab/notebook.js). showWord(word, gloss, {L, t, ui, onSave, onClose}) */
import { el, svg } from "../listen/l-ui.js";
import { openPop } from "../vocab/more-pop.js";
import { lookup } from "../vocab/dict.js";
import * as NB from "../vocab/notebook.js";
import { bindSpeak } from "../ui/speak-btn.js";
const SPK = '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>';
const STAR = (on) => '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"' + (on ? ' fill="currentColor"' : "") + "/>";
const ic = (p) => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
export function showWord(word, gloss, o) {
  const { L, t } = o, box = el("div", "rd-pop"), top = el("div", "rd-ptop"), hw = el("b", "rd-pw", gloss || word), ipa = el("span", "rd-pi"), pos = el("span", "rd-pos");
  const hear = el("button", "lp-ic rd-hear"), mean = el("p", "rd-pm", t("loading")), ex = el("p", "rd-pe"), sv = el("button", "lp-b pri rd-save");
  hear.type = "button"; sv.type = "button";
  hear.setAttribute("aria-label", t("hear") + ": " + (gloss || word));
  hear.innerHTML = ic(SPK);
  bindSpeak(hear, gloss || word, "en", { rate: 0.8 });
  hw.lang = "en"; ex.lang = "en";
  const vi = gloss ? L.gloss[gloss] : "";
  let entry = { lang: "en", w: (gloss || word).toLowerCase(), r: "", pos: "", vi: vi || "", ex: "" }, found = false;
  const paintSave = () => {
    const on = NB.has(entry);
    sv.setAttribute("aria-pressed", String(on));
    sv.innerHTML = ic(STAR(on)) + "<span>" + (on ? "✓ " + t("saved") : t("save")) + "</span>";
  };
  const paintMean = () => {
    mean.textContent = entry.vi || t("noMean");
    mean.classList.toggle("rd-none", !entry.vi);
    ipa.textContent = entry.r ? "/" + entry.r.replace(/^\/|\/$/g, "") + "/" : "";
    pos.textContent = entry.pos || "";
    pos.hidden = !entry.pos;
    ex.textContent = entry.ex ? t("example") + ": " + entry.ex : "";
    ex.hidden = !entry.ex;
  };
  sv.onclick = () => { NB.toggle(entry); paintSave(); o.onSave && o.onSave(); };
  top.append(hw, hear);
  const sub = el("p", "rd-psub");
  sub.append(ipa, pos);
  box.append(top, sub, mean, ex, sv);
  paintMean(); paintSave();
  const close = openPop(t("wordT"), box, null, o.onClose);
  lookup(gloss || word, "en").then((r) => {
    const e = r && r.list && r.list.find((x) => x.lang === "en");
    if (!e) return;
    found = true;
    entry = { lang: "en", w: e.w, r: e.r || "", pos: e.pos || "", vi: vi || e.vi || "", ex: e.ex || "" };
    paintMean(); paintSave();
  }).catch(() => { if (!found) paintMean(); });
  return close;
}
