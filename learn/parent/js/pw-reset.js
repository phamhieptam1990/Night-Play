"use strict";
/* ---------- quên mật khẩu: email đã đăng ký -> máy chủ gửi mã 6 số -> nhập mã -> đặt mật khẩu mới (API: server/parent-pw.js) ---------- */
let rStep = 1, rEmail = "";
$("gr1").insertAdjacentHTML("beforeend", Consent.html("grCst", lang));   /* ô đồng ý Điều khoản + Chính sách (shared/consent.js) */
function rApi(path, body){
  return fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
    .then(r => r.json().catch(() => ({})).then(j => ({ ok: r.ok, status: r.status, j }))).catch(() => ({ ok: false, status: 0, j: {} }));
}
function rMsg(t){ $("grm").textContent = t || ""; }
function rShow(n){
  const c = PWC(); rStep = n; ["gr1", "gr2", "gr3"].forEach((id, i) => { $(id).hidden = i + 1 !== n; }); rMsg("");
  $("grT").textContent = c.recT; $("grp").textContent = n === 1 ? c.recP1(PWD.hint()) : n === 2 ? c.recP2(rEmail) : c.recP3;
  $("gre").placeholder = c.emailLabel; $("gre").setAttribute("aria-label", c.emailLabel); $("grc").placeholder = c.codeLabel; $("grc").setAttribute("aria-label", c.codeLabel);
  $("grn").placeholder = c.newLabel; $("grn").setAttribute("aria-label", c.newLabel); $("grn2").placeholder = c.new2; $("grn2").setAttribute("aria-label", c.new2);
  $("grb").textContent = n === 1 ? c.sendCode : n === 2 ? c.verify : c.recGo; $("grb").disabled = false; $("grx").setAttribute("aria-label", c.back); $("grr").textContent = c.resend; $("grr").hidden = n !== 2;
  Consent.relabel(lang);
  setTimeout(() => $(n === 1 ? "gre" : n === 2 ? "grc" : "grn").focus(), 50);
}
function rSend(){
  const c = PWC(); $("grb").disabled = true; rMsg(c.sending);
  return rApi("/api/parent/reset/send", { email: rEmail, lang }).then(r => { $("grb").disabled = false;
    if(r.ok){ rShow(2); return; } rMsg(r.status === 429 ? c.rate : r.status === 503 ? c.mailDown : r.status === 400 ? c.emailBad : c.mailFail); });
}
function pwResetOpen(){ $("gpf").hidden = true; $("grf").hidden = false; $("gP").textContent = ""; ["gre", "grc", "grn", "grn2"].forEach(id => { $(id).value = ""; }); rEmail = ""; rShow(1); }
function pwResetClose(){ $("grf").hidden = true; $("gpf").hidden = false; $("gP").textContent = PWC().gateP; $("gpi").focus(); }
$("grx").onclick = () => { if(rStep > 1) rShow(rStep - 1); else pwResetClose(); };   /* ← ở đầu thẻ: lùi một bước; bước 1 thì về ô mật khẩu */ $("grr").onclick = () => { if(rEmail) rSend(); };
$("grf").onsubmit = e => {
  e.preventDefault(); const c = PWC();
  if(rStep === 1){ if(!Consent.ok("grCst")){ rMsg(Consent.msg(lang)); Consent.fail("grCst"); return; }
    const em = $("gre").value; $("grb").disabled = true;
    PWD.emailMatches(em).then(r => { if(!r.ok){ $("grb").disabled = false; rMsg(r.why === "wait" ? c.wait(PWD.wait()) : r.why === "email" ? c.emailBad : c.nomatch); return; }
      rEmail = em.trim().toLowerCase(); rSend(); }); return; }
  if(rStep === 2){ $("grb").disabled = true;
    rApi("/api/parent/reset/verify", { email: rEmail, otp: $("grc").value.trim() }).then(r => { $("grb").disabled = false;
      if(r.ok){ PWD.markVerified(); rShow(3); } else rMsg(r.status === 429 ? c.rate : c.badCode); }); return; }
  if($("grn").value !== $("grn2").value){ rMsg(c.mismatch); return; }
  PWD.resetVerified($("grn").value).then(r => { if(r.ok){ $("grf").hidden = true; ls("learn:pg", String(Date.now()), true); open_(); } else rMsg(r.why === "short" ? c.short : r.why === "unverified" ? c.unverified : c.err); });
};
