/* Thanh toán: tạo đơn (POST /api/orders product=ngai) → hộp QR VietQR + số TK → poll GET /api/orders/<id> tới khi server nhận tiền về (quyền chỉ được cấp ở webhook) → lưu gói. */
import { $, esc, st, T, vnd, fmtDate, plan, api, validEmail } from "./pay-state.js";
import { savePass } from "../rp/rp-pass.js";
import { renderStatus, renderSum } from "./pay-plans.js";
const dlg = $("dlg"),
  body = $("dlgBody");
let pollT = 0,
  tickT = 0;
const stopTimers = () => (clearInterval(pollT), clearInterval(tickT));
const openDlg = (html) => {
  body.innerHTML = html;
  const h = body.querySelector("h3");
  if (h) (h.id = "dlgT"), dlg.setAttribute("aria-labelledby", "dlgT");
  if (!dlg.open) dlg.showModal();
};
const closeDlg = () => dlg.open && dlg.close();
dlg.addEventListener("close", stopTimers);
dlg.addEventListener("click", (e) => e.target === dlg && closeDlg());
const errDlg = (e) => {
  openDlg(`<div class="ic" aria-hidden="true">⚠️</div><h3>${T(e && e.status === 429 ? "slow" : "err")}</h3><div class="row"><button class="p" id="x">${T("close")}</button></div>`);
  $("x").onclick = closeDlg;
};
function done(email, d) {
  savePass({ plan: d.plan, exp: new Date(d.exp).toISOString(), email, token: d.token });
  renderStatus();
  renderSum();
  openDlg(`<div class="ic" aria-hidden="true"><img src="/ngoaingu/assets/icons/trophy.svg" width="36" height="36" alt=""></div><h3>${T("okTitle")}</h3><p>${T("okTxt")} <b>${fmtDate(d.exp)}</b></p><div class="row"><button class="p" id="go">${T("play")}</button></div>`);
  $("go").onclick = () => (location.href = $("back").href);
}
function showOrder(o, email) {
  const row = (l, v, cp) => `<div class="kv"><span>${T(l)}</span><b>${esc(v)}</b>${cp ? `<button type="button" class="cp" data-c="${esc(v)}">${T("copy")}</button>` : ""}</div>`;
  openDlg(`<h3>${T("payTitle")}</h3><p class="mut">${T("scanTxt")}</p><img class="qrimg" alt="QR" src="${esc(o.qr)}" width="220" height="220">
    ${o.bank.name ? row("bankL", o.bank.name) : ""}${row("accL", o.bank.account, 1)}${o.bank.holder ? row("holdL", o.bank.holder) : ""}${row("amtL", vnd(o.amount))}${row("codeL", o.code, 1)}
    <p class="mut" style="font-size:12px">${T("keep")}</p><p id="stt" role="status" style="font-weight:700">${T("waiting")} <span id="left"></span></p><div class="row"><button class="s" id="x">${T("cancel")}</button></div>`);
  $("x").onclick = closeDlg;
  const qi = body.querySelector(".qrimg");
  if (qi) qi.onerror = () => qi.remove();   // không tải được ảnh QR: vẫn còn số TK + nội dung để chuyển tay
  body.querySelectorAll(".cp").forEach((b) => (b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.c); b.textContent = T("copied"); setTimeout(() => (b.textContent = T("copy")), 1200); } catch (e) {} }));
  const tick = () => {
    const s = Math.max(0, Math.round((o.expiresAt - Date.now()) / 1000));
    $("left").textContent = T("left") + " " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };
  tick();
  tickT = setInterval(tick, 1000);
  const expired = () => {
    stopTimers();
    openDlg(`<div class="ic" aria-hidden="true">⏳</div><h3>${T("orderExp")}</h3><div class="row"><button class="s" id="x">${T("close")}</button><button class="p" id="again">${T("again")}</button></div>`);
    $("x").onclick = closeDlg;
    $("again").onclick = () => (closeDlg(), startPay());
  };
  pollT = setInterval(async () => {
    try {
      const d = await api("/orders/" + o.orderId);
      if (d.status === "paid") {
        stopTimers();
        if (!d.token) {   // đơn đã được thiết bị khác nhận
          openDlg(`<div class="ic" aria-hidden="true"><img src="/ngoaingu/assets/icons/check.svg" width="36" height="36" alt=""></div><h3>${T("okTitle")}</h3><p>${T("paidOther")}</p><div class="row"><button class="p" id="x">${T("close")}</button></div>`);
          $("x").onclick = closeDlg;
        } else done(email, d);
      } else if (d.status === "expired" || Date.now() > o.expiresAt + 60000) expired();
    } catch (e) { /* mạng chập chờn: thử lại ở lần poll sau */ }
  }, 3000);
}
export async function startPay() {
  const email = $("email").value.trim(),
    p = plan();
  if (!validEmail(email)) {
    $("email").setAttribute("aria-invalid", "true");
    $("emailErr").textContent = T("emailBad");
    return $("email").focus();
  }
  $("email").removeAttribute("aria-invalid");
  $("emailErr").textContent = "";
  if (!Consent.ok("cstA")) { $("emailErr").textContent = Consent.msg(st.lang); return Consent.fail("cstA"); }
  if (!p) return;
  if (!st.on) {   // gói chưa bán (NGAI chưa bật) hoặc mất mạng: báo rõ thay vì nút im lặng
    openDlg(`<div class="ic" aria-hidden="true">⏳</div><h3>${T(st.why === "net" ? "loadFail" : "off")}</h3><div class="row"><button class="p" id="x">${T("close")}</button></div>`);
    return ($("x").onclick = closeDlg);
  }
  $("buy").disabled = true;
  try {
    showOrder(await api("/orders", { method: "POST", body: JSON.stringify({ product: "ngai", plan: p.id, method: st.method, email }) }), email);
  } catch (e) {
    errDlg(e);
  } finally {
    $("buy").disabled = false;
  }
}
