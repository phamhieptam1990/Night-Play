/* Tờ ĐĂNG NHẬP bằng email + mã 6 số (không mật khẩu) khi server báo {error:"login"} (hết 3 lượt thử, server/ng-free.js).
   loginThen({ t, ui, run, later }): mở tờ; đăng nhập xong gọi run() (gửi lại đúng lượt vừa nói); "Để sau" thì gọi later(). Dùng khung kính .rp-mem như tờ gói (rp-plan.js).
   Bố cục một cột: tiêu đề → dòng giải thích → ô nhập → thông báo → nút chính → liên kết phụ (bước 2: Gửi lại mã · Đổi email) → Để sau. Kiểu: css/rp-plan.css (.rp-login) + css/rp-login.css (theo theme, nạp sau). */
import { el } from "../learn/ui-parts.js";
import { isTeen } from "./rp-age.js";
import { saveAcct } from "./rp-acct.js";

const ERR = { bad_email: "rp.loginBadEmail", rate_limited: "rp.loginRate", invalid: "rp.loginInvalid", free_off: "rp.loginOff" };
async function call(path, body) {
  try {
    const r = await fetch("/api/ngai/free/" + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    return r.ok ? { ok: true, d: j } : { err: ERR[j.error] || "rp.loginNet" };
  } catch (e) {
    return { err: "rp.loginNet" };
  }
}
const lang = () => { try { return (localStorage.getItem("lang") || document.documentElement.lang || "vi").slice(0, 2); } catch (e) { return "vi"; } };
const needConsent = () => {   /* nạp shared/consent.js nếu trang chưa có (nhiều trang dùng tờ này) */
  if (window.Consent || document.querySelector('script[src*="consent.js"]')) return Promise.resolve();
  return new Promise((ok) => document.head.appendChild(Object.assign(document.createElement("script"), { src: "/shared/consent.js", onload: ok, onerror: ok })));
};
const link = (txt) => Object.assign(el("button", "rp-login-link", txt), { type: "button" });
export async function loginThen({ t, ui, run, later }) {
  if (document.querySelector(".rp-login")) return;
  await needConsent();
  if (document.querySelector(".rp-login")) return;
  if (!document.querySelector('link[href="/ngoaingu/css/rp-login.css"]'))   /* kiểu theo theme trang (đè khung kính) */
    document.head.appendChild(Object.assign(document.createElement("link"), { rel: "stylesheet", href: "/ngoaingu/css/rp-login.css" }));
  const kid = !isTeen(),
    wrap = el("div", "rp-mem rp-login"),
    box = el("div", "rp-mem-box"),
    note = el("p", "rp-login-note"),
    input = el("input", "rp-code-in rp-login-in"),
    cst = el("div", "rp-login-cst"),
    msg = el("p", "rp-login-msg"),
    go = Object.assign(el("button", "rp-mem-btn main"), { type: "button" }),
    links = el("div", "rp-login-links"),
    resend = link(t("rp.loginResend")),
    change = link(t("rp.loginChange")),
    skip = link(t("rp.loginLater"));
  let email = "",
    step = 1;
  const close = () => wrap.remove(),
    say = (k, bad) => ((msg.textContent = k ? t(k) : ""), msg.classList.toggle("bad", !!bad)),
    busy = (v) => (go.disabled = input.disabled = resend.disabled = change.disabled = v);
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  msg.setAttribute("role", "status");
  skip.classList.add("later");
  const paint = () => {
    const one = step === 1;
    input.value = "";
    input.type = one ? "email" : "text";
    input.inputMode = one ? "email" : "numeric";
    input.maxLength = one ? 120 : 6;
    input.autocomplete = one ? "email" : "one-time-code";
    input.classList.toggle("code", !one);
    input.placeholder = t(one ? (kid ? "rp.loginEmailKid" : "rp.loginEmail") : "rp.loginCode");
    input.setAttribute("aria-label", input.placeholder);
    note.textContent = one ? t(kid ? "rp.loginNoteKid" : "rp.loginNote") : t("rp.loginSentTo", { e: email });
    go.textContent = t(one ? "rp.loginSend" : "rp.loginVerify");
    links.hidden = one;
    cst.hidden = !one;
    input.focus();
  };
  const send = async () => {
    if (window.Consent && !Consent.ok("cstLogin")) return (say(null), (msg.textContent = Consent.msg(lang())), msg.classList.add("bad"), Consent.fail("cstLogin"), false);
    busy(true);
    say("rp.codeWait");
    const r = await call("start", { email });
    busy(false);
    if (r.err) return say(r.err, true);
    return true;
  };
  const submit = async () => {
    const v = input.value.trim();
    if (!v) return;
    if (step === 1) {
      email = v.toLowerCase();
      if (!(await send())) return;
      step = 2;
      paint();
      return say("");
    }
    busy(true);
    say("rp.codeWait");
    const r = await call("verify", { email, otp: v.replace(/\D/g, "") });
    busy(false);
    if (r.err) return (say(r.err, true), input.select());
    saveAcct(r.d.token, r.d.exp);
    close();
    run();
  };
  go.onclick = submit;
  resend.onclick = async () => ((await send()) && say("rp.loginResent"));
  change.onclick = () => ((step = 1), paint(), say(""));
  skip.onclick = () => (close(), later && later());
  input.addEventListener("keydown", (e) => e.key === "Enter" && submit());
  cst.innerHTML = window.Consent ? Consent.html("cstLogin", lang()) : "";
  links.append(resend, change);
  box.append(el("h2", "", t("rp.loginTitle")), note, input, cst, msg, go, links, skip);
  wrap.appendChild(box);
  document.body.appendChild(wrap);
  paint();
}
