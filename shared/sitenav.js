/* Menu dùng chung Play Hub. Nhúng: <link rel="stylesheet" href="/shared/sitenav.css"> + <script src="/shared/sitenav.js" defer data-active="vu-tru" data-glass="dark"></script>
   - data-active: vu-tru | hoc | ngoaingu | tinhoc | game (bỏ trống thì tự đoán theo đường dẫn; trang chủ không mục nào sáng)
   - data-glass="dark": ép kính tối (trang cảnh 3D); mặc định theo html[data-theme] (khoá localStorage "theme", cùng với phần còn lại của site)
   - data-mount="body": chèn thanh trên làm con đầu của <body> (mặc định). Trang tự chừa chỗ: biến --sn-top-h (>=900px) và --sn-dock-h (<900px) đặt trên <html>.
   Ngôn ngữ: lấy <link rel="alternate" hreflang> của trang; không có thì chỉ lưu khoá "lang" và bắn sự kiện window "sitenav:lang". Tìm kiếm nạp lười từ sitenav-search.js. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, me = d.currentScript || {}, ds = me.dataset || {};
  var EN = /^en/i.test(root.lang || "vi") || /^\/en(\/|$)/.test(location.pathname), L = EN ? "en" : "vi";
  var I = {
    vu: '<path d="M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z"/><path d="M3.2 15.2c-1.3-2 3-6 9.6-8.6 5.2-2 8.6-1.8 8 .5-.5 2-4 5.6-9.4 7.9-4.1 1.7-7.4 1.9-8.2.2z" transform="rotate(8 12 12)"/>',
    hoc: '<path d="M12 6.5c-2-1.4-4.6-2-7.5-1.8v12.6c2.9-.2 5.5.4 7.5 1.8 2-1.4 4.6-2 7.5-1.8V4.7c-2.9-.2-5.5.4-7.5 1.8z"/><path d="M12 6.5v12.6"/>',
    ngu: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.8V16A2.5 2.5 0 0 1 4 13.5z"/><path d="M8.5 9.5h7M8.5 12.2h4"/>',
    tin: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2.5 19h19M9.5 9.2 7.8 10.5l1.7 1.3M14.5 9.2l1.7 1.3-1.7 1.3"/>',
    game: '<path d="M7.5 8h9a4.5 4.5 0 0 1 4.4 5.4l-.7 3.4a2.4 2.4 0 0 1-4.1 1.2L14.6 16h-5.2l-1.5 2a2.4 2.4 0 0 1-4.1-1.2l-.7-3.4A4.5 4.5 0 0 1 7.5 8z"/><path d="M8 10.8v3M6.5 12.3h3"/><circle cx="15.5" cy="11.5" r=".6"/><circle cx="17.5" cy="13.3" r=".6"/>',
    more: '<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>',
    find: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.6 15.6 20 20"/>',
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20c.8-3.6 3.7-5.6 7.2-5.6s6.4 2 7.2 5.6"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5z"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>'
  };
  var svg = function (k, s) { return '<svg class="sn-ic" viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + "</svg>"; };
  var ITEMS = [
    { id: "vu-tru", ic: "vu", href: ["/vu-tru/", "/en/vu-tru/"], t: ["Khám Phá Vũ Trụ", "Explore the Universe"], s: ["Vũ Trụ", "Universe"], re: /vu-tru/ },
    { id: "hoc", ic: "hoc", href: ["/hoc/", "/en/hoc/"], t: ["Học Vui", "Learn"], s: ["Học Vui", "Learn"], re: /^\/(en\/)?(hoc|learn)(\/|$)/ },
    { id: "ngoaingu", ic: "ngu", href: ["/ngoaingu/", "/en/ngoaingu/"], t: ["Ngoại Ngữ", "Languages"], s: ["Ngoại Ngữ", "Languages"], re: /ngoaingu/ },
    { id: "tinhoc", ic: "tin", href: ["/tinhoc/", "/tinhoc/"], t: ["Tin học", "Computing"], s: ["Tin học", "Computing"], re: /tinhoc/ },
    { id: "game", ic: "game", href: ["/play/", "/play/"], t: ["Game", "Games"], s: ["Game", "Games"], re: /^\/(play|popplay|cozyplay|moi)(\/|$)/ }
  ];
  var T = EN ? { search: "Search", login: "Sign in", lang: "Language", theme: "Dark mode", more: "More", close: "Close", main: "Main menu", ph: "Search planets, countries, lessons, games",
      none: "No results", acct: "Account", themeA: "Light / dark", links: [["/moi/", "What's new"], ["/subscribe.html", "Night Pass"], ["/privacy.html", "Privacy"]] }
    : { search: "Tìm kiếm", login: "Đăng nhập", lang: "Ngôn ngữ", theme: "Giao diện tối", more: "Thêm", close: "Đóng", main: "Menu chính", ph: "Tìm hành tinh, quốc gia, bài học, game",
      none: "Không có kết quả", acct: "Tài khoản", themeA: "Sáng / tối", links: [["/moi/", "Mới"], ["/subscribe.html", "Night Pass"], ["/privacy.html", "Quyền riêng tư"]] };
  var path = location.pathname, active = ds.active || (function () { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].re.test(path)) return ITEMS[i].id; return ""; })();
  var glass = ds.glass ? ' data-glass="' + ds.glass + '"' : "";
  var alt = d.querySelector('link[rel="alternate"][hreflang="' + (EN ? "vi" : "en") + '"]'), altHref = alt ? alt.getAttribute("href").replace(/^https?:\/\/[^/]+/, "") : EN ? "/" : "/en/";
  var acctHref = "/ngoaingu/hoc/";
  function isDark() { return root.dataset.theme === "dark" || (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches); }
  function links(cls) { return ITEMS.map(function (x) { var cur = x.id === active ? ' aria-current="page"' : ""; return '<a class="' + cls + '" href="' + x.href[EN ? 1 : 0] + '"' + cur + (cls === "sn-tab" ? ' aria-label="' + x.t[EN ? 1 : 0] + '">' + svg(x.ic) + "<span>" + x.s[EN ? 1 : 0] + "</span>" : ">" + x.t[EN ? 1 : 0]) + "</a>"; }).join(""); }
  var logo = '<a class="sn-brand" href="' + (EN ? "/en/" : "/") + '" aria-label="Play Hub"><img src="/lp/img/logo.svg" width="30" height="30" alt=""><span>Play Hub</span></a>';
  var top = d.createElement("header"); top.className = "sn sn-glass"; top.setAttribute("data-glass", ds.glass || ""); if (!ds.glass) top.removeAttribute("data-glass");
  top.innerHTML = logo + '<nav class="sn-links" aria-label="' + T.main + '">' + links("sn-link") + '</nav><div class="sn-tools">' +
    '<button class="sn-ib" type="button" data-sn="find" aria-label="' + T.search + '">' + svg("find") + "</button>" +
    '<a class="sn-ib sn-lang" href="' + altHref + '" hreflang="' + (EN ? "vi" : "en") + '" data-sn="lang" aria-label="' + (EN ? "Tiếng Việt" : "English") + '">' + (EN ? "VI" : "EN") + "</a>" +
    '<button class="sn-ib" type="button" data-sn="theme" role="switch" aria-label="' + T.themeA + '" aria-checked="false">' + svg("moon") + "</button>" +
    '<a class="sn-ib sn-login" href="' + acctHref + '" aria-label="' + T.login + '">' + svg("user", 20) + '<span class="sn-login-t">' + T.login + "</span></a></div>";
  var dock = d.createElement("div"); dock.className = "sn-dock"; if (ds.glass) dock.setAttribute("data-glass", ds.glass);
  dock.innerHTML = '<nav class="sn-pill sn-glass" aria-label="' + T.main + '">' + links("sn-tab") + '</nav><button class="sn-more sn-glass" type="button" data-sn="more" aria-label="' + T.more + '" aria-haspopup="dialog" aria-expanded="false">' + svg("more") + "</button>";
  var sheet = d.createElement("div"); sheet.className = "sn-sheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-label", T.more); if (ds.glass) sheet.setAttribute("data-glass", ds.glass);
  sheet.innerHTML = '<div class="sn-grab"></div><div class="sn-list">' +
    '<button class="sn-row" type="button" data-sn="find">' + svg("find") + "<span>" + T.search + "</span></button>" +
    '<a class="sn-row" href="' + acctHref + '">' + svg("user") + "<span>" + T.acct + "</span><small>" + T.login + "</small></a>" +
    '<div class="sn-row">' + svg("globe") + "<span>" + T.lang + '</span><span class="sn-seg"><a href="' + (EN ? altHref : "#") + '" ' + (EN ? "" : 'aria-current="true" ') + 'hreflang="vi" data-sn="lang">Việt</a><a href="' + (EN ? "#" : altHref) + '" ' + (EN ? 'aria-current="true" ' : "") + 'hreflang="en" data-sn="lang">English</a></span></div>' +
    '<div class="sn-row" id="sn-theme-row">' + svg("moon") + "<span>" + T.theme + '</span><button class="sn-sw" type="button" role="switch" data-sn="theme" aria-label="' + T.theme + '" aria-checked="false"></button></div></div>' +
    '<div class="sn-sm">' + T.links.map(function (l) { return '<a href="' + (EN && l[0] === "/moi/" ? "/en/moi/" : l[0]) + '">' + l[1] + "</a>"; }).join("") + "</div>";
  var scrim = d.createElement("div"); scrim.className = "sn-scrim"; if (ds.glass) scrim.setAttribute("data-glass", ds.glass);
  var find = d.createElement("div"); find.className = "sn-find"; find.setAttribute("role", "dialog"); find.setAttribute("aria-label", T.search); if (ds.glass) find.setAttribute("data-glass", ds.glass);
  find.innerHTML = '<div class="sn-fbox">' + svg("find", 20) + '<input type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="' + T.ph + '" aria-label="' + T.search + '"><button class="sn-fx" type="button" data-sn="fclose" aria-label="' + T.close + '">' + svg("x", 20) + '</button></div><ul class="sn-res" role="listbox"></ul>';
  d.body.insertBefore(top, d.body.firstChild); d.body.appendChild(dock); d.body.appendChild(scrim); d.body.appendChild(sheet); d.body.appendChild(find);

  /* giao diện sáng/tối (khoá "theme" dùng chung) */
  function paintTheme() { var dk = isDark(); [].forEach.call(d.querySelectorAll('[data-sn="theme"]'), function (b) { b.setAttribute("aria-checked", dk ? "true" : "false"); }); var t = top.querySelector('[data-sn="theme"]'); if (t) t.innerHTML = svg(dk ? "moon" : "sun"); }
  function toggleTheme() { var n = isDark() ? "light" : "dark"; root.dataset.theme = n; try { localStorage.setItem("theme", n); } catch (e) {} paintTheme(); window.dispatchEvent(new CustomEvent("sitenav:theme", { detail: n })); }
  /* sheet "⋯" */
  var more = dock.querySelector('[data-sn="more"]'), opener = null;
  function sheetSet(o) { sheet.classList.toggle("on", o); scrim.classList.toggle("on", o); more.setAttribute("aria-expanded", o ? "true" : "false"); if (o) { opener = d.activeElement; var f = sheet.querySelector("a,button"); if (f) f.focus(); } else if (opener && opener.focus && !find.classList.contains("on")) opener.focus(); }
  /* tìm kiếm: nạp lười */
  var sLoaded = 0;
  function findSet(o) {
    if (o && sheet.classList.contains("on")) sheetSet(false);
    find.classList.toggle("on", o); scrim.classList.toggle("on", o);
    if (o) { if (!sLoaded) { sLoaded = 1; var s = d.createElement("script"); s.src = (me.src || "/shared/sitenav.js").replace(/sitenav\.js.*$/, "sitenav-search.js"); d.head.appendChild(s); } var i = find.querySelector("input"); i.value = ""; i.dispatchEvent(new Event("input")); setTimeout(function () { i.focus(); }, 30); }
  }
  window.SiteNav = { lang: L, EN: EN, find: find, items: ITEMS, close: function () { findSet(false); } };
  d.addEventListener("click", function (e) {
    var b = e.target.closest("[data-sn]"); if (!b) return; var k = b.getAttribute("data-sn");
    if (k === "theme") toggleTheme();
    else if (k === "more") sheetSet(!sheet.classList.contains("on"));
    else if (k === "find") findSet(true);
    else if (k === "fclose") findSet(false);
    else if (k === "lang") { try { localStorage.setItem("lang", b.getAttribute("hreflang") || (EN ? "vi" : "en")); sessionStorage.setItem("lsel", "1"); } catch (x) {} if (b.getAttribute("href") === "#") e.preventDefault(); window.dispatchEvent(new CustomEvent("sitenav:lang", { detail: b.getAttribute("hreflang") })); }
  });
  scrim.addEventListener("click", function () { sheetSet(false); findSet(false); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (find.classList.contains("on")) findSet(false); else if (sheet.classList.contains("on")) sheetSet(false); } else if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test((d.activeElement || {}).tagName || "")) { e.preventDefault(); findSet(true); } });
  /* thanh trên mờ dần khi cuộn xuống, rõ lại khi cuộn lên */
  var ly = window.scrollY, tk = 0;
  addEventListener("scroll", function () { if (tk) return; tk = requestAnimationFrame(function () { tk = 0; var y = window.scrollY; top.classList.toggle("sn-dim", y > 120 && y > ly); if (y < ly - 4 || y < 120) top.classList.remove("sn-dim"); ly = y; }); }, { passive: true });
  paintTheme();
})();
