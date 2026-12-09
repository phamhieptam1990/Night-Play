/* Bài nhiệm vụ nói/viết: nói qua micro (Web Speech) hoặc gõ chữ, chấm bằng luật scoring.js so với câu mẫu, rồi hiện câu mẫu + tiêu chí. */
import { el, speakBtn, flash } from "./parts.js";
import { loc } from "./data.js";
import * as Speech from "../learn/speech.js";
import { score as scoreOf } from "../learn/scoring.js";
import { diff } from "../learn/ui-parts.js";
import { icon } from "../icons.js";
import { iwButton } from "./lesson-task-iw.js";
/* mục tiêu độ dài lấy từ đề (bản tiếng Anh): "600-700 characters" | "about 250 words" | "up to 50 characters" → {min,max,about?} hoặc null */
export function targetOf(L) {
  const x = String((L.prompt && L.prompt.en) || "").replace(/(\d),(\d{3})/g, "$1$2");
  let m = /(\d{2,4})\s*[–-]\s*(\d{2,4})\s*(word|character)/i.exec(x);
  if (m) return { min: +m[1], max: +m[2] };
  m = /about (\d{2,4}) (word|character)/i.exec(x);
  if (m) return { min: Math.round(+m[1] * 0.9), max: Math.round(+m[1] * 1.1), about: +m[1] };
  m = /up to (\d{2,4}) (word|character)/i.exec(x);
  return m ? { max: +m[1] } : null;
}
/* en đếm từ; ja/ko đếm ký tự (không tính khoảng trắng/xuống dòng) */
export const countOf = (txt, lang) => (lang === "en" ? (txt.trim().match(/\S+/g) || []).length : txt.replace(/\s/g, "").length);
export function taskSteps(L, ctx) {
  const { ui, lang, t } = ctx,
    model = (L.model && L.model.t) || "",
    speak = L.kind !== "write" && Speech.canListen();
  const screen = (c) => {
    const w = el("div", "cs-task"),
      res = el("div", "cs-tres"),
      foot = el("div", "cs-foot");
    let best = -1,
      stopFn = null,
      busy = false;
    w.append(el("h2", "cs-ttl", loc(L.title, ui)), el("p", "cs-prompt", loc(L.prompt, ui)));
    const mw = el("div", "cs-model");
    mw.append(el("small", "", t("model")), el("p", "", model));
    mw.children[1].lang = lang;
    if (L.model && L.model.vi && ui === "vi") mw.append(el("span", "", L.model.vi));
    mw.append(speakBtn(model, lang, t, "inline"));
    const input = el("div", "cs-input-wrap");
    const show = (said, mode) => {
      const r = scoreOf(said, { a: model }, lang, mode);
      best = Math.max(best, r.best || 0);
      res.replaceChildren();
      res.append(el("b", "cs-tscore", t("c.taskScore", { n: r.best || 0 })));
      if (said) {
        res.append(el("small", "", t("youSaid")), diff(model, said, lang));
      }
      const ul = el("ul", "ng-tips");
      (r.tips || []).forEach((x) => ul.append(el("li", "", t("tip." + x.code, x))));
      res.append(ul);
      fin.disabled = false;
    };
    const fin = el("button", "ng-btn go cs-check", t("c.finish"));
    fin.type = "button";
    fin.disabled = true;
    fin.onclick = () => c.done(Math.max(60, best));   // đã thử là qua; điểm hiển thị tối thiểu 60 để không chặn người học
    foot.append(fin);
    if (speak) {
      const mic = el("button", "cs-mic"),
        hint = el("p", "cs-note", t("c.taskSpeakHint"));
      mic.type = "button";
      mic.append(icon("mic", 30));
      mic.setAttribute("aria-label", t("mic"));
      mic.onclick = () => {
        if (busy) return stopFn && stopFn();
        busy = true;
        mic.classList.add("on");
        hint.textContent = t("listening");
        stopFn = Speech.listen(lang, {
          onText: (txt) => show(txt, "voice"),
          onError: (code) => {
            hint.textContent = t(code === "denied" ? "micDenied" : code === "nospeech" ? "nospeech" : "noMic");
            if (code === "unsupported") flash(w, t("noMic"));
          },
          onEnd: () => ((busy = false), mic.classList.remove("on"), hint.textContent === t("listening") && (hint.textContent = t("c.taskSpeakHint"))),
        });
      };
      input.append(mic, hint);
    } else {
      const ta = el("textarea", "ng-input cs-ta");
      ta.rows = L.kind === "write" ? 6 : 3;
      ta.lang = lang;
      ta.placeholder = t("c.typeAnswer");
      ta.setAttribute("aria-label", t("c.typeAnswer"));
      const sub = el("button", "ng-btn go", t("c.submit"));
      sub.type = "button";
      sub.onclick = () => ta.value.trim() && show(ta.value, "type");
      input.append(ta);
      if (L.kind === "write") {
        const tg = targetOf(L),
          cnt = el("small", "cs-count"),
          unit = t(lang === "en" ? "c.words" : "c.chars"),
          upd = () => {
            const n = countOf(ta.value, lang);
            cnt.textContent = n + (tg ? " / " + (tg.about ? "~" + tg.about : tg.min ? tg.min + "–" + tg.max : "≤ " + tg.max) : "") + " " + unit;
            cnt.classList.toggle("over", !!tg && n > tg.max);
            ta.style.height = "auto";
            ta.style.height = ta.scrollHeight + "px";
          };
        ta.addEventListener("input", upd);
        upd();
        input.append(cnt);
      }
      input.append(sub);
    }
    w.append(mw, input, res);
    if ((L.rubric || []).length) {
      const r = el("ul", "cs-rubric");
      L.rubric.forEach((x) => r.append(el("li", "", loc(x, ui))));
      w.append(el("small", "cs-lab", t("c.aiRubric")), r);
    }
    const iw = iwButton(L, ctx, c);
    if (iw) w.append(iw);
    w.append(foot);
    return w;
  };
  return [screen];
}
