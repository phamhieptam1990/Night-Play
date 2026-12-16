/* Vỏ màn bài đọc: đọc (bấm từ → popup nghĩa, đồng hồ WPM tuỳ chọn) → làm bài → kết quả. Thanh nút ở đáy (vùng ngón cái). lessonEl(L, {ui, t, next, toList}) → phần tử. */
import { el, btn, svg } from "../listen/l-ui.js";
import { topicName } from "./r-i18n.js";
import { renderText } from "./r-text.js";
import { showWord } from "./r-pop.js";
import { quizView } from "./r-quiz.js";
import * as Store from "../listen/l-store.js";
const KEY = "ng-read-wpm", fmt = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
const nWords = (L) => L.text.reduce((a, p) => a + p.t.split(/\s+/).filter(Boolean).length, 0);
export const wordCount = nWords;
export function lessonEl(L, o) {
  const { t, ui } = o, root = el("div", "lp-les"), body = el("div", "lp-body"), act = el("div", "lp-act"), tm = { on: false, t0: 0, id: 0 };
  root.append(body, act);
  try { tm.on = localStorage.getItem(KEY) === "1"; } catch (e) {}
  const c = { L, t, ui, hasNext: !!o.next, nextLesson: o.next, toList: o.toList, wpm: 0,
    save: (p) => { const old = Store.get(L.id) || {}; if (p.score != null) p.score = Math.max(old.score || 0, p.score); if (p.wpm != null && old.wpm) p.wpm = Math.max(old.wpm, p.wpm); Store.put(L.id, p); },
    setActs: (a) => act.replaceChildren(...a),
    go: (v) => {
      clearInterval(tm.id);
      const r = (v === "quiz" ? quizView : readView)(c);
      body.replaceChildren(r.node); act.replaceChildren(...r.acts);
      root.dataset.view = v; window.scrollTo(0, 0);
      const p = root.closest(".m-fs-body"); if (p) p.scrollTop = 0;
    } };
  c.passage = () => { const r = renderText(L, { t, onWord }); return r.node; };
  let live = null;
  function onWord(word, span, gloss) {
    if (span) span.classList.add("rd-on");
    showWord(word, gloss, { L, t, ui, onSave: () => live && live.refresh(), onClose: () => span && span.classList.remove("rd-on") });
  }
  function readView() {
    const root2 = el("div", "lp-view rd-view"), card = el("section", "lp-card rd-card"), meta = el("p", "lp-meta"), hint = el("p", "rd-hint", t("tapHint"));
    meta.append(el("span", "lp-chip", L.level), el("span", "", topicName(L.topic, ui)), el("span", "", t("words", { n: nWords(L) })));
    live = renderText(L, { t, onWord });
    card.append(meta, hint, live.node);
    root2.append(card);
    const tb = btn("lp-b sec rd-tm", "", ""), go = btn("lp-b pri", "check", t("startQuiz"));
    const paint = () => {
      const s = tm.on ? Math.floor((Date.now() - tm.t0) / 1000) : 0;
      tb.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">'
        + '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>';
      tb.append(el("span", "", tm.on ? fmt(s) : t("timeOn")));
      tb.setAttribute("aria-pressed", String(tm.on));
      tb.setAttribute("aria-label", t("timeAria", { s: t(tm.on ? "on" : "off") }) + (tm.on ? ", " + fmt(s) : ""));
    };
    const flip = (v) => { tm.on = v; tm.t0 = Date.now(); try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) {} clearInterval(tm.id); if (v) tm.id = setInterval(paint, 1000); paint(); };
    tb.onclick = () => flip(!tm.on);
    go.onclick = () => {
      const s = (Date.now() - tm.t0) / 1000;
      c.wpm = tm.on && s >= 5 ? Math.round(nWords(L) / (s / 60)) : 0;
      c.go("quiz");
    };
    flip(tm.on);
    return { node: root2, acts: [tb, go] };
  }
  c.go("read");
  return root;
}
