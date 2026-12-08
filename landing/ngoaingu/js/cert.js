/* Trang xác minh chứng chỉ: ?m=<mã> hoặc nhập mã → GET /api/ng/cert/<mã> → vẽ thẻ chứng chỉ. Chữ lấy từ data-* của #certCard (do bộ sinh i18n). */
(function () {
  var card = document.getElementById("certCard"), form = document.getElementById("certForm"), input = document.getElementById("certCode");
  var msg = document.getElementById("certMsg"), actions = document.getElementById("certActions");
  if (!card || !form) return;
  var D = card.dataset, RE = /^NG-[A-Z]{2}-[A-Z][0-9]-[2-9A-HJKMNP-Z]{6}$/;
  var $ = function (id) { return document.getElementById(id); };

  function say(text, bad) { msg.textContent = text || ""; msg.className = "cert-msg" + (bad ? " bad" : ""); }
  function hide() { card.hidden = true; actions.hidden = true; }
  function date(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString(D.lang === "vi" ? "vi-VN" : "en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
  }
  function show(c) {
    var lname = D["l" + c.lang.charAt(0).toUpperCase() + c.lang.slice(1)] || c.lang.toUpperCase();
    $("certCourse").textContent = lname + " " + String(c.level).toUpperCase();
    $("certName").textContent = c.name || D.anon;
    $("certDate").textContent = date(c.issued_at);
    $("certId").textContent = c.code;
    document.querySelectorAll("#certSkills li").forEach(function (li) {
      var v = Math.max(0, Math.min(100, Math.round(+(c.scores || {})[li.dataset.k] || 0)));
      li.querySelector("b").style.width = v + "%";
      li.querySelector("em").textContent = v + "%";
    });
    card.hidden = false; actions.hidden = false; say("");
  }
  function check(raw) {
    var code = String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
    hide();
    if (!RE.test(code)) { say(D.badfmt, true); return; }
    say(D.loading);
    fetch("/api/ng/cert/" + encodeURIComponent(code), { headers: { accept: "application/json" } }).then(function (r) {
      return r.json().then(function (j) { return { s: r.status, j: j }; });
    }).then(function (x) {
      if (x.s === 200 && x.j && x.j.valid) { show(x.j); try { history.replaceState(null, "", "?m=" + code); } catch (e) {} }
      else if (x.s === 404) say(D.invalid, true);
      else say(D.error, true);
    }).catch(function () { say(D.error, true); });
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); check(input.value); });
  $("certPrint").addEventListener("click", function () { window.print(); });
  var m = new URLSearchParams(location.search).get("m");
  if (m) { input.value = m.toUpperCase(); check(m); }
})();
