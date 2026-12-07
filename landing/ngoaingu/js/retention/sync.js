/* ĐỒNG BỘ TIẾN ĐỘ theo tài khoản email (server/ng-sync.js; token ngfree lưu ở js/rp/rp-acct.js). Chỉ chạy khi đã đăng nhập.
   API: startSync() (gọi một lần mỗi trang; mở trang thì kéo+gộp+đẩy, rồi đẩy khi dữ liệu "ng-*" đổi, trễ 3 giây), syncNow(), getStatus(), onStatus(fn),
        mountSyncBadge(el, {t, ui}) — chấm trạng thái nhỏ "Đã đồng bộ" hoặc gợi ý "Đăng nhập để giữ chuỗi và sổ từ khi đổi máy" (bấm mở tờ đăng nhập).
   Không sửa progress/notebook/flash: chỉ ĐỌC localStorage, bắt thay đổi qua Storage.setItem + sự kiện "storage". Dữ liệu chỉ gửi tới server của chính mình. */
import { icon } from "../icons.js";
import { readAcct } from "../rp/rp-acct.js";
import { SYNC_KEYS, isSyncKey, mergeAll, sameJson } from "./sync-merge.js";

let status = "off", started = false, timer = 0, busy = false, again = false, applying = false, v = 0;
const subs = new Set();
const set = (s) => {
  status = s;
  subs.forEach((f) => f(s));
};
export const getStatus = () => status;
export const onStatus = (f) => (subs.add(f), () => subs.delete(f));

function readLocal() {
  const o = {};
  for (const k of SYNC_KEYS) {
    try {
      const s = localStorage.getItem(k);
      if (s != null) o[k] = s;
    } catch (e) {}
  }
  return o;
}
function writeLocal(m, cur) {
  applying = true;
  try {
    for (const k of Object.keys(m)) if (!sameJson(m[k], cur[k])) localStorage.setItem(k, m[k]);
  } catch (e) {} finally {
    applying = false;
  }
}
async function call(method, body, tok) {
  const r = await fetch("/api/ngai/sync", { method, headers: { Authorization: "Bearer " + tok, ...(body ? { "content-type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { s: r.status, j: await r.json().catch(() => ({})) };
}
const sameMap = (a, b) => SYNC_KEYS.every((k) => (a[k] == null && b[k] == null) || (a[k] != null && b[k] != null && sameJson(a[k], b[k])));

export async function syncNow() {
  const acct = readAcct();
  if (!acct) return set("off");
  if (busy) return void (again = true);
  busy = true;
  set("busy");
  try {
    let g = await call("GET", null, acct.token);
    if (g.s === 401) return set("off");
    if (g.s !== 200) return set("err");
    for (let i = 0; i < 3; i++) {
      v = g.j.v | 0;
      const local = readLocal(),
        merged = mergeAll(local, g.j.data || {});
      writeLocal(merged, local);
      if (sameMap(merged, g.j.data || {})) return set("ok"); // server đã đủ
      const p = await call("POST", { data: merged, base: v }, acct.token);
      if (p.s === 200) return set("ok");
      if (p.s !== 409) return set(p.s === 401 ? "off" : "err");
      g = { s: 200, j: p.j }; // máy khác vừa ghi: gộp lại với bản mới rồi thử tiếp
    }
    set("err");
  } catch (e) {
    set("err");
  } finally {
    busy = false;
    if (again) {
      again = false;
      schedule(1500);
    }
  }
}
function schedule(ms) {
  clearTimeout(timer);
  timer = setTimeout(syncNow, ms == null ? 3000 : ms);
}
export function startSync() {
  if (started) return;
  started = true;
  const orig = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, val) {
    const r = orig.apply(this, arguments);
    if (!applying && this === window.localStorage && isSyncKey(k) && readAcct()) schedule();
    return r;
  };
  addEventListener("storage", (e) => e.key && isSyncKey(e.key) && schedule());
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && readAcct() && !busy && schedule(200));
  if (readAcct()) syncNow();
  else set("off");
}

/* ---------- huy hiệu trạng thái ---------- */
async function loadT(ui) {
  try {
    return await fetch("/ngoaingu/js/i18n/" + ui + ".json").then((r) => r.json());
  } catch (e) {
    return {};
  }
}
export function mountSyncBadge(el, opts) {
  opts = opts || {};
  const ui = opts.ui || (/^en/i.test(document.documentElement.lang) ? "en" : "vi");
  let T = {};
  const t = opts.t || ((k) => (T[k] != null ? T[k] : k));
  const box = document.createElement("span");
  box.className = "ng-sync-badge";
  box.style.cssText = "display:inline-flex;align-items:center;gap:6px;font-size:13px;opacity:.85";
  el.appendChild(box);
  const draw = () => {
    box.textContent = "";
    box.dataset.state = status;
    if (status === "off") {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = t("sync.hint");
      b.style.cssText = "all:unset;cursor:pointer;font-weight:600;color:var(--accent)";
      b.onclick = async () => {
        const { loginThen } = await import("../rp/rp-login.js");
        loginThen({ t, ui, run: () => startSyncAfterLogin(), later: () => {} });
      };
      box.appendChild(b);
    } else {
      if (status === "ok") box.appendChild(icon("check", 16));
      box.appendChild(document.createTextNode(t(status === "ok" ? "sync.ok" : status === "busy" ? "sync.busy" : "sync.err")));
    }
  };
  const off = onStatus(draw);
  (opts.t ? Promise.resolve() : loadT(ui).then((j) => (T = j))).then(draw);
  startSync();
  draw();
  return () => (off(), box.remove());
}
function startSyncAfterLogin() {
  started ? syncNow() : startSync();
}
