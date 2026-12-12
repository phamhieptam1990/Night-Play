/* Điều hướng mobile V3 (mục 11): nút linh vật nổi #m-dict-btn bấm → menu nổi neo trên nút (thay tab bar dưới): ô "Tra từ điển", 4 điểm đến (Luyện · Tình huống · Lộ trình · Từ vựng), hàng cuối "Tôi" + "✦ Học cùng AI".
   Scrim, chạm ngoài / Esc / Back đóng. API: mNav.toggle() / open() / close(). Trang Học thử (màn gọi) không có nút; có ← nhỏ về trang chủ. CSS: css/m-nav.css */
(function () {
  var d = document, de = d.documentElement, en = d.body.getAttribute("data-lang") === "en" || /^\/en\//.test(location.pathname), root = en ? "/en/ngoaingu/" : "/ngoaingu/", box = null, pushed = false;
  var P = location.pathname;
  var S = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; };
  var T = en ? [["learn/", "Learn"], ["", "Practice"], ["situations/", "Scenes"], ["plans/", "Plan"], ["vocab/", "Words"], ["tools/", "Tools"]] : [["hoc/", "Học"], ["", "Luyện"], ["tinh-huong/", "Tình huống"], ["lo-trinh/", "Lộ trình"], ["tu-vung/", "Từ vựng"], ["cong-cu/", "Công cụ"]];
  var IC = [S('<path d="M3 7l9-4 9 4-9 4z"/><path d="M7 9v5c0 1.7 2.2 3 5 3s5-1.3 5-3V9M21 7v6"/>'), S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'), S('<path d="M4 5h16v11H9l-5 4z"/>'), S('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'), S('<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/>'), S('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>')];
  var L = en ? { dict: "Dictionary", me: "Me", ai: "Learn with AI", menu: "Menu" } : { dict: "Tra từ điển", me: "Tôi", ai: "Học cùng AI", menu: "Menu" };
  function brandName() { var b = d.querySelector(".top .brand"); return (b && b.getAttribute("aria-label")) || "Học Vui Ngoại Ngữ"; }
  function btn() { return d.getElementById("m-dict-btn"); }
  function isOpen() { return !!box && !box.hidden; }
  function build() {
    box = d.createElement("div"); box.className = "m-dial"; box.hidden = true;
    var sc = d.createElement("div"), pn = d.createElement("div");
    sc.className = "m-dial-scrim"; pn.className = "m-dial-panel"; pn.setAttribute("role", "menu"); pn.setAttribute("aria-label", L.menu);
    var br = d.createElement("p"); br.className = "m-dial-brand"; br.textContent = brandName();
    var st = d.createElement("div"); st.className = "m-dial-stats"; br.appendChild(st);
    var q = d.createElement("button"); q.type = "button"; q.className = "m-dial-search"; q.setAttribute("role", "menuitem");
    q.innerHTML = S('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>') + "<span>" + L.dict + "</span>";
    q.addEventListener("click", function () { close(); if (window.mDict) mDict.open(); });
    var g = d.createElement("div"); g.className = "m-dial-grid";
    T.forEach(function (t, i) {
      var a = d.createElement("a"), h = root + t[0]; a.className = "m-dial-i" + (i === 0 || i === 5 ? " m-dial-wide" : ""); a.href = h; a.setAttribute("role", "menuitem"); a.innerHTML = IC[i] + "<span>" + t[1] + "</span>";
      if (i === 1 ? P === root || P === root + "index.html" : P.indexOf(h) === 0) a.setAttribute("aria-current", "page");
      g.appendChild(a);
    });
    var r = d.createElement("div"); r.className = "m-dial-row";
    var me = d.createElement("button"); me.type = "button"; me.className = "m-dial-me"; me.setAttribute("role", "menuitem");
    me.innerHTML = S('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>') + "<span>" + L.me + "</span>";
    me.addEventListener("click", function () { close(); if (window.mMe) mMe.open(); });
    var ai = d.querySelector(".top .tools a.btn"), ab = d.createElement("a"); ab.className = "m-dial-ai"; ab.href = ai ? ai.getAttribute("href") : root + (en ? "learn-with-ai/" : "hoc-cung-ai/"); ab.setAttribute("role", "menuitem"); ab.textContent = "✦ " + L.ai;
    r.append(me, ab); pn.append(br, q, g, r); box.append(sc, pn); d.body.appendChild(box);
    sc.addEventListener("click", function () { close(); });
  }
  /* 🔥⚡ (chuỗi ngày/điểm): lấy từ .ng-pill của khung luyện (chỉ trang chủ có), tải lại mỗi lần mở */
  function stats() {
    var o = d.querySelector("#hoc .ng-pill") || d.querySelector(".m-pagebar-r"), st = box.querySelector(".m-dial-stats");
    st.innerHTML = o ? o.innerHTML : ""; if (o && o.getAttribute("aria-label")) st.setAttribute("aria-label", o.getAttribute("aria-label"));
  }
  function open() {
    if (isOpen()) return;
    if (!box) build();
    stats();
    box.hidden = false; de.classList.add("ng-dial-open");
    if (btn()) btn().setAttribute("aria-expanded", "true");
    try { history.pushState({ mNav: 1 }, ""); pushed = true; } catch (e) {}
    var f = box.querySelector(".m-dial-search"); if (f) f.focus({ preventScroll: true });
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
