/* Sáng/tối (khoá "theme" chung toàn site) + công tắc EN/VI (khoá "lang"), giữ vị trí cuộn khi đổi ngôn ngữ. Theo mẫu landing/lp/landing.js. */
(function () {
  var d = document,
    root = d.documentElement,
    lang = d.body.getAttribute("data-lang");
  [].forEach.call(d.querySelectorAll("#themeBtn,[data-theme-toggle]"), function (b) {
    b.addEventListener("click", function () {
      var t = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = t;
      try {
        localStorage.setItem("theme", t);
      } catch (e) {}
    });
  });
  function blocks() {
    return [].slice.call(d.querySelectorAll("main > section")).concat([].slice.call(d.querySelectorAll("footer.foot")));
  }
  try {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    var sv = JSON.parse(sessionStorage.getItem("ng-lsw") || "null");
    sessionStorage.removeItem("ng-lsw");
    if (sv && Date.now() - sv.t < 15000) {
      var fq = d.querySelectorAll(".faq details");
      (sv.f || []).forEach(function (n) {
        if (fq[n]) fq[n].open = true;
      });
      var tg = blocks()[sv.i];
      if (tg) {
        var go = function () {
          var r = tg.getBoundingClientRect();
          window.scrollTo({ top: Math.max(0, window.scrollY + r.top + sv.o * r.height - 70), behavior: "instant" });
        };
        go();
        addEventListener("load", go);
      }
    }
  } catch (e) {}
  [].forEach.call(d.querySelectorAll("[data-set-lang]"), function (a) {
    a.addEventListener("click", function () {
      if (location.search) a.href = a.getAttribute("href").split("?")[0] + location.search;
      try {
        localStorage.setItem("lang", a.getAttribute("data-set-lang"));
        sessionStorage.setItem("lsel", "1");
        var s = blocks(),
          idx = s.length - 1,
          off = 0;
        for (var i = 0; i < s.length; i++) {
          var r = s[i].getBoundingClientRect();
          if (r.bottom > 70) {
            idx = i;
            off = Math.max(0, Math.min(1, (70 - r.top) / Math.max(1, r.height)));
            break;
          }
        }
        var open = [];
        [].forEach.call(d.querySelectorAll(".faq details"), function (x, n) {
          if (x.open) open.push(n);
        });
        sessionStorage.setItem("ng-lsw", JSON.stringify({ i: idx, o: off, f: open, t: Date.now() }));
      } catch (e) {}
    });
  });
  try {
    var st = localStorage.getItem("lang");
    if ((st === "vi" || st === "en") && st !== lang && !sessionStorage.getItem("lsel") && !/[?&]nolang/.test(location.search)) {
      sessionStorage.setItem("lsel", "1");
      var o = d.querySelector("a.lang");
      if (o) location.replace(o.getAttribute("href").split("?")[0] + location.search + location.hash);
    }
  } catch (e) {}
  /* menu: ĐO chỗ trống thật. Vừa thì hiện menu ngang, không vừa (nhiều liên kết, chữ dài, màn hẹp) thì gom vào nút ☰ (không đè lên tên trang) */
  var nav = d.querySelector(".ng-links"),
    tools = d.querySelector(".top .tools"),
    bar = d.querySelector(".top .bar"),
    brand = d.querySelector(".top .brand");
  if (nav && tools && bar && brand) {
    var btn = d.createElement("button");
    btn.type = "button";
    btn.className = "ico ng-menu";
    btn.setAttribute("aria-label", "Menu");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "ngNav");
    nav.id = "ngNav";
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    tools.appendChild(btn);   // nút ☰ nằm sát PHẢI thanh trên (sau nút Học thử ngay)
    /* Đổi ngôn ngữ + sáng/tối nằm TRONG menu thả xuống khi menu gom (≥ vừa chỗ thì giữ 2 nút ở thanh trên; CSS: nav-icons.css) */
    var langA = d.querySelector(".top .tools a.lang"),
      themeB = d.getElementById("themeBtn"),
      vi = lang === "vi",
      isDark = function () {
        return root.dataset.theme === "dark";
      };
    if (langA) {
      var li = d.createElement("a");
      li.className = "ng-mi ng-mi-lang";
      li.href = langA.getAttribute("href");
      li.setAttribute("hreflang", langA.getAttribute("hreflang") || "");
      li.setAttribute("data-set-lang", langA.getAttribute("data-set-lang") || "");
      li.textContent = langA.getAttribute("aria-label") || langA.textContent;
      nav.appendChild(li);
      li.addEventListener("click", function () {
        if (location.search) li.href = li.getAttribute("href").split("?")[0] + location.search;
        try {
          localStorage.setItem("lang", li.getAttribute("data-set-lang"));
          sessionStorage.setItem("lsel", "1");
        } catch (e) {}
      });
    }
    if (themeB) {
      var ti = d.createElement("button");
      ti.type = "button";
      ti.className = "ng-mi ng-mi-theme";
      var paintT = function () {
        ti.textContent = isDark() ? (vi ? "Giao diện sáng" : "Light theme") : vi ? "Giao diện tối" : "Dark theme";
      };
      ti.addEventListener("click", function () {
        themeB.click();
        paintT();
      });
      paintT();
      nav.appendChild(ti);
    }
    /* 3 nút của thanh trên (bạn đồng hành, cỡ chữ Aa, độ tuổi) cũng nằm trong menu: dòng menu bấm hộ nút gốc (nút gốc do script khác tạo muộn hơn) */
    var extra = [
      ["ptBtn", "pt", vi ? "Chọn bạn đồng hành" : "Pick your buddy", "/ngoaingu/assets/icons/star.svg"],
      ["fsBtn", "fs", vi ? "Cỡ chữ" : "Text size", "/ngoaingu/assets/icons/pencil.svg"],
      ["agBtn", "ag", vi ? "Độ tuổi" : "Age mode", "/ngoaingu/assets/icons/school.svg"],
      ["setBtn", "set", vi ? "Cài đặt khác" : "More settings", "/ngoaingu/assets/icons/settings.svg"],
    ];
    /* menu ngang (đủ chỗ): ☰ vẫn hiện và mở bảng nhỏ chỉ có 3 công cụ này; menu gom: nằm trong bảng chính */
    var xpop = d.createElement("div");
    xpop.className = "ng-links ng-xpop";
    nav.parentNode.appendChild(xpop);
    /* ngôn ngữ + sáng/tối cũng có trong bảng nhỏ này (nút trên thanh đã ẩn hẳn) */
    if (langA) {
      var l2 = nav.querySelector(".ng-mi-lang").cloneNode(true);
      l2.addEventListener("click", function () {
        if (location.search) l2.href = l2.getAttribute("href").split("?")[0] + location.search;
        try {
          localStorage.setItem("lang", l2.getAttribute("data-set-lang"));
          sessionStorage.setItem("lsel", "1");
        } catch (e) {}
      });
      xpop.appendChild(l2);
    }
    if (themeB) {
      var t2 = nav.querySelector(".ng-mi-theme").cloneNode(true);
      t2.addEventListener("click", function () {
        themeB.click();
        t2.textContent = isDark() ? (vi ? "Giao diện sáng" : "Light theme") : vi ? "Giao diện tối" : "Dark theme";
      });
      xpop.appendChild(t2);
    }
    /* thứ tự luôn pt, fs, ag, set ngay trước mục đổi ngôn ngữ (cả khi nút gốc hay "Chế độ tập trung" tới lộn xộn); đúng chỗ thì không đụng DOM */
    var sortExtra = function (host) {
      var ref = host.querySelector(".ng-mi-lang,.m-set,.m-menu-foot");
      for (var i = extra.length - 1; i >= 0; i--) {
        var el = host.querySelector(".ng-mi-" + extra[i][1]);
        if (!el) continue;
        if (el.nextElementSibling !== ref) host.insertBefore(el, ref);
        ref = el;
      }
    };
    var addExtra = function () {
      extra.forEach(function (x) {
        var src = d.getElementById(x[0]);
        if (!src || nav.querySelector(".ng-mi-" + x[1])) return;
        [nav, xpop].forEach(function (host) {
          var b = d.createElement("button");
          b.type = "button";
          b.className = "ng-mi ng-mi-x ng-mi-" + x[1];
          b.style.setProperty("--i", "url(" + x[3] + ")");
          b.textContent = x[2];
          b.addEventListener("click", function (e) {
            e.stopPropagation();
            setMenu(false);
            src.click();
          });
          host.insertBefore(b, host.querySelector(".ng-mi-lang") || null);
        });
      });
      sortExtra(nav);
      sortExtra(xpop);
    };
    [200, 500, 1200].forEach(function (ms) {
      setTimeout(addExtra, ms);
    });
    addEventListener("load", addExtra);
    /* nút gốc tới muộn (mạng chậm) mà menu đang mở: vẫn thêm mục. Gộp bằng cờ; ngắt khi đủ mục hoặc sau 15 giây */
    if (window.MutationObserver) {
      var queued = false,
        mo = new MutationObserver(function () {
          if (queued) return;
          queued = true;
          setTimeout(function () {
            queued = false;
            addExtra();
            if (nav.querySelectorAll(".ng-mi-pt,.ng-mi-fs,.ng-mi-ag,.ng-mi-set").length === extra.length) mo.disconnect();
          }, 0);
        });
      mo.observe(d.body, { childList: true, subtree: true });
      setTimeout(function () {
        mo.disconnect();
      }, 15000);
    }
    var isOpen = function () {
      return nav.classList.contains("open") || xpop.classList.contains("open");
    };
    var setMenu = function (o) {
      if (o) addExtra();
      var navfit = root.classList.contains("ng-navfit");
      nav.classList.toggle("open", o && !navfit);
      xpop.classList.toggle("open", o && navfit);
      btn.setAttribute("aria-expanded", o ? "true" : "false");
    };
    var lastW = window.innerWidth;
    var fit = function () {
      /* bề ngang không đổi (font-size.js tự phát "resize" khi dựng nút, font tải xong) thì giữ menu đang mở */
      var keep = isOpen() && window.innerWidth === lastW;
      lastW = window.innerWidth;
      root.classList.remove("ng-navfit");
      setMenu(false);
      nav.classList.add("measure");
      var need = brand.offsetWidth + nav.scrollWidth + tools.offsetWidth + 48,
        room = bar.clientWidth - parseFloat(getComputedStyle(bar).paddingLeft) * 2;
      nav.classList.remove("measure");
      root.classList.toggle("ng-navfit", need <= room);
      if (keep) setMenu(true);
    };
    var t0 = 0;
    addEventListener("resize", function () {
      clearTimeout(t0);
      t0 = setTimeout(fit, 80);
    });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit);
    fit();
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      setMenu(!(nav.classList.contains("open") || xpop.classList.contains("open")));
    });
    d.addEventListener("click", function (e) {
      if ((nav.classList.contains("open") || xpop.classList.contains("open")) && !nav.contains(e.target) && !xpop.contains(e.target)) setMenu(false);
    });
    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && (nav.classList.contains("open") || xpop.classList.contains("open"))) {
        setMenu(false);
        btn.focus();
      }
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
  }
  /* chân trang gọn trên điện thoại: nạp bộ gom liên kết thành 1 nút menu */
  var kb = d.createElement("script");
  kb.src = "/ngoaingu/js/kbd-focus.js";
  kb.defer = true;
  d.body.appendChild(kb);
  var ki = d.createElement("script");   /* bàn phím ảo che ô nhập: js/kbd-inset.js + css/kbd-inset.css */
  ki.src = "/ngoaingu/js/kbd-inset.js";
  ki.defer = true;
  d.body.appendChild(ki);
  var kc = d.createElement("link");
  kc.rel = "stylesheet";
  kc.href = "/ngoaingu/css/kbd-inset.css";
  d.head.appendChild(kc);
  var hh = d.createElement("script");
  hh.src = "/ngoaingu/js/header-hide.js";
  hh.defer = true;
  d.body.appendChild(hh);
  var fm = d.createElement("script");
  fm.src = "/ngoaingu/js/foot-menu.js";
  fm.defer = true;
  d.body.appendChild(fm);
  var y = d.getElementById("yr");
  if (y) y.textContent = new Date().getFullYear();
})();
