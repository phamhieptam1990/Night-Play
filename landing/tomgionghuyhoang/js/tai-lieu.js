/* Trang Tài liệu: màn "Rạp" (nền tan theo video đang chọn, nút Phát lớn, phím mũi tên, kéo dải phim) và sân khấu "Video dạy nuôi".
   Việc đổi video trong rạp do js/video.js làm. Không có JS thì mọi video vẫn liệt kê và bấm mở được. */
(function () {
  "use strict";
  var ds = function (s, g) { return [].slice.call((g || document).querySelectorAll(s)); };

  var rap = document.querySelector(".tl-rap");
  if (rap) {
    var nen = rap.querySelector(".rap-nen"), khung = rap.querySelector(".vd-khung"), dai = rap.querySelector(".vd-dai"), muc = ds("a[data-chon]", dai);
    var lop = [document.createElement("i"), document.createElement("i")], dang = 0;
    lop.forEach(function (l) { nen.appendChild(l); });
    var datNen = function (src) {
      dang = 1 - dang;
      lop[dang].style.backgroundImage = 'url("' + src + '")';
      lop[dang].classList.add("ro");
      lop[1 - dang].classList.remove("ro");
    };
    datNen(khung.querySelector("img").getAttribute("src"));
    var phat = document.createElement("button");
    phat.type = "button";
    phat.className = "rap-phat cl-nut";
    phat.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z"/></svg><span>Phát video</span>';
    phat.addEventListener("click", function () {
      var a = khung.querySelector("a");
      if (a) a.click();
      else if (window.TomVideo) window.TomVideo.choi(khung);
    });
    khung.parentNode.appendChild(phat);
    var keo = null, daKeo = false;
    dai.addEventListener("click", function (e) {
      var a = e.target.closest("a[data-chon]");
      if (!a) return;
      if (daKeo) { e.preventDefault(); e.stopPropagation(); daKeo = false; return; }
    }, true);
    muc.forEach(function (a) {
      a.addEventListener("click", function () {
        datNen(a.querySelector("img").getAttribute("src"));
        dai.scrollTo({ left: a.parentNode.offsetLeft - (dai.clientWidth - a.offsetWidth) / 2, behavior: "auto" });
      });
    });
    dai.addEventListener("keydown", function (e) {
      var i = muc.indexOf(document.activeElement), buoc = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (i < 0 || !buoc) return;
      e.preventDefault();
      var a = muc[(i + buoc + muc.length) % muc.length];
      a.focus({ preventScroll: true });
      a.click();
    });
    dai.addEventListener("pointerdown", function (e) { daKeo = false; if (e.pointerType === "mouse") keo = { x: e.clientX, l: dai.scrollLeft }; });
    addEventListener("pointermove", function (e) {
      if (!keo) return;
      if (Math.abs(e.clientX - keo.x) > 6) daKeo = true;
      dai.scrollLeft = keo.l - (e.clientX - keo.x);
    });
    addEventListener("pointerup", function () { keo = null; });
    dai.addEventListener("dragstart", function (e) { e.preventDefault(); });
  }

  var rong = document.querySelector(".tl-day .tl-rong"), nav = rong && rong.querySelector(".tl-dn");
  if (!nav || !window.TomDuong) return;
  var noi = rong.querySelector(".tl-noi-bat"), muc5 = ds(".tl-duong > li", rong), goc = noi.querySelector(".vd");
  /* gói sân khấu (mục nổi bật + năm mục) cạnh đường nước */
  var man = document.createElement("div"), san = document.createElement("div");
  man.className = "tl-man";
  san.className = "tl-san";
  rong.insertBefore(man, noi);
  man.appendChild(san);
  man.appendChild(nav);
  san.appendChild(noi);
  san.appendChild(rong.querySelector(".tl-duong"));
  /* mục 4 dùng lại video "Coi trước tiên" */
  var lai = muc5[3].querySelector(".tl-lai");
  if (lai) {
    var ban = goc.cloneNode(true);
    ban.removeAttribute("id");
    muc5[3].appendChild(ban);
    muc5[3].querySelector("p").hidden = true;
  }
  rong.classList.add("co-san", "cot");
  noi.classList.add("chon");

  /* đổi video hay đổi mục: khung đang phát trả về ảnh bìa (js/video.js) */
  var dung = function () { if (window.TomVideo) window.TomVideo.go(rong); };

  muc5.forEach(function (li) {
    var hinh = ds(".vd", li);
    if (!hinh.length) return;
    hinh[0].classList.add("chon");
    if (hinh.length < 2) return;
    var hang = document.createElement("div");
    hang.className = "tl-bia";
    hang.setAttribute("role", "group");
    hang.setAttribute("aria-label", "Chọn video");
    hinh.forEach(function (f, i) {
      var b = document.createElement("button"), a = document.createElement("img");
      b.type = "button";
      b.setAttribute("aria-pressed", i === 0);
      b.setAttribute("aria-label", f.querySelector("figcaption b").textContent);
      a.src = f.querySelector("img").getAttribute("src");
      a.alt = "";
      a.loading = "lazy";
      b.appendChild(a);
      b.addEventListener("click", function () {
        dung();
        hinh.forEach(function (x, j) { x.classList.toggle("chon", j === i); hang.children[j].setAttribute("aria-pressed", j === i); });
      });
      hang.appendChild(b);
    });
    li.appendChild(hang);
  });

  var duong = window.TomDuong(nav, function (i) {
    dung();
    nav.classList.remove("chua");
    noi.classList.remove("chon");
    muc5.forEach(function (li, j) { li.classList.toggle("chon", j === i); });
    duong.dat(i);
  });
})();
