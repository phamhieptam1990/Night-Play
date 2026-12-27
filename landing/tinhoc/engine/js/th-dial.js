/* Menu nổi (bấm nút linh vật, mobile) RIÊNG của Tin học: menu gốc (ngoaingu/js/m-nav.js) dựng đủ mục Ngoại Ngữ (Học, Luyện, Tình huống, Lộ trình, Từ vựng, Công cụ, Nghe/Đọc, Kiểm tra, Học cùng AI,
   Tra từ điển) nên ở đây (MutationObserver) thay phần lưới bằng mục Tin học: Phòng Lab, Tiếp tục, Chọn lớp, Tôi + nhóm liên kết Học Vui. Vẫn dùng mNav (đóng/mở) và mMe.open() của khung chung.
   Chỉ chạy khi body.thpg. CSS: css/th-dial.css. */
(function () {
  if (!document.body || !document.body.classList.contains("thpg")) return;
  var T = window.TH, d = document;
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  /* ô icon 3D mềm sinh sẵn (img/menu/*.svg, gen-tinhoc-menu-icons.js) */
  var M3 = { cube: "lab", play: "play", grid: "classes", home: "hocvui", book: "lang", settings: "settings" };
  function img3d(n) { var i = d.createElement("img"); i.src = "/tinhoc/engine/img/menu/" + (M3[n] || n) + ".svg"; i.alt = ""; i.width = 40; i.height = 40; i.draggable = false; return i; }
  function tile(icon, label, sub, href, cur) {
    var a = el("a", "m-dial-i thd-i"), ic = el("i", "thd-ic"), tx = el("span", "thd-tx");
    ic.append(img3d(icon)); tx.append(el("b")); tx.firstChild.textContent = label;
    if (sub) { var s = el("small"); s.textContent = sub; tx.append(s); }
    a.href = href; a.setAttribute("role", "menuitem"); if (cur) a.setAttribute("aria-current", "page"); a.append(ic, tx);
    return a;
  }
  function decorate(box) {
    var pn = box.querySelector(".m-dial-panel");
    if (!pn || box.getAttribute("data-th-dial")) return;
    box.setAttribute("data-th-dial", "1");
    var last = T.progress.last(), c = T.cls || (last && T.classes[last.cls]) || null, g = pn.querySelector(".m-dial-grid"), row = pn.querySelector(".m-dial-row"), br = pn.querySelector(".m-dial-brand");
    var x = br.querySelector(".m-dial-x");
    br.textContent = c ? "Tin học · " + c.name.replace("Tin học", "Lớp") : "Tin học · Học Vui"; br.append(x);
    g.textContent = "";
    var lb = el("p", "m-dial-lbl"); lb.textContent = "Học tập"; g.append(lb);
    var hasC = c && (c.READY || []).length, here = T.cls ? c : null;
    g.append(tile("cube", "Phòng Lab", hasC ? c.name : "Chọn lớp trước", hasC ? "/tinhoc/" + c.id + "/" : "/tinhoc/", here && !location.hash));
    g.append(tile("play", last && last.n && hasC ? "Tiếp tục" : "Vào học", last && last.n && hasC ? "Bài " + last.n : "Bài đầu tiên", hasC ? "/tinhoc/" + c.id + "/" + (last && last.cls === c.id && last.n ? "#" + T.lid(last.n) : "") : "/tinhoc/"));
    g.append(tile("grid", "Chọn lớp", "Lớp 1, 3 đến 12", "/tinhoc/", !T.cls));
    var me = row.querySelector(".m-dial-me");
    var lb2 = el("p", "m-dial-lbl"); lb2.textContent = "Học Vui"; g.append(lb2);
    g.append(tile("home", "Học Vui", "Trang chủ", "/hoc/"), tile("book", "Ngoại Ngữ", "Học ngôn ngữ", "/ngoaingu/"));
    me.textContent = ""; var ic = el("i", "thd-ic"); ic.append(img3d("settings")); var sp = el("span"); sp.textContent = "Tôi · Cài đặt"; me.append(ic, sp);
    row.textContent = ""; row.append(me);
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && n.classList.contains("m-dial")) decorate(n); }); });
  }).observe(d.body, { childList: true });
})();
