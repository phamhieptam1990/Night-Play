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
  var y = d.getElementById("yr");
  if (y) y.textContent = new Date().getFullYear();
})();
