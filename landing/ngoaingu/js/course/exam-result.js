/* Kết quả thi cuối cấp: điểm 4 kỹ năng, đạt/chưa đạt, mã chứng chỉ + liên kết; đang chờ chấm (pending) có nút chấm lại. */
import { el } from "./parts.js";
import { ring, confetti } from "../learn/ui-parts.js";
import { certUrl, saveCert, regrade } from "./exam-api.js";
import { icon } from "../icons.js";
const SK = ["listening", "reading", "writing", "speaking"];
export function showResult(host, X, d) {
  const { t, ui, lang, level } = X,
    w = el("div", "cs-result cs-exam-res " + (d.passed ? "ok" : "no"));
  w.append(ring(d.total, "/100"), el("h2", "", t(d.passed ? "exam.pass" : "exam.fail")));
  w.append(el("p", "cs-rsub", t(d.passed ? "exam.passSub" : "exam.failSub", { t: d.rule.total, s: d.rule.skill })));
  const ul = el("ul", "cs-exam-sk");
  SK.forEach((k) => {
    const v = d.scores[k],
      li = el("li", v < d.rule.skill ? "low" : ""),
      g = d.graded && d.graded[k];
    li.append(el("span", "", t("exam.s." + k)), el("b", "", String(v)));
    const bar = el("i", "cs-exam-bar");
    bar.style.setProperty("--p", v + "%");
    li.append(bar);
    if (g === "empty") li.append(el("small", "", t("exam.empty")));
    ul.append(li);
  });
  w.append(ul);
  if (d.wrong) w.append(el("p", "cs-note", t("exam.wrong", { a: (d.wrong.listening || []).length, b: (d.wrong.reading || []).length })));
  if (d.passed && d.cert) {
    saveCert(lang, level, d.cert.code);
    const b = el("div", "cs-exam-certbox");
    b.append(icon("trophy", 30), el("small", "", t(d.cert.again ? "exam.certAgain" : "exam.cert")), el("b", "cs-exam-code", d.cert.code));
    const a = el("a", "ng-btn go", t("exam.viewCert"));
    a.href = certUrl(ui, d.cert.code);
    b.append(a);
    w.append(b);
    try {
      confetti(w);
    } catch (e) {}
  } else if (!d.passed) {
    w.append(el("p", "cs-note", t(d.attemptsLeft > 0 ? "exam.left" : "exam.leftNone", { n: d.attemptsLeft })));
  }
  const back = el("button", "ng-btn cs-exam-back", t("exam.backHub"));
  back.type = "button";
  back.onclick = X.exit;
  w.append(back);
  host.replaceChildren(w);
}
export function showPending(host, X, attemptId) {
  const w = el("div", "cs-result cs-exam-res pend"),
    msg = el("p", "cs-note cs-exam-msg"),
    go = el("button", "ng-btn go", X.t("exam.regrade")),
    back = el("button", "ng-btn cs-exam-back", X.t("exam.backHub"));
  msg.setAttribute("role", "status");
  go.type = back.type = "button";
  back.onclick = X.exit;
  w.append(icon("clock", 40), el("h2", "", X.t("exam.pendTitle")), el("p", "cs-rsub", X.t("exam.pendSub")), msg, go, back);
  go.onclick = async () => {
    go.disabled = true;
    msg.textContent = X.t("exam.grading");
    const r = await regrade(attemptId);
    go.disabled = false;
    if (r.ok && !r.d.pending) return showResult(host, X, r.d);
    msg.textContent = X.t(r.ok || r.code === "grader_unavailable" ? "exam.stillPend" : r.code === "net" ? "exam.net" : r.code === "login" ? "exam.needLogin" : "exam.err");
  };
  host.replaceChildren(w);
}
