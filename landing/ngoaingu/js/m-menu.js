/* Menu ☰ mobile gọn (css/m-menu.css): điều hướng = danh sách hàng; CÀI ĐẶT (cỡ chữ, độ tuổi, ngôn ngữ, sáng/tối, góp ý) = 1 hàng 5 nút icon tròn có nhãn nhỏ ở đáy.
   Dựng khi menu mở lần đầu (các dòng gốc .ng-mi-* do theme-lang.js/font-size.js/age-mode.js thêm muộn): nút mới bấm hộ dòng gốc, dòng gốc bị ẩn. */
(function () {
  var d = document, nav = d.querySelector(".ng-links"), vi = d.body.getAttribute("data-lang") !== "en";
  if (!nav) return;
  var P = {
    fs: '<path d="M2 19L7.5 5L13 19M4 14.5h7"/><circle cx="17.5" cy="15" r="3"/><path d="M20.5 12v7"/>',
    ag: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-3.2 3-3.2 15 0 18M12 3c3.2 3 3.2 15 0 18"/>',
    theme: '<g class="m-moon"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></g><g class="m-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19"/></g>',
    fb: '<path d="M4 5h16v11H9l-5 4z"/>',
  };
  var L = vi ? { fs: "Cỡ chữ", ag: "Độ tuổi", fb: "Góp ý", a: "Sáng", b: "Tối" } : { fs: "Text size", ag: "Age mode", fb: "Feedback", a: "Light", b: "Dark" };
  function item(key, label, onClick) {
    var b = d.createElement("button");
    b.type = "button"; b.className = "m-set-b m-set-" + key;
    b.innerHTML = '<span class="m-set-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[key] + "</svg></span><span class=\"m-set-l\">" + label + "</span>";
    b.addEventListener("click", function (e) { e.stopPropagation(); onClick(); });
    return b;
  }
  function proxy(sel) { var o = nav.querySelector(sel); return o ? function () { o.click(); } : null; }
  function closeMenu() { var m = d.querySelector(".ng-menu"); if (m && nav.classList.contains("open")) m.click(); }
  function build() {
    if (nav.querySelector(".m-set")) return;
    var row = d.createElement("div"), langA = nav.querySelector("a.ng-mi-lang");
    row.className = "m-set";
    var fs = proxy(".ng-mi-fs:not(.m-set-b)"), ag = proxy(".ng-mi-ag:not(.m-set-b)"), th = proxy(".ng-mi-theme:not(.m-set-b)");
    if (fs) row.appendChild(item("fs", L.fs, function () { closeMenu(); fs(); }));
    if (ag) row.appendChild(item("ag", L.ag, function () { closeMenu(); ag(); }));
    if (langA) row.appendChild(item("lang", langA.getAttribute("hreflang") === "en" ? "English" : "Tiếng Việt", function () { langA.click(); }));
    if (th) row.appendChild(item("theme", '<span class="m-l-a">' + L.a + '</span><span class="m-l-b">' + L.b + "</span>", function () { th(); }));
    var fb = item("fb", L.fb, function () { var f = d.getElementById("np-fb-btn"); closeMenu(); if (f) f.click(); });
    row.appendChild(fb);
    nav.appendChild(row);
    nav.classList.add("m-menu");
  }
  new MutationObserver(function () { if (nav.classList.contains("open")) build(); }).observe(nav, { attributes: true, attributeFilter: ["class"] });
})();
