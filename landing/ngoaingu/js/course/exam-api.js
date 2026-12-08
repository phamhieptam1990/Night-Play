/* Gọi API thi cuối cấp (docs/API-NG-EXAM.md). Cần đăng nhập: authHeaders() (gói AI hoặc tài khoản miễn phí).
   Trả {ok:true, d} hoặc {ok:false, code, status, retryAt?}; không ném lỗi. code: login|grader_unavailable|attempt_limit|plan_required|no_exam|expired|not_open|net|... */
import { authHeaders } from "../rp/rp-pass.js";
export const loggedIn = () => !!authHeaders().authorization;
async function post(path, body) {
  try {
    const r = await fetch("/api/ng/exam/" + path, { method: "POST", headers: { "content-type": "application/json", ...authHeaders() }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) return { ok: true, d: j };
    return { ok: false, status: r.status, code: j.error || "http", retryAt: j.retryAt };
  } catch (e) {
    return { ok: false, status: 0, code: "net" };
  }
}
export const start = (lang, level) => post("start", { lang, level });
export const submit = (body) => post("submit", body);
export const regrade = (attemptId) => post("regrade", { attemptId });
/* chứng chỉ đã nhận, nhớ trên máy: {"en-A1":{code,at}} */
const KEY = "ng-exam-v1";
export const certOf = (lang, level) => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "null");
    return (d && d[lang + "-" + level]) || null;
  } catch (e) {
    return null;
  }
};
export function saveCert(lang, level, code) {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "null") || {};
    d[lang + "-" + level] = { code, at: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch (e) {}
}
/* trang xem chứng chỉ đọc tham số ?m=<mã> (js/cert.js) */
export const certUrl = (ui, code) => (ui === "en" ? "/en/ngoaingu/certificate/?m=" : "/ngoaingu/chung-chi/?m=") + encodeURIComponent(code);
