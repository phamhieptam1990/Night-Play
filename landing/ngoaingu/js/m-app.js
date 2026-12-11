/* Khung app mobile (css/m-app.css). Trang có .m-panels > .m-panel[data-title] → thanh tab + dải panel vuốt ngang; nhớ panel qua hash (#tab=<id>).
   API: mApp.select(groupEl, indexOrId); html.m-app được bật khi trang có .m-panels. Chân trang → cuối menu ☰ (chỉ khi bật). Desktop: panel xếp dọc như cũ. */
(function () {
  var d = document, de = d.documentElement, mq = matchMedia("(max-width: 600px)");
  function slug(s, i) { return ((s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")) || "p" + i; }
  function hashGet(key) { var m = new RegExp("[#&]" + key + "=([^&]+)").exec(location.hash); return m && decodeURIComponent(m[1]); }
  function hashSet(key, v) {
    var h = location.hash.replace(/^#/, "").split("&").filter(function (x) { return x && x.indexOf(key + "=") !== 0; });
    h.push(key + "=" + encodeURIComponent(v));
    try { history.replaceState(history.state, "", location.pathname + location.search + "#" + h.join("&")); } catch (e) {}
  }
  function build(g, n) {
    var key = g.getAttribute("data-key") || (n ? "tab" + n : "tab"), panels = [].slice.call(g.querySelectorAll(":scope > .m-panel")), tabs = d.createElement("div"), track = d.createElement("div"), btns = [];
    if (!panels.length || g.mApp) return;
    tabs.className = "m-tabs"; tabs.setAttribute("role", "tablist"); track.className = "m-track";
    panels.forEach(function (p, i) {
      p.id = p.id || key + "-" + slug(p.getAttribute("data-title"), i); p.setAttribute("role", "tabpanel");
      var b = d.createElement("button"); b.type = "button"; b.className = "m-tab"; b.setAttribute("role", "tab"); b.setAttribute("aria-controls", p.id); b.textContent = p.getAttribute("data-title") || String(i + 1);
      b.addEventListener("click", function () { go(i, true); }); tabs.appendChild(b); btns.push(b); track.appendChild(p);
    });
    g.append(track);
    if (panels.length > 1) g.insertBefore(tabs, track);   /* 1 panel: không cần thanh tab */
    var cur = -1;
    function fadeUp() { tabs.classList.toggle("fade", tabs.scrollWidth > tabs.clientWidth + 2 && tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 2); }
    tabs.addEventListener("scroll", fadeUp, { passive: true }); addEventListener("resize", fadeUp); setTimeout(fadeUp, 300);
    function mark(i) { cur = i; btns.forEach(function (b, k) { b.setAttribute("aria-selected", k === i ? "true" : "false"); b.tabIndex = k === i ? 0 : -1; }); if (btns[i] && btns[i].scrollIntoView && mq.matches) btns[i].scrollIntoView({ inline: "center", block: "nearest" }); fadeUp(); }
    function go(i, smooth) { i = Math.max(0, Math.min(panels.length - 1, i)); mark(i); hashSet(key, panels[i].id); if (mq.matches) track.scrollTo({ left: panels[i].offsetLeft - track.offsetLeft, behavior: smooth ? "smooth" : "instant" }); }
    var t = 0;
    track.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(function () { var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); if (i !== cur && mq.matches) { mark(i); hashSet(key, panels[i].id); } }, 60); }, { passive: true });
    tabs.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { go(cur + (e.key === "ArrowRight" ? 1 : -1), true); btns[cur].focus(); } });
    var want = hashGet(key), start = 0; panels.forEach(function (p, i) { if (p.id === want) start = i; });
    mark(start); if (start) requestAnimationFrame(function () { go(start, false); });
    g.mApp = { go: go };
  }
  function footToMenu() {
    var nav = d.querySelector(".ng-links"), f = d.querySelector(".foot"); if (!nav || !f || nav.querySelector(".m-menu-foot")) return;
    var box = d.createElement("div"); box.className = "m-menu-foot";
    [].forEach.call(f.querySelectorAll(".flinks a"), function (a) { var c = a.cloneNode(true); c.classList.add("m-fl"); box.appendChild(c); });
    var cp = f.querySelector(".copy"), sn = f.querySelector(".vp-srcnote"), bc = f.querySelector(".bct-foot"), end = d.createElement("div");
    end.className = "m-menu-end";
    if (cp) { var c = cp.cloneNode(true), l = c.querySelector(".lang"); if (l) l.remove(); var s0 = d.createElement("small"); s0.textContent = c.textContent.replace(/[\s·]+$/, ""); end.appendChild(s0); }
    if (bc) { var bk = bc.cloneNode(true), im = bk.querySelector("img"); if (im) im.loading = "eager"; end.appendChild(bk); }
    box.appendChild(end);
    if (sn) { var s1 = d.createElement("small"); s1.innerHTML = sn.innerHTML; box.appendChild(s1); }
    nav.appendChild(box);
  }
  function init() {
    var gs = d.querySelectorAll(".m-panels"); if (!gs.length) return;
    de.classList.add("m-app"); [].forEach.call(gs, build); footToMenu();
    window.addEventListener("hashchange", function () { [].forEach.call(gs, function (g) { var k = g.getAttribute("data-key") || "tab", w = hashGet(k), p = w && g.querySelector("#" + CSS.escape(w)); if (p && g.mApp) g.mApp.go([].indexOf.call(g.querySelectorAll(".m-panel"), p), true); }); });
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
  window.mApp = { init: init, select: function (g, i) { if (g && g.mApp) g.mApp.go(typeof i === "number" ? i : [].findIndex.call(g.querySelectorAll(".m-panel"), function (p) { return p.id === i; }), true); } };
})();
