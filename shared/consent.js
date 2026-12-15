/* Ô "Tôi đồng ý với Điều khoản sử dụng và Chính sách bảo mật" cho mọi form nhập Email.
   Dùng: Consent.html(id, lang) chèn vào form; Consent.ok(id) trước khi gửi; Consent.fail(id) khi chưa tích;
   Consent.msg(lang) là câu báo lỗi; Consent.relabel(lang) khi đổi ngôn ngữ. Ghi nhớ đã tích trong phiên (sessionStorage). */
(function () {
  var KEY = "consent_ok", cur = document.currentScript;
  if (cur && cur.src && !document.querySelector('link[href*="consent.css"]')) {
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = cur.src.replace(/consent\.js(\?.*)?$/, "consent.css"); document.head.appendChild(l);
  }
  var S = {
    vi: { a: "Tôi đồng ý với ", t: "Điều khoản sử dụng", m: " và ", p: "Chính sách bảo mật", err: "Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật." },
    en: { a: "I agree to the ", t: "Terms of Use", m: " and ", p: "Privacy Policy", err: "Please agree to the Terms of Use and Privacy Policy." }
  };
  var pick = function (lang) { return S[/^en/i.test(lang || document.documentElement.lang || "") ? "en" : "vi"]; };
  var saved = function () { try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; } };
  var inner = function (lang) {
    var s = pick(lang), a = ' target="_blank" rel="noopener"';
    return s.a + '<a href="/terms.html"' + a + ">" + s.t + "</a>" + s.m + '<a href="/privacy.html"' + a + ">" + s.p + "</a>";
  };
  var C = window.Consent = {
    html: function (id, lang) {
      return '<label class="cst"><input type="checkbox" id="' + id + '" data-consent' + (saved() ? " checked" : "") + '><span class="cst-t">' + inner(lang) + "</span></label>";
    },
    msg: function (lang) { return pick(lang).err; },
    ok: function (id) { var c = document.getElementById(id); return !!(c && c.checked); },
    fail: function (id) { var c = document.getElementById(id); if (c) { c.setAttribute("aria-invalid", "true"); try { c.focus({ preventScroll: false }); } catch (e) {} } return false; },
    relabel: function (lang) { var n = document.querySelectorAll(".cst-t"); for (var i = 0; i < n.length; i++) n[i].innerHTML = inner(lang); }
  };
  document.addEventListener("change", function (e) {
    var t = e.target; if (!t || !t.hasAttribute || !t.hasAttribute("data-consent")) return;
    t.removeAttribute("aria-invalid");
    try { sessionStorage.setItem(KEY, t.checked ? "1" : "0"); } catch (x) {}
    var all = document.querySelectorAll("[data-consent]"); for (var i = 0; i < all.length; i++) all[i].checked = t.checked;
  });
})();
