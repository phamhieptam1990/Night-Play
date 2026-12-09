/* Bài ngữ pháp: một màn quy tắc + ví dụ (nghe được) rồi bài tập. */
import { el, speakBtn } from "./parts.js";
import { info, itemSteps } from "./steps.js";
import { loc } from "./data.js";
import { reviewButton } from "../vocab/add-review.js";
export function grammarSteps(L, ctx) {
  const { ui, lang, t } = ctx;
  const rule = (c) => {
    const w = el("div", "cs-rule"),
      ex = el("ul", "cs-examples");
    w.append(el("h3", "", loc(L.point, ui)), el("p", "cs-ruletxt", loc(L.rule, ui)));
    (L.examples || []).forEach((e) => {
      const li = el("li", "");
      const tx = el("div", "cs-extxt");
      tx.append(el("b", "", e.t), el("span", "", e.vi && ui === "vi" ? e.vi : ""));
      tx.firstChild.lang = lang;
      li.append(tx, speakBtn(e.t, lang, t, "inline"));
      if (e.vi) li.append(reviewButton({ lang, front: e.t, back: e.vi, source: "grammar", ui }, "ar-sm"));   // "+ Ôn tập" câu ví dụ
      ex.append(li);
    });
    w.append(ex);
    return info(c, [w], t("c.startQuiz"));
  };
  return [rule].concat(itemSteps(L.quiz));
}
