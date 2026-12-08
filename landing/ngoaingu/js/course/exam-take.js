/* Màn làm bài thi: đồng hồ theo expiresAt (thời gian từng đề), 4 phần (nghe, đọc, viết, nói) từng bước, bước cuối có tên (người lớn) rồi nộp. */
import { el } from "./parts.js";
import { section, answered } from "./exam-view.js";
const SECS = ["listening", "reading", "writing", "speaking"];
export function take(host, X, ex, onSubmit) {
  const { t } = X,
    S = ex.sections || {},
    A = { listening: {}, reading: {}, writing: {}, speaking: {} },
    root = el("div", "cs-play cs-exam-take" + (X.kid ? " kid" : "")),
    top = el("div", "cs-ptop"),
    back = el("button", "cs-back"),
    clock = el("b", "cs-exam-clock"),
    tabs = el("div", "cs-exam-tabs"),
    stage = el("div", "cs-stage"),
    foot = el("div", "cs-exam-foot"),
    nameBox = el("div", "cs-exam-name");
  let k = 0,
    sent = false,
    tick = 0;
  back.type = "button";
  back.textContent = "←";
  back.setAttribute("aria-label", t("c.back"));
  back.onclick = () => confirm(t("exam.leaveAsk")) && (clearInterval(tick), X.exit());
  clock.setAttribute("role", "timer");
  top.append(back, el("b", "cs-exam-ttl", t("exam.title", { l: X.level })), clock);
  const name = el("input", "ng-input cs-exam-in"),
    show = el("input"),
    lab = el("label", "cs-exam-chk");
  name.maxLength = 40;
  name.placeholder = t("exam.namePh");
  name.setAttribute("aria-label", t("exam.namePh"));
  show.type = "checkbox";
  lab.append(show, el("span", "", t("exam.showName")));
  if (!X.kid) nameBox.append(el("small", "cs-lab", t("exam.nameH")), name, lab, el("p", "cs-note", t("exam.nameNote")));
  const doSubmit = () => {
    if (sent) return;
    sent = true;
    clearInterval(tick);
    const b = { attemptId: ex.attemptId, answers: A, kid: !!X.kid };
    if (!X.kid && name.value.trim()) (b.name = name.value.trim().slice(0, 40)), (b.showName = show.checked);
    onSubmit(b);
  };
  const paintClock = () => {
    const ms = Math.max(0, ex.expiresAt - Date.now()),
      m = Math.floor(ms / 60000),
      s = Math.floor(ms / 1000) % 60;
    clock.textContent = t("exam.left45", { m, s: String(s).padStart(2, "0") });
    clock.classList.toggle("warn", ms < 5 * 60000);
    if (ms <= 0) doSubmit();
  };
  const paint = () =>
    [...tabs.children].forEach((b, i) => {
      b.classList.toggle("on", i === k);
      b.setAttribute("aria-current", String(i === k));
      b.lastChild.textContent = answered(SECS[i], S[SECS[i]] || [], A) + "/" + (S[SECS[i]] || []).length;
    });
  X.onChange = paint;
  const render = () => {
    const sec = SECS[k];
    stage.replaceChildren(el("p", "cs-note", t("exam.h." + sec)), section(sec, S[sec] || [], A, X));
    const prev = el("button", "ng-btn", t("exam.prev")),
      next = el("button", "ng-btn go cs-check", t(k === 3 ? "exam.submit" : "exam.next"));
    prev.type = next.type = "button";
    prev.disabled = k === 0;
    prev.onclick = () => ((k -= 1), render(), window.scrollTo(0, 0));
    next.onclick = () => (k === 3 ? confirm(t("exam.submitAsk")) && doSubmit() : ((k += 1), render(), window.scrollTo(0, 0)));
    if (k === 3) stage.append(nameBox);
    foot.replaceChildren(prev, next);
    paint();
  };
  SECS.forEach((s, i) => {
    const b = el("button", "cs-exam-tab");
    b.type = "button";
    b.append(el("span", "", t("exam.s." + s)), el("small", "", ""));
    b.onclick = () => ((k = i), render(), window.scrollTo(0, 0));
    tabs.append(b);
  });
  root.append(top, tabs, stage, foot);
  host.replaceChildren(root);
  tick = setInterval(() => (root.isConnected ? paintClock() : clearInterval(tick)), 1000);
  paintClock();
  render();
  window.scrollTo(0, 0);
}
