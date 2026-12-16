/* Trang Kiểm tra trình độ (/ngoaingu/kiem-tra-trinh-do/, /en/ngoaingu/placement-test/): giới thiệu → 36 câu (dễ→khó, dừng sớm khi sai 4 liên tiếp cùng cấp) → kết quả → xem lại.
   Logic chấm: js/place/p-logic.js. Dữ liệu: data/practice/en/placement.json. Lưu: ng-placement-v1. "Bắt đầu từ cấp này" ghi ng-course-pos rồi mở trang Học. */
import { tr } from "./place/p-i18n.js";
import { el } from "./place/p-ui.js";
import { createRun, record, isDone, summarize } from "./place/p-logic.js";
import { introView, questionView } from "./place/p-views.js";
import { resultView, reviewView } from "./place/p-result.js";
import * as Store from "./place/p-store.js";
import * as A from "./listen/l-audio.js";
const ui = document.body.getAttribute("data-lang") === "en" ? "en" : "vi", t = tr(ui), root = document.getElementById("placeApp");
const HUB = ui === "en" ? "/en/ngoaingu/learn/" : "/ngoaingu/hoc/";
let items = null, run = null, sum = null;
const load = () => fetch("/ngoaingu/data/practice/en/placement.json").then((r) => (r.ok ? r.json() : null)).catch(() => null);
function show(v) {
  A.stop();
  const body = el("div", "pc-body"), act = el("div", "pc-act");
  body.append(v.node); act.append(...v.acts);
  act.classList.toggle("three", v.acts.length > 2);
  root.replaceChildren(body, act);
  window.scrollTo(0, 0); body.scrollTop = 0;
}
function intro() {
  const last = Store.load();
  show(introView({ t, hubPath: HUB, last, onStart: start, onLast: () => fromSaved(last) }));
}
const lvOf = () => Object.fromEntries(["A1", "A2", "B1", "B2"].map((l) => [l, { asked: 0, right: 0 }]));
function fromSaved(last) {   /* kết quả đã lưu: không có chi tiết từng cấp/đáp án → chỉ hiện cấp + kỹ năng */
  sum = { level: last.level, belowA1: false, perLevel: lvOf(), skills: last.skills, stopped: false, answered: 0, total: 0, saved: true };
  run = null; result();
}
async function start() {
  if (!items) { root.replaceChildren(el("p", "pc-load", t("loading"))); items = await load(); }
  if (!items || !items.length) { items = null; const b = el("button", "pc-b pri", t("retry"));
    b.type = "button"; b.onclick = start;
    root.replaceChildren(el("p", "pc-load", t("loadErr")), b); return; }
  run = createRun(items); ask();
}
function ask() {
  if (isDone(run)) { sum = summarize(run); Store.save(sum); return result(); }
  show(questionView({ t, ui, run, onQuit: intro, onAnswer: (ch) => { record(run, ch); ask(); } }));
}
function result() {
  show(resultView({ t, sum, onStart: () => { Store.setCoursePos(sum.level); location.href = HUB; }, onAgain: intro, onReview: () => review() }));
}
function review() {
  if (!run) return result();
  show(reviewView({ t, ui, run, onBack: result }));
}
intro();
