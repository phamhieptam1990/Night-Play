/* Luồng thi cuối cấp: màn giới thiệu (cần đăng nhập) -> start -> làm bài -> submit -> kết quả / chờ chấm / lỗi. API: docs/API-NG-EXAM.md */
import { el, guide } from "./parts.js";
import * as Api from "./exam-api.js";
import { take } from "./exam-take.js";
import { showResult, showPending } from "./exam-result.js";
import { loginThen } from "../rp/rp-login.js";
const ERR = {
  login: "exam.needLogin", grader_unavailable: "exam.graderOff", attempt_limit: "exam.limit", plan_required: "exam.plan",
  no_exam: "exam.noExam", expired: "exam.expired", not_open: "exam.notOpen", net: "exam.net",
};
const RETRY = ["grader_unavailable", "net", "http"];
const msgOf = (X, r) => X.t(ERR[r.code] || "exam.err", { d: r.retryAt ? new Date(r.retryAt).toLocaleDateString(X.ui === "en" ? "en-GB" : "vi-VN") : "" });
const btn = (X, key, fn, go) => {
  const b = el("button", "ng-btn" + (go ? " go" : ""), X.t(key));
  b.type = "button";
  b.onclick = fn;
  return b;
};
const loginBtn = (X, again) => Object.assign(btn(X, "exam.login", () => loginThen({ t: X.t, ui: X.ui, run: again, later: () => {} }), true), { className: "ng-btn go cs-exam-login" });
function panel(X, cls) {
  const w = el("div", "cs-examintro" + (X.kid ? " kid" : "") + (cls ? " " + cls : "")),
    back = el("button", "cs-back wide", "← " + X.t("exam.backHub"));
  back.type = "button";
  back.onclick = X.exit;
  w.append(back);
  return w;
}
/* màn lỗi: thông báo rõ + nút thử lại (lỗi tạm) hoặc đăng nhập (401) */
function errorView(host, X, r, again) {
  const w = panel(X, "err"),
    p = el("p", "cs-exam-errmsg", msgOf(X, r));
  p.setAttribute("role", "alert");
  w.append(el("h2", "", X.t("exam.title", { l: X.level })), p);
  if (r.code === "login") w.append(loginBtn(X, again));
  else if (RETRY.indexOf(r.code) >= 0 || r.status >= 500) w.append(btn(X, "exam.retry", again, true));
  host.replaceChildren(w);
}
export function runExam(host, X) {
  const intro = () => {
    const w = panel(X);
    w.append(el("small", "cs-ukick", X.level), el("h2", "", X.t("exam.title", { l: X.level })));
    if (X.kid) w.append(guide(X.t("exam.guide")));
    const ul = el("ul", "cs-exam-rules");
    ["r1", "r2", "r3", "r4"].forEach((k) => ul.append(el("li", "", X.t("exam." + k))));
    w.append(ul);
    if (Api.loggedIn()) w.append(Object.assign(btn(X, "exam.begin", begin, true), { className: "ng-btn go cs-exam-go" }));
    else {
      const n = el("p", "cs-exam-loginmsg", X.t("exam.needLogin"));
      n.setAttribute("role", "status");
      w.append(n, loginBtn(X, intro));
    }
    host.replaceChildren(w);
  };
  const begin = async () => {
    host.replaceChildren(el("p", "cs-note cs-exam-wait", X.t("exam.loading")));
    const r = await Api.start(X.lang, X.level);
    if (!r.ok) return errorView(host, X, r, begin);
    take(host, X, r.d, finish);
  };
  /* lỗi lúc nộp (mạng/máy chủ): bài làm còn trong bộ nhớ trang nên cho nộp lại đúng bài */
  const finish = async (body) => {
    host.replaceChildren(el("p", "cs-note cs-exam-wait", X.t("exam.grading")));
    const r = await Api.submit(body);
    if (!r.ok) return errorView(host, X, r, () => finish(body));
    if (r.d.pending) return showPending(host, X, r.d.attemptId || body.attemptId);
    showResult(host, X, r.d);
  };
  intro();
}
