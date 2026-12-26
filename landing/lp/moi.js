/* /moi/: dải chọn hero (tab, dùng được bằng phím, không tự xoay), bộ lọc dòng thời gian, nhớ ngôn ngữ. Không JS vẫn đọc đủ nội dung. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, lang = d.body.getAttribute("data-lang");
  var all = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  root.classList.add("mo-js");
  var tabs = all(".mh-pick [role=tab]"), slides = all(".mh-slide");
  var phone = matchMedia("(max-width: 599px)");
  function pick(i, focus) {
    tabs.forEach(function (t, n) { t.setAttribute("aria-selected", String(n === i)); t.tabIndex = n === i ? 0 : -1; });
    slides.forEach(function (s, n) { s.classList.toggle("on", n === i); var im = s.querySelector("img"); if (n === i && im) im.loading = "eager"; });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    slides[i].setAttribute("role", "tabpanel"); slides[i].setAttribute("aria-labelledby", t.id);
    t.addEventListener("click", function () { pick(i); });
    t.addEventListener("keydown", function (e) {
      var n = tabs.length, to = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i + n - 1) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
      if (to >= 0) { e.preventDefault(); pick(to, true); }
    });
  });
  /* neo #id trỏ tới mục đang ẩn trong hero thì mở đúng mục đó */
  function fromHash() { var i = slides.map(function (s) { return "#" + s.id; }).indexOf(location.hash); if (i > 0 && !phone.matches) pick(i); }
  addEventListener("hashchange", fromHash); fromHash();

  var tl = d.querySelector(".mt");
  all(".mt-filter button").forEach(function (b, n, list) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-f"); tl.setAttribute("data-f", f);
      list.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      all(".mt-month", tl).forEach(function (m) { m.classList.toggle("none", f !== "all" && !m.querySelector('.mt-row[data-cat="' + f + '"]')); });
    });
  });

  /* ngôn ngữ: bấm công tắc thì nhớ lựa chọn và vị trí cuộn; lần đầu vào bản khác với lựa chọn đã lưu thì chuyển sang bản đó */
  try {
    var y = sessionStorage.getItem("np-moi-y"); sessionStorage.removeItem("np-moi-y");
    if (y) { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; addEventListener("load", function () { scrollTo({ top: +y, behavior: "instant" }); }); }
    all("[data-set-lang]").forEach(function (a) {
      a.addEventListener("click", function () {
        localStorage.setItem("lang", a.getAttribute("data-set-lang")); sessionStorage.setItem("lsel", "1"); sessionStorage.setItem("np-moi-y", String(Math.round(scrollY)));
      });
    });
    var s = localStorage.getItem("lang"), alt = s && d.querySelector('link[rel=alternate][hreflang="' + s + '"]');
    if ((s === "vi" || s === "en") && s !== lang && alt && !sessionStorage.getItem("lsel")) { sessionStorage.setItem("lsel", "1");
      /* chuyển hướng ngôn ngữ thì không làm hiệu ứng chuyển trang (hiệu ứng chặn thao tác trong lúc chạy) */
      addEventListener("pageswap", function (e) { if (e.viewTransition) e.viewTransition.skipTransition(); });
      location.replace(new URL(alt.href).pathname);
    }
  } catch (e) {}
})();
