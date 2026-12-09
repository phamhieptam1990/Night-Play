/* Khung phát bài + kiểm tra chương: thanh tiến độ, nút ←, chạy lần lượt các bước, rồi màn kết quả.
   Bước = (c) => phần tử; bước gọi c.done(true|false|số 0..100|null) khi xong (null = không tính điểm). */
import { el, guide } from "./parts.js";
import { itemSteps } from "./steps.js";
import { loc } from "./data.js";
import { vocabSteps } from "./lesson-vocab.js";
import { grammarSteps } from "./lesson-grammar.js";
import { listenSteps } from "./lesson-listen.js";
import { aiSteps } from "./lesson-ai.js";
import { taskSteps } from "./lesson-task.js";
import { showResult } from "./result.js";
const BUILD = { vocab: vocabSteps, grammar: grammarSteps, listen: listenSteps, ai: aiSteps, task: taskSteps };
const toScore = (r) => (r === true ? 100 : r === false ? 0 : typeof r === "number" ? r : null);
/* o: {host, unit, lesson|null (null = kiểm tra chương), lang, t, ui, kid, onExit, onRetry, onNext(null nếu hết), pass} */
export function play(o) {
  const { host, t, ui, lang, kid } = o,
    L = o.lesson,
    steps = L ? (BUILD[L.type] || (() => []))(L, { t, ui, lang, kid }) : itemSteps(o.unit.test.items),
    root = el("div", "cs-play" + (kid ? " kid" : "")),
    top = el("div", "cs-ptop"),
    back = el("button", "cs-back"),
    bar = el("div", "cs-bar"),
    fill = el("i"),
    stage = el("div", "cs-stage"),
    scores = [];
  back.type = "button";
  back.textContent = "←";
  back.setAttribute("aria-label", t("c.back"));
  back.onclick = o.onBack || o.onExit;
  bar.append(fill);
  bar.setAttribute("role", "progressbar");
  const ttl = el("b", "cs-ptitle", L ? loc(L.title, ui) : t("c.unitTest"));
  top.append(back, bar, ttl);
  root.append(top);
  const g = kid ? guide(t(L ? "c.guideLesson" : "c.guideTest")) : null;
  if (g) root.append(g);
  root.append(stage);
  host.replaceChildren(root);
  let i = 0;
  const go = () => {
    fill.style.width = Math.round((i / Math.max(1, steps.length)) * 100) + "%";
    bar.setAttribute("aria-valuenow", String(Math.round((i / Math.max(1, steps.length)) * 100)));
    if (i >= steps.length) return finish();
    const c = {
      t, ui, lang, kid, host, onExit: o.onExit,
      last: i === steps.length - 1,
      n: i,
      total: steps.length,
      guide: g,
      done: (r) => {
        if (c.used) return;
        c.used = true;
        const s = toScore(r);
        if (s != null) scores.push(s);
        if (g && s != null) g.say(t(s >= 60 ? "c.cheerOk" : "c.cheerNo"));
        i++;
        go();
      },
    };
    stage.replaceChildren(steps[i](c));
    stage.scrollTop = 0;
    window.scrollTo(0, 0);
  };
  const finish = () => {
    const score = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 100;
    showResult({ root, stage, top, score, o });
  };
  if (!steps.length) return finish();
  go();
}
