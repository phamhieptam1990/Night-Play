/* Tab bar dưới (mobile ≤600px, V2 mục 10.1): Luyện | Tình huống | Lộ trình | Từ vựng | Tôi. 4 tab đầu là liên kết thật (đổi trang, View Transitions bằng CSS), "Tôi" mở sheet (js/m-me.js).
   Nạp mọi trang Ngoại Ngữ (build.js; goi-ai thêm tay). CSS: css/m-tabbar.css. Ẩn ở màn gọi Học thử (body.tp-focus) và khi hội thoại toàn màn hình. */
(function () {
  var d = document, en = d.body.getAttribute("data-lang") === "en" || /^\/en\//.test(location.pathname), root = en ? "/en/ngoaingu/" : "/ngoaingu/";
  var U = en ? { sit: root + "situations/", plan: root + "plans/", voc: root + "vocab/" } : { sit: root + "tinh-huong/", plan: root + "lo-trinh/", voc: root + "tu-vung/" };
  var S = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; };
  var T = [
    { k: "home", h: root, l: en ? "Practice" : "Luyện", i: S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>') },
    { k: "sit", h: U.sit, l: en ? "Scenes" : "Tình huống", i: S('<path d="M4 5h16v11H9l-5 4z"/>') },
    { k: "plan", h: U.plan, l: en ? "Plan" : "Lộ trình", i: S('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>') },
    { k: "voc", h: U.voc, l: en ? "Words" : "Từ vựng", i: S('<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/>') },
    { k: "me", h: "", l: en ? "Me" : "Tôi", i: S('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>') },
  ];
  function build() {
    if (d.querySelector(".m-tabbar")) return;
    var nav = d.createElement("nav"), p = location.pathname;
    nav.className = "m-tabbar"; nav.setAttribute("aria-label", en ? "Main" : "Chính");
    T.forEach(function (t) {
      var e = d.createElement(t.h ? "a" : "button");
      e.className = "m-ti"; e.dataset.k = t.k; e.innerHTML = t.i + "<span>" + t.l + "</span>";
      if (t.h) { e.href = t.h; if (t.k === "home" ? p === t.h || p === t.h + "index.html" : p.indexOf(t.h) === 0) e.setAttribute("aria-current", "page"); } else { e.type = "button"; e.setAttribute("aria-haspopup", "dialog"); }
      nav.appendChild(e);
    });
    d.body.appendChild(nav);
    nav.querySelector('[data-k="me"]').addEventListener("click", function () { if (window.mMe) mMe.open(); });
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", build); else build();
})();
