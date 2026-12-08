/* NHẬP MÃ SỰ KIỆN trong tờ gói của khung chat: gõ mã (admin tạo ở trang quản trị) → POST /api/ngai/redeem kèm khoá thiết bị → lưu gói như khi mua
   (savePass) → tải lại khung chat để chip phút cập nhật. Không cần email. Khoá thiết bị do shared/device.js tạo (nạp khi cần, trang chat chưa có sẵn). */
import { el } from "../learn/ui-parts.js";
import { readPass, savePass } from "./rp-pass.js";

const ERR = { bad_code: "rp.codeBad", not_found: "rp.codeNotFound", full: "rp.codeFull", not_started: "rp.codeNotStarted", expired: "rp.codeExpired", rate_limited: "rp.codeRate", need_device: "rp.codeNeedDev", pass_ended: "rp.codeEnded", ngai_off: "rp.codeOff", migration_required: "rp.codeOff" };
let devLoad;
const loadDevice = () =>
  (devLoad = devLoad || new Promise((res) => {
    if (window.NPDevice) return res();
    const s = document.createElement("script");
    s.src = "/shared/device.js";
    s.onload = s.onerror = () => res();
    document.head.appendChild(s);
  }));
const clean = (v) => String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);

/* gọi máy chủ; trả { ok, d } hoặc { err: <khoá i18n> } */
export async function redeem(code) {
  await loadDevice();
  const pub = window.NPDevice ? await window.NPDevice.pub().catch(() => "") : "";
  if (!pub) return { err: "rp.codeNeedDev" };
  const p = readPass(),
    headers = { "Content-Type": "application/json", "X-Device-Pub": pub };
  if (p && p.token) headers.Authorization = "Bearer " + p.token;
  try {
    const r = await fetch("/api/ngai/redeem", { method: "POST", headers, body: JSON.stringify({ code }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.token) return { ok: true, d };
    return { err: ERR[d.error] || (r.status === 429 ? "rp.codeRate" : "rp.codeNet") };
  } catch (e) {
    return { err: "rp.codeNet" };
  }
}
/* dòng nhập mã: ô + nút; thành công → hiện lời chào + nút vào chat (tải lại) */
export function codeRow({ t, ui }) {
  const wrap = el("div", "rp-code"),
    row = el("div", "rp-code-row"),
    input = el("input", "rp-code-in"),
    go = el("button", "rp-mem-btn", t("rp.codeGo")),
    msg = el("p", "rp-mem-note rp-code-msg");
  input.type = "text";
  input.maxLength = 14;
  input.autocomplete = "off";
  input.autocapitalize = "characters";
  input.spellcheck = false;
  input.placeholder = t("rp.codePh");
  input.setAttribute("aria-label", t("rp.codeLabel"));
  msg.setAttribute("role", "status");
  go.type = "button";
  const say = (text, bad) => ((msg.textContent = text), msg.classList.toggle("bad", !!bad));
  const submit = async () => {
    const code = clean(input.value);
    if (code.length < 4) return say(t("rp.codeBad"), true);
    go.disabled = input.disabled = true;
    say(t("rp.codeWait"));
    const r = await redeem(code);
    if (!r.ok) {
      go.disabled = input.disabled = false;
      return say(t(r.err), true);
    }
    savePass({ plan: r.d.plan, exp: new Date(r.d.exp).toISOString(), email: "", token: r.d.token });
    row.remove();
    say(t("rp.codeOk", { m: r.d.minutes, d: new Date(r.d.exp).toLocaleDateString(ui === "vi" ? "vi-VN" : "en-GB") }));
    const start = el("button", "rp-mem-btn main", t("rp.codeStart"));
    start.type = "button";
    start.onclick = () => {   // có gói rồi thì bật luôn "Đa ngôn ngữ" (Groq) nếu bạn đồng ý gửi âm thanh; không thì mic cứ dùng Web Speech như cũ
      try {
        if (localStorage.getItem("ng-stt-consent") === "1" || window.confirm(t("rp.sttConsent"))) (localStorage.setItem("ng-stt-consent", "1"), localStorage.setItem("ng-stt-mode", "multi"));
      } catch (e) {}
      location.reload();
    };
    wrap.appendChild(start);
    start.focus();
  };
  go.onclick = submit;
  input.addEventListener("input", () => (input.value = clean(input.value)));
  input.addEventListener("keydown", (e) => e.key === "Enter" && submit());
  row.append(input, go);
  wrap.append(el("p", "rp-mem-note", t("rp.codeLabel")), row, msg);
  return wrap;
}
