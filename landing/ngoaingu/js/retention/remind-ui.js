/* NHẮC HỌC qua email (server/ng-remind.js). API:
   mountRemindToggle(el, { t, ui }) — công tắc bật/tắt + chọn giờ, CHỈ khi đã đăng nhập (js/rp/rp-acct.js); chưa đăng nhập thì hiện gợi ý đăng nhập; chưa khai từ 13 tuổi thì không cho bật.
   reportActivity({ due, streak }) — báo "vừa học" (lần học cuối + số từ đến hạn + chuỗi). Cũng nghe sự kiện window "ng:activity" (detail: {due, streak}) để các module khác báo mà không phải import tệp này.
   Kiểu: css/remind.css. Chuỗi i18n: khoá "remind.*" trong js/i18n/{vi,en}.json. */
import { readAcct } from "../rp/rp-acct.js";
import { isTeen } from "../rp/rp-age.js";

const API = "/api/ngai/remind";
const hdr = () => {
  const a = readAcct();
  return a ? { "content-type": "application/json", authorization: "Bearer " + a.token } : null;
};
const tz = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Ho_Chi_Minh";
  } catch (e) {
    return "Asia/Ho_Chi_Minh";
  }
};
async function call(method, path, body) {
  const h = hdr();
  if (!h) return null;
  try {
    const r = await fetch(API + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    return { status: r.status, j };
  } catch (e) {
    return null;
  }
}
export async function reportActivity(o) {
  if (!hdr()) return;
  const n = (v) => Math.max(0, Math.round(Number(v) || 0));
  await call("POST", "/activity", { due: n(o && o.due), streak: n(o && o.streak) });
}
let bound = false;
function bindActivity() {
  if (bound) return;
  bound = true;
  window.addEventListener("ng:activity", (e) => reportActivity(e && e.detail));
}
const mk = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};

export function mountRemindToggle(host, opts) {
  const t = (opts && opts.t) || ((k) => k),
    ui = (opts && opts.ui) || "vi";
  bindActivity();
  const box = mk("div", "ng-remind");
  host.appendChild(box);
  const draw = async () => {
    box.textContent = "";
    if (!readAcct()) {
      const b = mk("button", "ng-remind-link", t("remind.login"));
      b.type = "button";
      b.onclick = async () => {
        const { loginThen } = await import("../rp/rp-login.js");
        loginThen({ t, ui, run: draw, later: () => {} });
      };
      return box.append(mk("p", "ng-remind-note", t("remind.loginNote")), b);
    }
    const r = await call("GET", "");
    if (!r || r.status !== 200) return box.append(mk("p", "ng-remind-note", t(r && r.status === 404 ? "remind.off" : "remind.err")));
    const s = r.j;
    const row = mk("label", "ng-remind-row"),
      sw = mk("input", "ng-remind-sw"),
      lab = mk("span", "", t("remind.toggle")),
      sel = mk("select", "ng-remind-hour"),
      msg = mk("p", "ng-remind-note");
    sw.type = "checkbox";
    sw.checked = !!s.enabled;
    sw.setAttribute("role", "switch");
    for (let h = 5; h <= 23; h++) {
      const o = mk("option", "", String(h).padStart(2, "0") + ":00");
      o.value = h;
      sel.appendChild(o);
    }
    sel.value = s.hour >= 5 ? s.hour : 19;
    sel.setAttribute("aria-label", t("remind.hour"));
    sel.hidden = !sw.checked;
    msg.textContent = t("remind.note");
    const save = async () => {
      sw.disabled = sel.disabled = true;
      const res = await call("POST", "", { enabled: sw.checked, adult: isTeen(), hour: +sel.value, tz: tz(), lang: ui === "en" ? "en" : "vi", studied: sw.checked && !s.enabled });
      sw.disabled = sel.disabled = false;
      if (!res || res.status !== 200) {
        sw.checked = !sw.checked;
        msg.textContent = t(res && res.status === 403 ? "remind.under13" : "remind.err");
      } else msg.textContent = t(sw.checked ? "remind.on" : "remind.note");
      sel.hidden = !sw.checked;
    };
    sw.onchange = () => {
      if (sw.checked && !isTeen()) {
        sw.checked = false;
        return (msg.textContent = t("remind.under13"));
      }
      save();
    };
    sel.onchange = save;
    row.append(sw, lab, sel);
    box.append(row, msg);
  };
  draw();
  return { refresh: draw };
}
