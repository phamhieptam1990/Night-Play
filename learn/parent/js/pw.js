"use strict";
/* ---------- mật khẩu phụ huynh: cổng + khung trong Cài đặt (logic ở ../pw-core.js, chữ ở ../content/parent-pw-copy.js) ---------- */
const PWC = () => window.PARENT_PW[lang === "en" ? "en" : "vi"], PWD = window.ParentPw;
const pwOn = () => !!(PWD && PWD.supported() && PWD.has());
function pwMsg(el, r){ const c = PWC(); if(!r || r.ok) { el.textContent = ""; return; }
  const m = { short: c.short, nosupport: c.nosupport, email: c.emailBad, wrong: c.wrong };
  el.textContent = r.why === "wait" ? c.wait(PWD.wait()) : m[r.why] || c.err; }
/* cổng: có mật khẩu thì ẩn phép tính, hiện ô mật khẩu (quên mật khẩu: pw-reset.js) */
function pwGate(){
  const c = PWC(), on = pwOn(); ["sum", "gf"].forEach(id => { $(id).hidden = on; });
  if(!on){ $("gpf").hidden = true; $("grf").hidden = true; return; }
  $("gpf").hidden = !$("grf").hidden; $("gP").textContent = $("grf").hidden ? c.gateP : ""; $("gpi").setAttribute("aria-label", c.pwLabel); $("gpi").placeholder = c.pwLabel;
  $("gpb").textContent = c.enter; $("gfg").textContent = c.forgot; if(!$("grf").hidden) rShow(rStep);
}
$("gpf").onsubmit = e => { e.preventDefault(); const v = $("gpi").value; PWD.check(v).then(r => { if(r.ok){ $("gpi").value = ""; ls("learn:pg", String(Date.now()), true); $("gpm").textContent = ""; open_(); }
  else { pwMsg($("gpm"), r); $("gpi").select(); } }); };
$("gfg").onclick = () => pwResetOpen();
/* Cài đặt: đặt / đổi / tắt mật khẩu */
function pwSettings(){
  const box = $("pwBox"); if(!box) return; const c = PWC(); const f = (id, ph,
    type) => '<input class="pwi" id="' + id + '" type="' + (type || "password") + '" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '" maxlength="40" autocomplete="off">';
  if(!PWD || !PWD.supported()){ box.innerHTML = '<p class="note"><b>' + esc(c.setH) + "</b><br>" + esc(c.nosupport) + "</p>"; return; }
  if(!PWD.has()){
    box.innerHTML = '<p class="note"><b>' + esc(c.setH) + "</b><br>" + esc(c.setNone) + '</p><form id="pwSet" class="pwf">' + f("pw1", c.p1) + f("pw2", c.p2)
      + '<label class="pwl" for="pwe">' + esc(c.emailL) + "</label>" + f("pwe", c.emailPh, "email")
      + '<p class="msg" id="pwm" role="alert"></p><button class="btn" type="submit">' + esc(c.setGo) + '</button><p class="note pwh">' + esc(c.hint) + "</p></form>";
    $("pwSet").onsubmit = e => { e.preventDefault(); const m = $("pwm"); if($("pw1").value !== $("pw2").value){ m.textContent = c.mismatch; return; }
      PWD.set($("pw1").value, $("pwe").value).then(r => { if(r.ok){ toast(c.saved); pwSettings(); } else if(r.why === "email") m.textContent = c.emailBad; else pwMsg(m, r); }); };
    return;
  }
  box.innerHTML = '<p class="note"><b>' + esc(c.setH) + "</b><br>" + esc(c.setOn(PWD.hint())) + '</p><details class="pwd"><summary>' + esc(c.chg) + '</summary><form id="pwChg" class="pwf">' + f("pwc",
    c.curr) + f("pw1", c.p1) + f("pw2", c.p2)
    + '<p class="msg" id="pwm" role="alert"></p><button class="btn" type="submit">' + esc(c.chgGo)
    + '</button></form></details><details class="pwd"><summary>' + esc(c.off) + '</summary><form id="pwOff" class="pwf">'
    + f("pwc2",
      c.curr) + '<p class="msg" id="pwm2" role="alert"></p><button class="btn danger" type="submit">' + esc(c.offGo) + '</button></form></details><p class="note pwh">' + esc(c.hint) + "</p>";
  $("pwChg").onsubmit = e => { e.preventDefault(); const m = $("pwm"); if($("pw1").value !== $("pw2").value){ m.textContent = c.mismatch; return; }
    PWD.change($("pwc").value, $("pw1").value).then(r => { if(r.ok){ toast(c.changed); pwSettings(); } else if(r.why === "wrong") m.textContent = c.cwrong; else pwMsg(m, r); }); };
  $("pwOff").onsubmit = e => { e.preventDefault(); const m = $("pwm2"); PWD.remove($("pwc2").value).then(r => { if(r.ok){ toast(c.removed); pwSettings(); paintGate();
    } else if(r.why === "wrong") m.textContent = c.cwrong; else pwMsg(m, r); }); };
}
