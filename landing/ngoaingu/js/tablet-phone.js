/* "Giao diện điện thoại" cho máy tính bảng (iPad…): khoá ng-phone-ui = "1" ⇒ trang ngoài cùng chỉ dựng KHUNG ĐIỆN THOẠI: một <iframe> cùng địa chỉ, cao
   100dvh, rộng min(450px,100vw), căn giữa (dọc và ngang đều được); bên trong iframe CSS/JS @media (max-width:599px) của bản điện thoại tự chạy. Chỉ hợp
   lệ trên máy cảm ứng, cạnh ngắn màn hình 601–1366. Khung (top): window.stop() ngay trong <head> ⇒ không chạy app 2 lần. Trong iframe: đồng bộ địa chỉ +
   tiêu đề lên trang ngoài (replaceState), liên kết ra ngoài mở ở trang ngoài. API: window.ngPhoneUi = { ok, on(), set(v), row(), ask() }. Đổi công tắc ⇒
   tải lại trang ngoài. Toast gợi ý một lần (khoá ng-phone-ask). */
(function () {
  var KEY = "ng-phone-ui", ASK = "ng-phone-ask", W = 450, de = document.documentElement, vi = /^vi/i.test(de.lang || "vi");
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var s = window.screen || {}, lo = Math.min(s.width || 0, s.height || 0);
  var ok = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches) && lo >= 601 && lo <= 1366;
  var framed = false; try { framed = window.top !== window && !!window.top.document; } catch (e) {}
  if (!ok || (framed && !window.top.ngPhoneShell)) return void (window.ngPhoneUi = { ok: false, on: function () { return false; }, set: function () {}, row: function () {}, ask: function () {} });
  var on = get(KEY) === "1";
  if (framed) de.classList.add("ng-phone-ui");
  function topReload() { try { (framed ? window.top : window).location.reload(); } catch (e) { location.reload(); } }
  /* ---------- KHUNG (trang ngoài) ---------- */
  if (!framed && on) {
    window.ngPhoneShell = true; de.classList.add("ng-shell");
    try { window.stop(); } catch (e) {}
    var dark = get("theme") === "dark";   /* nền tạm TRƯỚC khi iframe tải, theo sáng/tối đã lưu */
    var bg = dark ? "radial-gradient(120% 80% at 50% 0%,#12353f,#0a1020)" : "linear-gradient(180deg,#cdf3f7,#a9e4ee)";
    de.style.cssText = "height:100%;background:" + bg + ";overflow:hidden";
    var body = document.body || de.appendChild(document.createElement("body"));
    body.style.cssText = "margin:0;height:100%;display:flex;justify-content:center;background:transparent;overflow:hidden";
    var f = document.createElement("iframe");
    f.className = "ng-shell-frame"; f.title = document.title; f.src = location.href;
    f.setAttribute("allow", "microphone; autoplay; clipboard-write; fullscreen");
    f.style.cssText = "border:0;display:block;width:min(" + W + "px,100vw);height:100dvh;max-height:100%;background:transparent;box-shadow:0 0 60px rgba(0,0,0,.45)";
    function paint() {   /* nền hai bên = nền persona/sáng-tối của trang trong khung */
      try {
        var d = f.contentDocument, cb = getComputedStyle(d.body), ch = getComputedStyle(d.documentElement);
        var img = cb.backgroundImage !== "none" ? cb.backgroundImage : ch.backgroundImage;
        var col = cb.backgroundColor !== "rgba(0, 0, 0, 0)" ? cb.backgroundColor : ch.backgroundColor;
        if (img === "none" && col === "rgba(0, 0, 0, 0)") return;
        de.style.backgroundImage = img; de.style.backgroundColor = col; de.style.backgroundAttachment = "fixed";
        document.title = d.title; f.title = d.title;
      } catch (e) {}
    }
    f.addEventListener("load", function () {
      paint(); [200, 800, 2000].forEach(function (t) { setTimeout(paint, t); });
      try { new MutationObserver(paint).observe(f.contentDocument.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-persona", "class", "style"] }); } catch (e) {}
    });
    body.appendChild(f);
    window.addEventListener("storage", function (e) { if (e.key === KEY) location.reload(); });
    return void (window.ngPhoneUi = { ok: true, on: function () { return true; }, set: function (v) { put(KEY, v ? "1" : "0"); location.reload(); }, row: function () {}, ask: function () {} });
  }
  /* ---------- TRONG KHUNG: đồng bộ địa chỉ, tiêu đề; liên kết ngoài ---------- */
  if (framed) {
    var top_ = window.top;
    var sync = function () { try { top_.history.replaceState(null, "", location.href); top_.document.title = document.title; } catch (e) {} };
    ["pushState", "replaceState"].forEach(function (m) {
      var o = history[m]; history[m] = function () { var r = o.apply(this, arguments); sync(); return r; };
    });
    window.addEventListener("popstate", sync); window.addEventListener("hashchange", sync); sync();
    document.addEventListener("DOMContentLoaded", sync);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (a && !a.target && a.origin && a.origin !== location.origin && /^https?:/.test(a.href)) a.target = "_top";
    }, true);
  }
  /* ---------- Công tắc + gợi ý (trang thường và trong khung) ---------- */
  window.addEventListener("storage", function (e) { if (e.key === KEY && !framed) location.reload(); });
  var L = vi ? { q: "Dùng giao diện điện thoại?", y: "Bật", n: "Không", t: "Giao diện điện thoại", d: "Hiện một cột như trên điện thoại, căn giữa màn hình." }
             : { q: "Use the phone layout?", y: "Turn on", n: "No", t: "Phone layout", d: "Shows one centered column, like on a phone." };
  var api = window.ngPhoneUi = {
    ok: true, text: L,
    on: function () { return get(KEY) === "1"; },
    set: function (v) { put(KEY, v ? "1" : "0"); put(ASK, "1"); topReload(); },
    ask: function () {
      if (framed || get(ASK) || get(KEY) !== null || document.getElementById("ngPhoneAsk")) return;
      var t = document.createElement("div"); t.id = "ngPhoneAsk"; t.className = "ng-phone-ask"; t.setAttribute("role", "status");
      t.innerHTML = '<span></span><button type="button" class="y"></button><button type="button" class="n"></button>';
      t.firstChild.textContent = L.q; t.querySelector(".y").textContent = L.y; t.querySelector(".n").textContent = L.n;
      function close() { put(ASK, "1"); document.removeEventListener("keydown", esc); t.remove(); }
      function esc(e) { if (e.key === "Escape") close(); }
      t.querySelector(".y").onclick = function () { api.set(true); };
      t.querySelector(".n").onclick = close;
      document.addEventListener("keydown", esc); document.body.appendChild(t);
    }
  };
  api.row = function () {   /* hàng công tắc trong popup "Aa" (trang ngoài, chưa bật) */
    var r = document.createElement("div"), b = document.createElement("button"), p = document.createElement("p"), l = document.createElement("span");
    r.className = "ng-phone-row"; b.type = "button"; b.className = "pn-sw"; b.setAttribute("role", "switch"); b.setAttribute("aria-label", L.t);
    b.setAttribute("aria-checked", String(api.on())); p.textContent = L.d; l.textContent = L.t;
    b.onclick = function (e) { e.stopPropagation(); api.set(!api.on()); };
    r.append(l, b, p); return r;
  };
  document.addEventListener("DOMContentLoaded", function () { setTimeout(api.ask, 1200); });
})();
