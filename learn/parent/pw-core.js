/* MẬT KHẨU PHỤ HUYNH (cổng trang Dành cho phụ huynh). Lưu CỤC BỘ trên máy này; chỉ lưu băm PBKDF2-SHA256 + muối của mật khẩu và của email, không lưu mật khẩu/email thô
   (chỉ lưu dạng che "ab***@gmail.com" để nhắc phụ huynh). Khoá localStorage: learn:pwd = {v,s,h,e,es,eh}. Không nằm trong sao lưu (backup.js loại learn:pwd).
   Quên mật khẩu: nhập đúng email đã đăng ký -> máy chủ gửi mã -> nhập mã đúng (xác nhận ở máy chủ) -> markVerified() -> resetVerified(mật khẩu mới).
   Sai nhiều lần thì khoá chờ (sessionStorage learn:pwt). Cần crypto.subtle (https/localhost); không có thì supported()=false, trang dùng phép tính như cũ.
   API (Promise trừ supported/has/hint/wait): set(pw,email) · check(pw) · change(old,new) · emailMatches(email) · markVerified() · resetVerified(new) · remove(pw) */
(function (root) {
  "use strict";
  var KEY = "learn:pwd", TKEY = "learn:pwt", VKEY = "learn:pwv", ITER = 120000, MIN = 4, MAX = 40, FAILS = 5, LOCK = 60, VALID_MS = 10 * 60 * 1000;
  var st = function () { try { return root.localStorage; } catch (e) { return null; } }, ss = function () { try { return root.sessionStorage; } catch (e) { return null; } };
  var sub = function () { return root.crypto && root.crypto.subtle && root.crypto.getRandomValues ? root.crypto.subtle : null; };
  function b64(a) { var s = ""; new Uint8Array(a).forEach(function (x) { s += String.fromCharCode(x); }); return btoa(s); }
  function unb64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function norm(s) { return String(s == null ? "" : s).normalize("NFC").trim(); }
  function normE(s) { return norm(s).toLowerCase(); }
  var validE = function (e) { return e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); };
  function mask(e) { var i = e.indexOf("@"), l = e.slice(0, i); return l.slice(0, l.length > 2 ? 2 : 1) + "***" + e.slice(i); }
  function hash(text, salt) {
    var enc = new TextEncoder().encode(text);
    return sub().importKey("raw", enc, "PBKDF2", false, ["deriveBits"]).then(function (k) {
      return sub().deriveBits({ name: "PBKDF2", salt: salt, iterations: ITER, hash: "SHA-256" }, k, 256); }).then(b64);
  }
  function load() { try { var o = JSON.parse(st().getItem(KEY)); return o && o.h && o.s && o.eh ? o : null; } catch (e) { return null; } }
  function save(o) { try { st().setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
  function salt() { var s = new Uint8Array(16); root.crypto.getRandomValues(s); return s; }
  function tstate() { try { return JSON.parse(ss().getItem(TKEY)) || { n: 0, until: 0 }; } catch (e) { return { n: 0, until: 0 }; } }
  function wait() { var t = tstate(); return Math.max(0, Math.ceil((t.until - Date.now()) / 1000)); }
  function fail() { var t = tstate(); t.n++; if (t.n >= FAILS) { t.n = 0; t.until = Date.now() + LOCK * 1000; } try { ss().setItem(TKEY, JSON.stringify(t)); } catch (e) {} }
  function okAgain() { try { ss().removeItem(TKEY); } catch (e) {} }
  var bad = function (why) { return Promise.resolve({ ok: false, why: why }); };
  function validPw(pw) { pw = norm(pw); return pw.length >= MIN && pw.length <= MAX; }
  function newHash(o, pw) { var s1 = salt(); return hash(norm(pw), s1).then(function (h) { o.s = b64(s1); o.h = h; return save(o) ? { ok: true } : { ok: false, why: "store" }; }); }
  var API = {
    MIN: MIN, MAX: MAX, KEY: KEY, supported: function () { return !!(sub() && st() && root.TextEncoder); }, has: function () { return !!load(); },
    hint: function () { var o = load(); return o ? o.e || "" : ""; }, wait: wait,
    set: function (pw, email) {
      if (!API.supported()) return bad("nosupport"); if (!validPw(pw)) return bad("short"); email = normE(email); if (!validE(email)) return bad("email");
      var s1 = salt(), s2 = salt(); return Promise.all([hash(norm(pw), s1), hash(email, s2)]).then(function (h) {
        return save({ v: 2, s: b64(s1), h: h[0], e: mask(email), es: b64(s2), eh: h[1] }) ? { ok: true } : { ok: false, why: "store" }; });
    },
    check: function (pw) {
      var o = load(); if (!o) return bad("none"); if (wait() > 0) return bad("wait");
      return hash(norm(pw), unb64(o.s)).then(function (h) { if (h === o.h) { okAgain(); return { ok: true }; } fail(); return { ok: false, why: wait() > 0 ? "wait" : "wrong" }; });
    },
    emailMatches: function (email) {   /* email nhập khi quên có đúng email đã đăng ký không (so ở máy, không gửi đi) */
      var o = load(); if (!o) return bad("none"); email = normE(email); if (!validE(email)) return bad("email"); if (wait() > 0) return bad("wait");
      return hash(email, unb64(o.es)).then(function (h) { if (h === o.eh) return { ok: true }; fail(); return { ok: false, why: wait() > 0 ? "wait" : "nomatch" }; });
    },
    markVerified: function () { try { ss().setItem(VKEY, String(Date.now())); } catch (e) {} },   /* gọi sau khi máy chủ xác nhận mã đúng */
    change: function (oldPw, newPw) {
      var o = load(); if (!o) return bad("none"); if (!validPw(newPw)) return bad("short");
      return API.check(oldPw).then(function (r) { return r.ok ? newHash(o, newPw) : r; });
    },
    resetVerified: function (newPw) {
      var o = load(), t = 0; try { t = +ss().getItem(VKEY); } catch (e) {} if (!o) return bad("none"); if (!(t > 0 && Date.now() - t < VALID_MS)) return bad("unverified"); if (!validPw(newPw)) return bad("short");
      return newHash(o, newPw).then(function (r) { if (r.ok) { try { ss().removeItem(VKEY); } catch (e) {} okAgain(); } return r; });
    },
    remove: function (pw) { return API.check(pw).then(function (r) { if (!r.ok) return r; try { st().removeItem(KEY); } catch (e) {} return { ok: true }; }); }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.ParentPw = API;
})(typeof window !== "undefined" ? window : globalThis);
