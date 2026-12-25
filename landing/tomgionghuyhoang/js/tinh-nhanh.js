/* Trang Tính nhanh: một màn, một việc. Đổi việc bằng vật nổi, vuốt ngang, mũi tên, tấm danh sách hoặc địa chỉ (#so-bao, #voi…). */
(function () {
  "use strict";
  var goc = document.querySelector("[data-tn]");
  if (!goc) return;
  var T = window.TomViec, VIEC = T.VIEC, ids = T.ids, so = T.so;
  var q = function (s) { return goc.querySelector(s); };
  var tabs = [].slice.call(goc.querySelectorAll("[role=tab]")), cham = goc.querySelectorAll(".tn-cham i");
  var san = q(".tn-san"), oSo = q(".tn-so b"), oDv = q(".tn-so span"), cau = q(".tn-cau"), doc = q("[data-doc]"), ve = q(".tn-ve"), an = q(".tn-an"), tay = q(".tn-tay"), gui = q("[data-gui]");
  var giam = matchMedia("(prefers-reduced-motion: reduce)");
  var nho = {}, dang = null, tin = "", truoc = null, khung = 0, henDoc = 0;

  var giaTri = function (id) {
    if (nho[id]) return nho[id];
    var c = VIEC[id], v = {};
    c.luong.forEach(function (l) { v[l.id] = String(l.val); });
    if (c.chon) v[c.chon.id] = c.chon.ds[0][0];
    return (nho[id] = v);
  };

  function dungTay(id) {
    var c = VIEC[id], v = giaTri(id), h = "";
    if (c.chon) h += '<fieldset class="tn-chon2"><legend class="an">' + c.chon.nhan + "</legend>" + c.chon.ds.map(function (d) {
      return '<label><input type="radio" name="' + c.chon.id + '" value="' + d[0] + '"' + (v[c.chon.id] === d[0] ? " checked" : "") + "><span>" + d[1] + "</span></label>";
    }).join("") + "</fieldset>";
    c.luong.forEach(function (l) { h += window.TomTay.hang(l, v[l.id], "tn"); });
    tay.innerHTML = h;
  }

  /* số chạy mềm tới giá trị mới */
  function veSo(ds) {
    var tu = truoc && truoc.length === ds.length ? truoc : null;
    cancelAnimationFrame(khung);
    var s = T.khoang(ds);
    oSo.parentNode.style.setProperty("--dai", Math.max(3, s.length));
    truoc = ds;
    oSo.textContent = s;
    if (!tu || giam.matches) return;
    var t0 = performance.now(), le = ds.map(function (x) { return Math.round(x) === x ? 1 : 10; });
    (function chay(t) {
      var k = Math.max(0, Math.min(1, (t - t0) / 180));
      oSo.textContent = k < 1 ? T.khoang(ds.map(function (x, i) { return Math.round((tu[i] + (x - tu[i]) * k) * le[i]) / le[i]; })) : s;
      if (k < 1) khung = requestAnimationFrame(chay);
    })(t0);
  }

  function tinh() {
    var c = VIEC[dang], v = giaTri(dang), r = c.tinh(v);
    goc.classList.toggle("co-loi", !!r.loi);
    gui.hidden = !!r.loi;
    window.TomTay.ghi(tay, r.ghi);
    q(".da-chep").textContent = "";
    ve.hidden = dang === "thuc-an";
    an.hidden = !!r.loi || dang !== "thuc-an";
    if (r.loi) { truoc = null; cancelAnimationFrame(khung); oSo.textContent = ""; oDv.textContent = ""; cau.textContent = r.loi; ve.innerHTML = ""; }
    else {
      veSo(r.so); oDv.textContent = r.dv; cau.textContent = r.cau; tin = r.tin;
      if (dang === "thuc-an") veAn(r.r, Number(v.ngay));
      else if (dang === "so-bao") {
        if (!ve.querySelector(".dong")) ve.innerHTML = "<div></div>";
        window.TomBao.ve(ve.firstChild, r.r, v.gio);
      } else window.TomHinh[dang](ve, r, v);
    }
    clearTimeout(henDoc);
    henDoc = setTimeout(function () { doc.textContent = r.loi ? r.loi : T.khoang(r.so) + " " + r.dv + ". " + r.cau; }, 500);
  }
  /* đường cong 28 ngày (css/bieu-do.css, js/bieu-do.js) */
  function veAn(r, ngay) {
    var g = an.querySelector("[data-bd]");
    g.querySelector("input").value = ngay;
    if (window.TomBieuDo) window.TomBieuDo.an(g, r.ngay.map(function (x) { return Math.round(x * 1000) / 1000; }));
  }
  an.addEventListener("input", function (e) {
    giaTri("thuc-an").ngay = e.target.value;
    window.TomTay.dat(tay, "ngay", e.target.value);
    tinh();
  });

  function mo(id, dau) {
    if (!VIEC[id] || id === dang) return;
    var i = ids.indexOf(id), hinh = q(".tn-hinh"), cu = null;
    /* giữ bản chụp hình cũ để tan dần sang hình mới */
    if (!dau && !giam.matches && hinh.animate) { cu = (dang === "thuc-an" ? an : ve).cloneNode(true); cu.classList.add("tn-cu"); }
    [].forEach.call(hinh.querySelectorAll(".tn-cu"), function (e) { e.remove(); });
    ve.innerHTML = "";
    dang = id; truoc = null;
    goc.dataset.viec = id;
    q("[data-ten]").textContent = VIEC[id].ten;
    san.setAttribute("aria-labelledby", "tab-" + id);
    tabs.forEach(function (b, j) {
      var chon = j === i;
      b.setAttribute("aria-selected", chon); b.tabIndex = chon ? 0 : -1;
      b.style.setProperty("--o", j - i);
      b.classList.toggle("xa", Math.abs(j - i) > 1);
    });
    [].forEach.call(cham, function (c, j) { c.classList.toggle("dang", j === i); });
    dungTay(id);
    tinh();
    var ng = document.getElementById("tn-nguon");
    ng.querySelector("[data-cach]").textContent = VIEC[id].cach;
    ng.querySelector("[data-nguon]").textContent = VIEC[id].nguon;
    if (!cu) return;
    /* đổi công cụ: hình tan qua hình, chữ hiện lại */
    hinh.appendChild(cu);
    var tan = { duration: 300, easing: "ease-out" };
    cu.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: "ease-out", fill: "forwards" }).onfinish = function () { cu.remove(); };
    [dang === "thuc-an" ? an : ve, q(".tn-so"), cau, tay].forEach(function (e) { e.animate([{ opacity: 0 }, { opacity: 1 }], tan); });
  }
  function chon(id) {
    history.replaceState(null, "", "#" + id);
    mo(id);
  }
  function ke(b) { var i = ids.indexOf(dang) + b; if (ids[i]) chon(ids[i]); }

  tabs.forEach(function (b) { b.addEventListener("click", function () { chon(b.dataset.viec); }); });
  q(".tn-day").addEventListener("keydown", function (e) {
    var i = ids.indexOf(dang), j = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: ids.length - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault();
    j = (j + ids.length) % ids.length;
    chon(ids[j]); tabs[j].focus({ preventScroll: true });
  });
  /* vuốt ngang ở dãy vật và vùng kết quả */
  [q(".tn-day"), san].forEach(function (vung) {
    var x = null, y = 0;
    vung.addEventListener("touchstart", function (e) { x = e.target.closest(".bd-ho") ? null : e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    vung.addEventListener("touchend", function (e) {
      if (x === null) return;
      var dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
      x = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) ke(dx < 0 ? 1 : -1);
    }, { passive: true });
  });

  window.TomTay.gan(tay, { luong: function () { return VIEC[dang].luong; }, giaTri: function () { return giaTri(dang); }, doi: tinh });
  gui.addEventListener("click", function () { window.TomChep("Chào trại, tôi hỏi về tôm càng xanh toàn đực. " + tin, q(".da-chep")); });

  [].forEach.call(document.querySelectorAll("[data-mo]"), function (b) {
    b.addEventListener("click", function () {
      var d = document.getElementById(b.dataset.mo);
      [].forEach.call(d.querySelectorAll(".tn-ds a"), function (a) { if (a.getAttribute("href") === "#" + dang) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      d.showModal();
    });
  });
  [].forEach.call(document.querySelectorAll(".tn-tam"), function (d) {
    d.addEventListener("click", function (e) {
      var a = e.target.closest(".tn-ds a");
      if (a) { e.preventDefault(); d.close(); chon(a.getAttribute("href").slice(1)); }
      else if (e.target === d || e.target.closest("[data-dong]")) d.close();
    });
  });
  addEventListener("hashchange", function () { mo(location.hash.slice(1)); });
  mo(VIEC[location.hash.slice(1)] ? location.hash.slice(1) : "so-bao", true);
  goc.classList.add("san-sang");
})();
