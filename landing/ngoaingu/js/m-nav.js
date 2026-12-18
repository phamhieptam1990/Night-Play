/* Điều hướng mobile V3 (mục 11): nút linh vật nổi #m-dict-btn bấm → menu nổi neo trên nút (thay tab bar dưới): ô "Tra từ điển", 4 điểm đến (Luyện · Tình huống · Lộ trình · Từ vựng), hàng cuối "Tôi" (có nhãn) + nút AI chỉ biểu tượng (aria-label/title "Học cùng AI").
   Scrim, chạm ngoài / Esc / Back đóng. API: mNav.toggle() / open() / close(). Trang Học thử (màn gọi) không có nút; có ← nhỏ về trang chủ. CSS: css/m-nav.css */
(function () {
  var d = document, de = d.documentElement, en = d.body.getAttribute("data-lang") === "en" || /^\/en\//.test(location.pathname), root = en ? "/en/ngoaingu/" : "/ngoaingu/", box = null, pushed = false;
  var P = location.pathname;
  var S = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; };
  var T = en ? [["learn/", "Learn"], ["", "Practice"], ["situations/", "Scenes"], ["plans/", "Plan"], ["vocab/", "Words"], ["tools/", "Tools"], ["listening/", "Listening"], ["reading/", "Reading"], ["placement-test/", "Level test"]] : [["hoc/", "Học"], ["", "Luyện"], ["tinh-huong/", "Tình huống"], ["lo-trinh/", "Lộ trình"], ["tu-vung/", "Từ vựng"], ["cong-cu/", "Công cụ"], ["luyen-nghe/", "Luyện nghe"], ["luyen-doc/", "Luyện đọc"], ["kiem-tra-trinh-do/", "Kiểm tra"]];
  var MN = ["learn", "practice", "situations", "plan", "vocab", "tools", "listen", "read", "placement"];
  var MI = function (n) { return '<img class="m-dial-ic" src="/ngoaingu/assets/icons/menu-' + n + '.svg" alt="" width="36" height="36" decoding="async" aria-hidden="true">'; };
  var L = en ? { dict: "Dictionary", me: "Me", net: "Offline · Go online", ai: "Learn with AI", menu: "Menu", close: "Close", g: ["Learn", "Practice & test"] } : { dict: "Tra từ điển", me: "Tôi", net: "Đang offline · Bật online", ai: "Học cùng AI", menu: "Menu", close: "Đóng", g: ["Học", "Luyện tập & kiểm tra"] };
  function brandName() { var b = d.querySelector(".top .brand"); return (b && b.getAttribute("aria-label")) || "Học Vui Ngoại Ngữ"; }
  function btn() { return d.getElementById("m-dict-btn"); }
  function isOpen() { return !!box && !box.hidden; }
  function build() {
    box = d.createElement("div"); box.className = "m-dial"; box.hidden = true;
    var sc = d.createElement("div"), pn = d.createElement("div");
    sc.className = "m-dial-scrim"; pn.className = "m-dial-panel"; pn.setAttribute("role", "menu"); pn.setAttribute("aria-label", L.menu);
    var br = d.createElement("p"); br.className = "m-dial-brand"; br.textContent = brandName();
    var x = d.createElement("button"); x.type = "button"; x.className = "m-dial-x"; x.setAttribute("aria-label", L.close); x.innerHTML = S('<path d="M6 6l12 12M18 6L6 18"/>'); x.addEventListener("click", function () { close(); }); br.appendChild(x);
        var q = d.createElement("button"); q.type = "button"; q.className = "m-dial-search"; q.setAttribute("role", "menuitem");
    q.innerHTML = MI("search") + "<span>" + L.dict + "</span>";
    q.addEventListener("click", function () { close(); if (window.mDict) mDict.open(); });
    /* chỉ hiện khi đang chế độ offline (js/net-flaky.js → ngNet) */
    var nt = d.createElement("button"); nt.type = "button"; nt.className = "m-dial-search m-dial-net"; nt.setAttribute("role", "menuitem"); nt.hidden = true;
    nt.innerHTML = S('<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/>') + "<span>" + L.net + "</span>";
    nt.addEventListener("click", function () { if (window.ngNet) ngNet.goOnline(); close(); });
    var g = d.createElement("div"); g.className = "m-dial-grid";
    var grp = -1;
    T.forEach(function (t, i) {
      var gi = i < 6 ? 0 : 1;
      if (gi !== grp) { grp = gi; var lb = d.createElement("p"); lb.className = "m-dial-lbl"; lb.textContent = L.g[gi]; g.appendChild(lb); }
      var a = d.createElement("a"), h = root + t[0]; a.className = "m-dial-i" + ""; a.href = h; a.setAttribute("role", "menuitem"); a.innerHTML = MI(MN[i]) + "<span>" + t[1] + "</span>";
      if (i === 1 ? P === root || P === root + "index.html" : P.indexOf(h) === 0) a.setAttribute("aria-current", "page");
      g.appendChild(a);
    });
    var r = d.createElement("div"); r.className = "m-dial-row";
    var me = d.createElement("button"); me.type = "button"; me.className = "m-dial-me"; me.setAttribute("role", "menuitem");
    me.innerHTML = MI("me") + "<span>" + L.me + "</span>";
    me.addEventListener("click", function () { close(); if (window.mMe) mMe.open(); });
    var ai = d.querySelector(".top .tools a.btn"), ab = d.createElement("a"); ab.className = "m-dial-ai"; ab.href = ai ? ai.getAttribute("href") : root + (en ? "learn-with-ai/" : "hoc-cung-ai/"); ab.setAttribute("role", "menuitem"); ab.setAttribute("aria-label", L.ai); ab.title = L.ai; ab.innerHTML = MI("ai");
    g.insertBefore(q, g.firstChild); g.insertBefore(nt, g.firstChild); r.append(me, ab); pn.append(br, g, r); box.append(sc, pn); d.body.appendChild(box);
    sc.addEventListener("click", function () { close(); });
  }
  function open() {
    if (isOpen()) return;
    if (!box) build();
    var nb = box.querySelector(".m-dial-net"); if (nb) nb.hidden = !(window.ngNet && ngNet.off());
    box.hidden = false; de.classList.add("ng-dial-open");
    if (btn()) btn().setAttribute("aria-expanded", "true");
    try { history.pushState({ mNav: 1 }, ""); pushed = true; } catch (e) {}
    var f = box.querySelector(".m-dial-search:not(.m-dial-net)"); if (f) f.focus({ preventScroll: true });
  }
  function close(fromPop) {
    if (!isOpen()) return;
    box.classList.add("out"); de.classList.remove("ng-dial-open");
    if (btn()) btn().setAttribute("aria-expanded", "false");
    var b = box; setTimeout(function () { b.hidden = true; b.classList.remove("out"); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 160);
    if (pushed && !fromPop) { pushed = false; try { history.back(); } catch (e) {} } else pushed = false;
    if (btn()) btn().focus({ preventScroll: true });
  }
  window.addEventListener("popstate", function () { if (isOpen()) close(true); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen()) close(); });
  window.mNav = { open: open, close: close, toggle: function () { isOpen() ? close() : open(); }, isOpen: isOpen };
  /* Học thử (màn gọi): không có nút nổi, thêm ← nhỏ về trang chủ */
  if (/\/(hoc-cung-ai|learn-with-ai)\/?$/.test(P)) {
    var go = function () { var a = d.createElement("a"); a.className = "m-home-back"; a.href = root; a.setAttribute("aria-label", en ? "Back to home" : "Về trang chủ"); a.innerHTML = S('<path d="M15 5l-7 7 7 7"/>'); d.body.appendChild(a); };
    if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", go); else go();
  }
})();
