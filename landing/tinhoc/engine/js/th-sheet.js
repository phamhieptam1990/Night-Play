/* Sheet "Tôi" RIÊNG của Tin học trên mobile. Sheet gốc (ngoaingu/js/m-me.js + m-me-set.js) vẫn dựng nội dung và giữ MỌI chức năng/khoá localStorage; ở đây chỉ (MutationObserver) sắp lại sau khi nó dựng:
   đầu sheet Bit + "Tin học · Lớp N" + tiến độ; nhóm "Học tập" / "Giao diện" / "Cài đặt khác" / "Học Vui" có icon Tabler; bỏ mục Ngoại Ngữ (Tiến độ Ngoại Ngữ, Trung tâm học, Độ tuổi Học Vui: hồ sơ tuổi
   của Tin học theo lớp). Thêm hàng công tắc "Chế độ tập trung" (window.ngFocus). Chỉ chạy khi body.thpg. CSS: css/th-sheet.css. */
(function () {
  if (!document.body || !document.body.classList.contains("thpg")) return;
  var T = window.TH, d = document, h = T.h;
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var M3 = { grid: "classes", play: "play", focus: "focus" };
  function img3d(n) { var i = d.createElement("img"); i.src = "/tinhoc/engine/img/menu/" + n + ".svg"; i.alt = ""; i.width = 32; i.height = 32; i.draggable = false; return i; }
  function ico(n) { var i = el("i", "m-me-i"); i.append(M3[n] ? img3d(M3[n]) : T.icon(n, 18)); return i; }
  /* các dòng do sheet gốc dựng: đổi icon theo nhãn sang ô 3D mềm */
  var BY = [[/Giao diện/i, "theme"], [/Cỡ chữ|Text size/i, "fontsize"], [/Chữ dễ đọc|Easy/i, "easy"], [/tập trung/i, "focus"], [/Góp ý|Feedback/i, "chat"], [/bạn đồng hành|Buddy/i, "buddy"]];
  function iconRows(body) {
    [].forEach.call(body.querySelectorAll(".m-me-row"), function (r) {
      var i = r.querySelector(".m-me-i"), l = r.querySelector(".m-me-l"); if (!i || !l || i.querySelector("img")) return;
      var t = l.textContent, n = "settings";
      for (var k = 0; k < BY.length; k++) if (BY[k][0].test(t)) { n = BY[k][1]; break; }
      i.textContent = ""; i.append(img3d(n));
    });
  }
  function link(icon, label, sub, href) {
    var a = el("a", "m-me-row ths-row"); a.href = href; a.append(ico(icon), el("span", "m-me-l"), el("span", "m-me-c", "›"));
    a.querySelector(".m-me-l").textContent = label; if (sub) { var s = el("small", "ths-sub"); s.textContent = sub; a.querySelector(".m-me-l").append(s); }
    return a;
  }
  function head(icon, text) { var t = el("h3", "ths-h"); t.append(T.icon(icon, 18), el("span")); t.lastChild.textContent = text; return t; }
  function focusRow() {
    var r = el("div", "m-me-row m-me-set m-me-er ths-focus"), b = el("button", "pn-sw"), t = el("p", "m-me-d");
    r.append(ico("focus"), el("span", "m-me-l"));
    r.querySelector(".m-me-l").textContent = "Chế độ tập trung";
    t.textContent = "Tắt nền động, ký tự bay và chữ phụ để dễ chú ý vào bài.";
    b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("aria-label", "Chế độ tập trung");
    function sync() { b.setAttribute("aria-checked", String(!!(window.ngFocus && ngFocus.on()))); }
    r.addEventListener("click", function () { if (window.ngFocus) { ngFocus.set(!ngFocus.on()); sync(); } });
    sync(); r.append(b, t); return r;
  }
  function progress() {
    var c = T.cls || ((T.classes || {})[(T.progress.last() || {}).cls] || null);
    if (!c) return { t: "Chọn lớp", s: "Tin học lớp 1, 3 đến 12", p: 0 };
    var pr = T.progress.forClass ? T.progress.forClass(c.id) : {}, n = (c.READY || []).length, done = 0;
    (c.READY || []).forEach(function (k) { if ((pr[T.lid(k)] || {}).done) done++; });
    return { t: c.name.replace("Tin học", "Lớp"), s: n ? done + "/" + n + " bài đã học" : "Sắp có", p: n ? Math.round((100 * done) / n) : 0, c: c };
  }
  /* icon Tabler cho từng chip liên kết ở cuối sheet, chọn theo đích */
  function iconLinks(ft) {
    [].forEach.call(ft.querySelectorAll("a[href]"), function (a) {
      if (a.querySelector("svg")) return;
      var u = a.getAttribute("href"), n = /^mailto:/.test(u) ? "mail" : /privacy/.test(u) ? "shield" : /terms/.test(u) ? "file" : /^\/hoc\//.test(u) ? "home" : /ngoaingu/.test(u) ? "lang" : /^\/tinhoc\/lop-/.test(u) ? "book" : /^\/tinhoc\/?$/.test(u) ? "grid" : u === "/" ? "gamepad" : "";
      if (n) { var i = T.icon(n, 16); i.classList.add("ths-fi"); a.prepend(i); }
    });
  }
  function decorate(box) {
    if (box.getAttribute("data-th-sheet")) return;
    var sh = box.querySelector(".m-me-sheet"), hd = box.querySelector(".m-me-h"), body = box.querySelector(".m-me-body");
    if (!sh || !hd || !body) return;
    box.setAttribute("data-th-sheet", "1");
    var x = hd.querySelector(".m-me-x"), pg = progress(), im = d.querySelector("#ptBtn img");
    hd.textContent = "";
    var av = el("span", "ths-av"), ht = el("span", "ths-ht");
    var img = el("img"); img.alt = ""; img.width = 46; img.height = 46; img.src = im ? im.src : "/ngoaingu/assets/mascot.svg"; av.append(img);
    ht.append(el("small", "ths-k", "Tin học · Học Vui"), el("b", "ths-t"), el("span", "ths-bar", "<i></i>"), el("small", "ths-s"));
    ht.querySelector(".ths-t").textContent = pg.t; ht.querySelector(".ths-s").textContent = pg.s; ht.querySelector(".ths-bar i").style.width = Math.max(pg.p, 3) + "%";
    hd.append(av, ht, x);
    var kids = [].slice.call(body.children), buddy = null, grid = null, g1 = null, g2 = null, ft = null;
    kids.forEach(function (k) {
      if (k.classList.contains("m-me-buddy")) buddy = k; else if (k.classList.contains("m-me-pt")) grid = k; else if (k.classList.contains("m-me-f")) ft = k;
      else if (k.classList.contains("m-me-g")) { if (!g1) g1 = k; else g2 = k; }
    });
    var look = el("div", "m-me-g ths-g"), study = el("div", "m-me-g ths-g");
    var last = T.progress.last(), lc = pg.c || null;
    study.append(link("grid", "Chọn lớp", "Lớp 1, 3 đến 12", "/tinhoc/"));
    if (lc && (lc.READY || []).length) study.append(link("play", last && last.cls === lc.id && last.n ? "Tiếp tục bài " + last.n : "Học " + lc.name, pg.s, "/tinhoc/" + lc.id + "/" + (last && last.cls === lc.id && last.n ? "#" + T.lid(last.n) : "")));
    if (g2) [].slice.call(g2.children).forEach(function (r) {
      var l = ((r.querySelector(".m-me-l") || {}).textContent || "").trim();
      if (/^(Độ tuổi|Age)/i.test(l) || /mù màu|Colou?r ?blind|Kết nối|Connection/i.test(l)) { r.remove(); return; }
      if (/^(Giao diện|Cỡ chữ|Chữ dễ đọc|Appearance|Text size|Easy)/i.test(l)) look.append(r); else r.remove(); /* bỏ "Cài đặt khác" (giọng thật/giọng đọc): nút loa giờ là nhạc */
    });
    look.append(focusRow());
    var fb = g1 && [].slice.call(g1.querySelectorAll(".m-me-row")).filter(function (r) { return /Góp ý|Feedback/i.test(r.textContent); })[0];
    if (fb) study.append(fb);
    body.textContent = "";
    body.append(head("book", "Học tập"), study, head("palette", "Giao diện"));
    if (buddy) body.append(buddy); if (grid) body.append(grid);
    body.append(look);
    if (ft) { body.append(head("home", "Học Vui")); body.append(ft); iconLinks(ft); }
    iconRows(body);
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && n.classList.contains("m-me")) decorate(n); }); });
  }).observe(d.body, { childList: true });
})();
