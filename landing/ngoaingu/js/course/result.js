/* Màn kết quả bài/kiểm tra chương: vòng điểm, sao, XP, nút tiếp. Ghi tiến độ vào store. */
import { el, guide } from "./parts.js";
import { ring, stars, confetti } from "../learn/ui-parts.js";
import { starsOf } from "../learn/progress.js";
import * as Store from "./store.js";
export function showResult({ root, stage, top, score, o }) {
  const { t, kid } = o,
    isTest = !o.lesson,
    pass = Store.passOf(o.unit),
    passed = isTest ? score >= pass : true;
  let gain = 0;
  if (isTest) gain = Store.markTest(o.unit.id, score, pass).gain;
  else gain = Store.markLesson(o.lesson.id, score).gain;
  top.querySelector(".cs-bar i").style.width = "100%";
  root.querySelector(".cs-guide") && root.querySelector(".cs-guide").remove();
  const w = el("div", "cs-result" + (passed ? " ok" : " no"));
  w.append(ring(score, "/100"), stars(starsOf(score), true));
  w.append(el("h2", "", t(isTest ? (passed ? "c.testPass" : "c.testFail") : score >= 60 ? "c.lessonGood" : "c.lessonDone")));
  w.append(el("p", "cs-rsub", isTest ? t(passed ? "c.testPassSub" : "c.testFailSub", { p: pass }) : t("c.lessonSub")));
  if (gain) w.append(el("p", "cs-xp", "+" + gain + " XP"));
  if (kid) w.append(guide(t(passed ? "c.cheerOk" : "c.cheerNo")));
  const acts = el("div", "cs-actions"),
    mk = (txt, fn, cls) => {
      const b = el("button", "ng-btn " + (cls || ""), txt);
      b.type = "button";
      b.onclick = fn;
      acts.append(b);
    };
  const nx = passed && o.next ? o.next() : null;   // o.next() tính SAU khi đã ghi điểm: hàm đi tới bước kế hoặc null
  if (nx) mk(t("c.nextStep"), nx, "go");
  if (!passed || (!isTest && score < 60)) mk(t("c.retry"), o.onRetry, nx ? "" : "go");
  mk(t("c.toUnit"), o.onExit, nx || !passed ? "" : "go");
  w.append(acts);
  stage.replaceChildren(w);
  if (score >= 90 && passed) confetti(root);
}
