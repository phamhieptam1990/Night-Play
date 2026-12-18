/* Nhóm "Cài đặt" trong sheet "Tôi" (js/m-me.js): điều khiển NGAY TẠI HÀNG, sheet không đóng khi đổi.
   Giao diện Sáng|Tối (bấm hộ #themeBtn) · Ngôn ngữ VI|EN (chuyển trang) · Cỡ chữ A− 100% A+ (bấm hộ nút ẩn trong .fs-pop) · Độ tuổi Trẻ em|Người lớn (tải lại trang).
   Đổi ngôn ngữ / độ tuổi phải tải trang ⇒ đặt cờ sessionStorage "m-me-open" để trang mới tự mở lại sheet. CSS: css/m-me-set.css (tự nạp). */
(function () {
  var d = document, de = d.documentElement, FLAG = "m-me-open";
  if (!d.querySelector('link[href="/ngoaingu/css/m-me-set.css"]')) {
    var l = d.createElement("link"); l.rel = "stylesheet"; l.href = "/ngoaingu/css/m-me-set.css"; d.head.appendChild(l);
  }
  function reopenNext() { try { sessionStorage.setItem(FLAG, "1"); } catch (e) {} }
  function seg(label, opts, cur, pick) {
    var g = d.createElement("div"); g.className = "m-seg"; g.setAttribute("role", "radiogroup"); g.setAttribute("aria-label", label);
    opts.forEach(function (o) {
      var b = d.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.textContent = o[1];
      if (o[2]) b.setAttribute("aria-label", o[2]);
      b.dataset.v = o[0];
      b.addEventListener("click", function () { if (b.getAttribute("aria-checked") !== "true") pick(o[0], g); });
      g.appendChild(b);
    });
    paint(g, cur);
    return g;
  }
  function paint(g, v) { [].forEach.call(g.children, function (b) { b.setAttribute("aria-checked", String(b.dataset.v === v)); }); }
  function row(L, IC, key, label, ctl) {
    var r = d.createElement("div"), t = IC[key];
    r.className = "m-me-row m-me-set";
    r.innerHTML = (t ? '<i class="m-me-i" style="background:' + t[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + t[1] + "</svg></i>" : "") + '<span class="m-me-l"></span>';
    r.querySelector(".m-me-l").textContent = label;
    r.appendChild(ctl);
    return r;
  }
  var PCT = ["92%", "100%", "115%", "130%", "150%"];
  function sizer(L) {
    var w = d.createElement("div"), dn = d.createElement("button"), up = d.createElement("button"), v = d.createElement("span");
    w.className = "m-fs-step";
    dn.type = up.type = "button"; dn.textContent = "A"; up.textContent = "A"; up.className = "big";
    dn.setAttribute("aria-label", L.fsDn); up.setAttribute("aria-label", L.fsUp);
    v.setAttribute("aria-live", "polite");
    function show() {
      var i = parseInt(de.dataset.ngFs || "1", 10) || 0;
      v.textContent = PCT[i] || "100%"; dn.disabled = i <= 0; up.disabled = i >= PCT.length - 1;
    }
    function hit(sel) { var b = d.querySelector(".fs-pop " + sel); if (b) b.click(); show(); }
    dn.addEventListener("click", function (e) { e.stopPropagation(); hit(".fs-b:not(.big)"); });
    up.addEventListener("click", function (e) { e.stopPropagation(); hit(".fs-b.big"); });
    w.append(dn, v, up); show();
    return w;
  }
  /* Chữ dễ đọc: công tắc .pn-sw + 1 dòng mô tả; trạng thái ở window.ngRead (js/font-size.js) */
  function easy(L, IC, en) {
    var r = d.createElement("div"), b = d.createElement("button"), t = d.createElement("p");
    r.className = "m-me-row m-me-set";
    IC.er = IC.er || ["#8b5cf6", '<path d="M4 6h16M4 12h10M4 18h16"/>'];
    r.innerHTML = '<i class="m-me-i" style="background:' + IC.er[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + IC.er[1] + "</svg></i>" +
      '<span class="m-me-l"></span>';
    r.querySelector(".m-me-l").textContent = en ? "Easy-read text" : "Chữ dễ đọc";
    b.type = "button"; b.className = "pn-sw"; b.setAttribute("role", "switch"); b.setAttribute("aria-label", en ? "Easy-read text" : "Chữ dễ đọc");
    t.className = "m-me-d";
    t.textContent = en ? "Wider spacing, taller lines, no italics or all-caps." : "Giãn chữ, giãn dòng, bỏ chữ nghiêng và chữ in hoa.";
    function sync() { b.setAttribute("aria-checked", String(!!window.ngRead())); }
    r.addEventListener("click", function () { window.ngRead(!window.ngRead()); sync(); });   /* cả hàng là vùng chạm (con có pointer-events:none), Enter/Space trên nút cũng nổi bọt lên hàng */
    window.addEventListener("ng-read", sync); sync();
    r.append(b, t); r.classList.add("m-me-er");
    return r;
  }
  /* Giao diện điện thoại (chỉ iPad…, js/tablet-phone.js): công tắc .pn-sw + 1 dòng mô tả */
  function phoneUi(L, IC) {
    var P = window.ngPhoneUi, r = d.createElement("div"), b = d.createElement("button"), t = d.createElement("p");
    r.className = "m-me-row m-me-set m-me-er"; IC.er = IC.er || ["#8b5cf6", '<path d="M4 6h16M4 12h10M4 18h16"/>'];
    r.innerHTML = '<i class="m-me-i" style="background:' + IC.er[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + IC.er[1] + '</svg></i><span class="m-me-l"></span>';
    r.querySelector(".m-me-l").textContent = P.text.t;
    b.type = "button"; b.className = "pn-sw"; b.setAttribute("role", "switch"); b.setAttribute("aria-label", P.text.t); b.setAttribute("aria-checked", String(P.on()));
    t.className = "m-me-d"; t.textContent = P.text.d;
    r.addEventListener("click", function () { P.set(!P.on()); });
    r.append(b, t); return r;
  }
  /* Hỗ trợ mù màu: 3 lựa chọn Tắt | Đỏ-lục | Xanh-vàng (js/colorblind.js, html[data-ng-cb]); hàng xuống dòng để 3 nút đủ rộng */
  function cbRow(L, IC) {
    var T = ngCb.text; IC.cb = IC.cb || ["#0ea5e9", '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M12 8h5M12 16h5"/>'];
    var r = row(L, IC, "cb", T.t, seg(T.t, ngCb.modes.map(function (m) { return [m, T[m || "off"]]; }), ngCb() || "", function (v, s) { ngCb(v); paint(s, v); }));
    r.classList.add("m-me-cb"); window.addEventListener("ng-cb", function () { paint(r.querySelector(".m-seg"), ngCb() || ""); });
    return r;
  }
  /* Giọng thật cho nút loa: Bật | Tắt (js/real-voice-set.js, khoá ng-real-voice) */
  function rvRow(L, IC) {
    var T = ngRealVoice.text; IC.rv = IC.rv || ["#10b981", '<path d="M4 10v4h3l5 4V6L7 10H4z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>'];
    var cur = function () { return ngRealVoice() ? "1" : "0"; };
    var r = row(L, IC, "rv", T.t, seg(T.t, [["1", T.on], ["0", T.off]], cur(), function (v, s) { ngRealVoice(v === "1"); paint(s, v); }));
    r.classList.add("m-me-cb"); window.addEventListener("ng-real-voice", function () { paint(r.querySelector(".m-seg"), cur()); });
    return r;
  }
  /* Giọng đọc nam/nữ của nút loa (chỉ hiện khi Giọng thật BẬT) */
  function rgRow(L, IC) {
    var G = ngRealVoice.gtext; IC.rg = IC.rg || ["#10b981", '<circle cx="12" cy="8" r="4"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>'];
    var r = row(L, IC, "rg", G.t, seg(G.t, [["f", G.f], ["m", G.m]], ngRealVoice.gender(), function (v, s) { ngRealVoice.gender(v); paint(s, v); }));
    r.classList.add("m-me-cb");
    var sync = function () { r.hidden = !ngRealVoice(); paint(r.querySelector(".m-seg"), ngRealVoice.gender()); };
    window.addEventListener("ng-real-voice", sync); sync();
    return r;
  }
  /* Kết nối Online | Offline (js/net-flaky.js → ngNet) */
  function netRow(L, IC) {
    var T = ngNet.text; IC.nt = IC.nt || ["#0ea5e9", '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/>'];
    var cur = function () { return ngNet.off() ? "1" : "0"; };
    var r = row(L, IC, "nt", T.t, seg(T.t, [["0", T.on], ["1", T.off]], cur(), function (v, s) { ngNet.set(v === "1"); paint(s, v); }));
    r.classList.add("m-me-cb"); window.addEventListener("ng-offline", function () { paint(r.querySelector(".m-seg"), cur()); });
    return r;
  }
  window.mMeSet = function (L, IC, en) {
    var g = d.createElement("div"); g.className = "m-me-g";
    var th = d.querySelector("#themeBtn,[data-theme-toggle]");
    if (th) g.appendChild(row(L, IC, "theme", L.theme, seg(L.theme, [["light", L.lt], ["dark", L.dk]], de.dataset.theme === "dark" ? "dark" : "light", function (v, s) {
      th.click();
      setTimeout(function () { paint(s, de.dataset.theme === "dark" ? "dark" : "light"); }, 30);
    })));
    var lg = d.querySelector(".top .tools a.lang");
    if (lg) g.appendChild(row(L, IC, "lang", L.lang, seg(L.lang, [["vi", "VI", "Tiếng Việt"], ["en", "EN", "English"]], en ? "en" : "vi", function () {
      reopenNext(); location.href = lg.href;
    })));
    if (d.querySelector(".fs-pop .fs-b")) g.appendChild(row(L, IC, "fs", L.fs, sizer(L)));
    if (window.ngRead) g.appendChild(easy(L, IC, en));
    if (window.ngCb) g.appendChild(cbRow(L, IC));
    if (window.ngRealVoice) { g.appendChild(rvRow(L, IC)); g.appendChild(rgRow(L, IC)); }
    if (window.ngNet) g.appendChild(netRow(L, IC));
    if (window.ngPhoneUi && ngPhoneUi.ok) g.appendChild(phoneUi(L, IC));
    var ag = d.querySelector(".ag-pop .ag-opt"), age = de.dataset.age;
    if (ag) g.appendChild(row(L, IC, "ag", L.ag, seg(L.ag, [["kid", L.kid], ["teen", L.teen]], age, function (v, s) {
      var o = d.querySelector('.ag-pop .ag-opt[data-v="' + v + '"]');
      if (!o) return;
      paint(s, v); reopenNext(); o.click();
    })));
    return g;
  };
  /* Hỏi đáp: khu #hoidap chỉ có ở trang chủ và bị ẩn trên mobile ⇒ lấy .faq (tại chỗ hoặc tải trang chủ) và mở toàn màn hình bằng mFs */
  window.mMeSet.faq = function (href, title) {
    var host = d.createElement("div"); host.className = "m-faq";
    function show(faq) {
      if (!faq) { location.href = href; return; }
      var c = faq.cloneNode(true);
      [].forEach.call(c.querySelectorAll("details"), function (x) { x.open = false; });
      host.appendChild(c);
      if (!(window.mFs && mFs.open(host, { title: title }))) location.href = href;
    }
    var here = d.querySelector("#hoidap .faq");
    if (here) return show(here);
    fetch(href.split("#")[0]).then(function (r) { return r.text(); }).then(function (t) {
      show(new DOMParser().parseFromString(t, "text/html").querySelector("#hoidap .faq"));
    }).catch(function () { location.href = href; });
  };
  window.mMeSet.pending = function () { try { var f = sessionStorage.getItem(FLAG); sessionStorage.removeItem(FLAG); return !!f; } catch (e) { return false; } };
})();
