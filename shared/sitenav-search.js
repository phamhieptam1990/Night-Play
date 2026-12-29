/* Tìm kiếm của menu dùng chung (nạp lười khi mở ô tìm). Chỉ tìm trong MỤC CÓ THẬT: 5 thế giới + trang chính + 17 thiên thể và 207 quốc gia lấy từ /vu-tru/data (nạp khi gõ lần đầu). */
(function () {
  "use strict";
  var SN = window.SiteNav; if (!SN) return;
  var d = document, EN = SN.EN, li = EN ? 1 : 0, box = SN.find, inp = box.querySelector("input"), res = box.querySelector(".sn-res");
  var FIXED = [
    ["Khám Phá Vũ Trụ", "Explore the Universe", "/vu-tru/", "/en/vu-tru/", "vu tru space universe"], ["Học Vui (lớp 1–5)", "Learn for kids (grades 1–5)", "/hoc/", "/en/hoc/", "hoc vui toan tieng viet lop 1 2 3 4 5 learn math"],
    ["Ngoại Ngữ (AI luyện nói)", "Languages (AI speaking)", "/ngoaingu/", "/en/ngoaingu/", "ngoai ngu tieng anh nhat han english japanese korean ai"], ["Tin học (lớp 1 và 3–12)", "Computing (grades 1 and 3–12)", "/tinhoc/", "/tinhoc/", "tin hoc lap trinh computer coding"],
    ["Tất cả game", "All games", "/play/", "/play/", "game choi play"], ["Pop Play (cho bé)", "Pop Play (kids)", "/popplay/", "/popplay/", "pop play be kids"], ["Night Play (cho người lớn)", "Night Play (adults)", "/cozyplay/", "/cozyplay/", "night play cozy nguoi lon"],
    ["Trang mới", "What's new", "/moi/", "/en/moi/", "moi new"], ["Night Pass", "Night Pass", "/subscribe.html", "/subscribe.html", "night pass goi subscribe"], ["Chính sách bảo mật", "Privacy policy", "/privacy.html", "/privacy.html", "bao mat privacy"]
  ].map(function (r) { return { t: r[li], k: norm(r[li] + " " + r[4]), h: r[2 + li], s: EN ? "Page" : "Trang" }; });
  var DATA = null, loading = 0;
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); }
  function load(cb) {
    if (DATA) return cb(); if (loading) return; loading = 1; DATA = [];
    Promise.all([fetch("/vu-tru/data/bodies.json").then(function (r) { return r.json(); }), fetch("/vu-tru/data/countries.json").then(function (r) { return r.json(); })]).then(function (a) {
      a[0].bodies.forEach(function (b) { DATA.push({ t: b.name[EN ? "en" : "vi"], k: norm(b.name.vi + " " + b.name.en), h: (EN ? "/en" : "") + "/vu-tru/#" + b.id, s: EN ? "Universe" : "Vũ Trụ" }); });
      a[1].countries.forEach(function (c) { DATA.push({ t: c.name[EN ? "en" : "vi"], k: norm(c.name.vi + " " + c.name.en + " " + c.id), h: (EN ? "/en" : "") + "/vu-tru/#country-" + c.id, s: EN ? "Country" : "Quốc gia" }); });
      cb();
    }).catch(function () { cb(); });
  }
  function show(q) {
    var n = norm(q).trim(), all = FIXED.concat(DATA || []), out = [];
    for (var i = 0; i < all.length && out.length < 8; i++) if (!n ? i < 5 : all[i].k.indexOf(n) !== -1) out.push(all[i]);
    res.innerHTML = out.length ? out.map(function (x) { return '<li><a href="' + x.h + '">' + x.t.replace(/</g, "&lt;") + "<small>" + x.s + "</small></a></li>"; }).join("") : '<li class="sn-none">' + (EN ? "No results" : "Không có kết quả") + "</li>";
  }
  inp.addEventListener("input", function () { show(inp.value); if (inp.value && !DATA) load(function () { show(inp.value); }); });
  inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { var a = res.querySelector("a"); if (a) location.href = a.getAttribute("href"); } else if (e.key === "ArrowDown") { var f = res.querySelector("a"); if (f) { e.preventDefault(); f.focus(); } } });
  res.addEventListener("keydown", function (e) { var a = d.activeElement; if (e.key === "ArrowDown" && a.parentNode.nextElementSibling) { e.preventDefault(); a.parentNode.nextElementSibling.firstChild.focus(); } else if (e.key === "ArrowUp") { e.preventDefault(); var p = a.parentNode.previousElementSibling; (p ? p.firstChild : inp).focus(); } });
  res.addEventListener("click", function (e) { if (e.target.closest("a")) SN.close(); });
  show("");
})();
