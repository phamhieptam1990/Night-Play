/* Màn viết bài IELTS: đề (+ ảnh Task 1), khung viết có đếm chữ, đồng hồ tuỳ chọn, nút Chấm, thông báo pending/lỗi. */
import { el } from "./parts.js";
import * as St from "./ielts-writing-store.js";
import { renderResult } from "./ielts-writing-result.js";
import { loginThen } from "../rp/rp-login.js";
const ERR = { rate_limited: "rate", net: "net", too_long: "tooLong", login: "needLogin" };
export function openEditor(host, X, task, p, back) {
  const { tt } = X, min = St.MIN[task], w = el("div", "iw-edit");
  const b = el("button", "cs-back wide", "← " + tt("backList"));
  b.type = "button";
  b.onclick = back;
  w.append(b, el("small", "cs-ukick", tt("task" + task)), el("h2", "", p.title));
  const box = el("div", "iw-prompt");
  box.append(el("small", "", tt("yourTask")), el("p", "iw-ptxt", p.prompt));
  if (task === 2) box.append(el("p", "iw-pq", p.question));
  if (p.img) {
    const im = el("img", "iw-img");
    im.src = p.img;
    im.alt = p.prompt;
    im.width = 640;
    box.append(im);
  }
  w.append(box);
  const ta = el("textarea", "iw-ta"), info = el("span", "iw-count"), msg = el("p", "iw-msg");
  ta.id = "iwEssay";
  ta.placeholder = tt("ph");
  ta.rows = 14;
  ta.value = St.draftOf(p.id);
  ta.setAttribute("autocapitalize", "sentences");
  ta.setAttribute("spellcheck", "false");   /* người thi không được sửa chính tả giúp */
  msg.setAttribute("role", "status");
  const lab = el("label", "iw-lab", tt("write"));
  lab.htmlFor = "iwEssay";
  const bar = el("div", "iw-bar2"), tm = el("button", "ng-btn iw-timer"), clock = el("span", "iw-clock");
  tm.type = "button";
  tm.textContent = tt("timerOn", { m: task === 1 ? 20 : 40 });
  let tick = null, left = 0;
  const stopTimer = () => { clearInterval(tick); tick = null; clock.textContent = ""; tm.textContent = tt("timerOn", { m: task === 1 ? 20 : 40 }); };
  tm.onclick = () => {
    if (tick) return stopTimer();
    left = (task === 1 ? 20 : 40) * 60;
    tm.textContent = tt("timerOff");
    const draw = () => { clock.textContent = String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0"); };
    draw();
    tick = setInterval(() => {
      left--;
      draw();
      if (left <= 0) { clearInterval(tick); tick = null; msg.textContent = tt("timeUp"); msg.className = "iw-msg warn"; }
    }, 1000);
  };
  bar.append(info, clock, tm);
  const count = () => {
    const n = St.words(ta.value);
    info.textContent = n >= min ? tt("wordsMin", { n, m: min }) + " · " + tt("enough") : tt("wordsMin", { n, m: min }) + " · " + tt("short", { n: min - n });
    info.className = "iw-count " + (n >= min ? "ok" : "under");
  };
  let dt = 0;
  ta.oninput = () => { count(); clearTimeout(dt); dt = setTimeout(() => St.saveDraft(p.id, ta.value), 500); };
  count();
  const go = el("button", "ng-btn go iw-go", tt("grade"));
  go.type = "button";
  const note = el("p", "iw-small", tt("note")), qt = el("p", "iw-quota");
  qt.setAttribute("role", "status");
  const paintQ = (q) => {
    if (!q) { qt.textContent = ""; qt.className = "iw-quota"; return; }
    qt.textContent = q.left <= 0 ? tt("quotaNone", { m: q.limit, t: q.resetMin }) : q.left <= 3 ? tt("quotaLow", { n: q.left, m: q.limit }) : tt("quota", { n: q.left, m: q.limit });
    qt.className = "iw-quota" + (q.left <= 0 ? " none" : q.left <= 3 ? " low" : "");
  };
  St.quota().then(paintQ);
  const say = (text, cls) => { msg.textContent = text; msg.className = "iw-msg" + (cls ? " " + cls : ""); };
  async function run() {
    const n = St.words(ta.value);
    if (!St.loggedIn()) {
      say(tt("needLogin"), "warn");
      return loginThen({ t: X.t, ui: X.ui, run, later: () => {} });
    }
    if (n < 40) return say(tt("tooShort", { n }), "warn");
    go.disabled = true;
    go.textContent = tt("grading");
    say(n < min ? tt("underWarn", { m: min }) : "");
    const essay = ta.value, r = await St.grade({ task, promptId: p.id, essay, ui: X.ui });
    go.disabled = false;
    go.textContent = tt("grade");
    if (r.d && r.d.quota) paintQ(r.d.quota);
    if (!r.ok) return say(tt(ERR[r.code] || (r.code === "too_short" ? "tooShort" : "err"), { n }), "warn");
    if (r.d.pending) { say(tt("pending"), "warn"); go.textContent = tt("retry"); return; }
    stopTimer();
    St.addHistory({ task, promptId: p.id, title: p.title, words: n, overall: r.d.overall, essay, result: { ...r.d, ok: undefined } });
    St.saveDraft(p.id, "");
    renderResult(host, tt, r.d, { task, essay, title: p.title }, { again: () => openEditor(host, X, task, p, back), other: back });
  }
  go.onclick = run;
  w.append(lab, ta, bar, msg, go, qt, note);
  host.replaceChildren(w);
  window.scrollTo(0, 0);
}
