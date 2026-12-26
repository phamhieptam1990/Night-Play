/* Video: bấm mới tải trình phát (youtube-nocookie); điện thoại thì mở kín màn. Tắt JS hoặc bấm giữ phím Ctrl/Cmd thì mở YouTube như liên kết thường. */
(function () {
  "use strict";
  var thuong = function (e) { return e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey; };
  /* Mỗi lúc chỉ một video phát: video khác được tạm dừng tại chỗ (giữ phút đang coi); trình phát chưa nhận lệnh thì gỡ, trả ảnh bìa. */
  var YT = "https://www.youtube-nocookie.com", so = 0;
  var khungPhat = function () { return [].slice.call(document.querySelectorAll(".vd-khung iframe")); };
  var gui = function (f, m) { if (f.contentWindow) f.contentWindow.postMessage(JSON.stringify(m), YT); };
  var lenh = function (f, ten, ds) { gui(f, { event: "command", func: ten, args: ds || [], id: f.id, channel: "widget" }); };
  function go(f) {
    var khung = f.parentNode;
    if (!khung || !khung.bia) return;
    khung.textContent = "";
    khung.appendChild(khung.bia);
  }
  function dung(f) {
    /* chưa từng chạy thì lệnh dừng có thể bị bỏ qua rồi tự phát tiếp: gỡ luôn */
    if (!f.daPhat) return go(f);
    lenh(f, "pauseVideo");
    setTimeout(function () { if (f.tt === 1 && f.isConnected && dangPhat !== f) go(f); }, 900);
  }
  var dangPhat = null;
  function chiMot(f) { dangPhat = f; khungPhat().forEach(function (x) { if (x !== f) dung(x); }); }
  addEventListener("message", function (e) {
    if (e.origin !== YT) return;
    var f = khungPhat().filter(function (x) { return x.contentWindow === e.source; })[0], d;
    if (!f) return;
    try { d = JSON.parse(e.data); } catch (x) { return; }
    f.san = true;
    var tt = d.event === "onStateChange" ? d.info : d.info && d.info.playerState;
    if (typeof tt !== "number") return;
    var moi = tt === 1 && f.tt !== 1;
    f.tt = tt;
    if (tt === 1) f.daPhat = true;
    if (moi) chiMot(f);
  });
  /* trả ảnh bìa mọi khung trong một vùng (đổi mục, ẩn khung): không còn tiếng chạy ngầm */
  window.TomVideo = {
    go: function (vung) { [].forEach.call(vung.querySelectorAll(".vd-khung iframe"), go); },
    /* khung đang tạm dừng: cho chạy tiếp */
    choi: function (vung) { var f = vung.querySelector("iframe"); if (f) { chiMot(f); lenh(f, "playVideo"); } }
  };

  function taoKhung(a) {
    var f = document.createElement("iframe");
    f.id = "vd-phat-" + (++so);
    f.src = YT + "/embed/" + encodeURIComponent(a.getAttribute("data-phat")) + "?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=" + encodeURIComponent(location.origin);
    f.title = a.getAttribute("aria-label").replace("Phát video: ", "Video: ");
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    return f;
  }
  function phat(a) {
    var khung = a.parentNode, f = taoKhung(a);
    khung.bia = a;
    chiMot(f);
    khung.textContent = "";
    khung.appendChild(f);
    /* xin trình phát báo trạng thái; hỏi lại tới khi nó trả lời */
    f.addEventListener("load", function () {
      var lan = 0, hoi = setInterval(function () {
        if (f.san || !f.isConnected || ++lan > 40) return clearInterval(hoi);
        gui(f, { event: "listening", id: f.id, channel: "widget" });
        lenh(f, "addEventListener", ["onStateChange"]);
      }, 250);
    });
    f.focus();
  }

  /* Điện thoại (cảm ứng, cạnh ngắn tới 600px): video mở kín màn trong một <dialog> riêng, đóng là gỡ luôn trình phát (css/video-day.css). */
  var DT = matchMedia("(pointer: coarse) and (max-width: 600px), (pointer: coarse) and (max-height: 600px)");
  var goc = document.documentElement, lop = null, dangLui = false, nutBam = null, veSau = null;
  /* nhớ nút người dùng thật sự bấm (nút "Phát video" ở rạp bấm hộ liên kết) */
  document.addEventListener("click", function (e) { if (e.isTrusted && e.target.closest) nutBam = e.target.closest("a, button"); }, true);
  var veCho = function (c) {
    /* xoay máy trong lúc coi thì bố cục đã khác: giữ nút vừa bấm ở đúng chỗ trên màn */
    if (innerWidth === c.rong) scrollTo({ left: c.x, top: c.y, behavior: "instant" });
    else if (c.nut.isConnected) scrollBy({ top: c.nut.getBoundingClientRect().top - c.tren, behavior: "instant" });
  };
  var ghiLichSu = function () { history.scrollRestoration = "manual"; history.pushState({ tomVideo: 1 }, ""); };
  function moKin(a) {
    if (lop) return;
    var d = document.createElement("dialog"), trong = document.createElement("div"), san = document.createElement("div"), dong = document.createElement("button");
    var f = taoKhung(a), nut = nutBam && nutBam.isConnected ? nutBam : a, doc = !!a.closest(".vd-doc");
    var c = { nut: nut, rong: innerWidth, x: scrollX, y: scrollY, tren: nut.getBoundingClientRect().top }, that = false;
    d.className = "tvd" + (doc ? " tvd-doc" : "");
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");
    d.setAttribute("aria-label", f.title);
    trong.className = "tvd-trong";
    san.className = "tvd-san";
    dong.type = "button";
    dong.className = "tvd-dong";
    dong.setAttribute("aria-label", "Đóng");
    dong.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    san.appendChild(f);
    trong.appendChild(dong);
    trong.appendChild(san);
    d.appendChild(trong);
    chiMot(f);
    var thoat = function () {
      if (document.fullscreenElement === trong) that = true;
      else if (that && !document.fullscreenElement) tat();
    };
    var tat = function (doLui) {
      if (lop !== tat) return;
      lop = null;
      document.removeEventListener("fullscreenchange", thoat);
      if (screen.orientation && screen.orientation.unlock) try { screen.orientation.unlock(); } catch (x) { /* máy không khoá hướng */ }
      if (document.fullscreenElement) document.exitFullscreen().then(function () { veCho(c); }, function () {});
      if (d.open) d.close();
      d.remove();
      goc.classList.remove("tvd-mo");
      veCho(c);
      if (c.nut.isConnected) c.nut.focus({ preventScroll: true });
      requestAnimationFrame(function () { veCho(c); });
      /* đóng bằng nút, Esc, thoát toàn màn: bỏ luôn mục lịch sử đã thêm; đóng bằng Back thì đã lùi rồi */
      if (doLui !== false) { dangLui = true; history.back(); }
    };
    lop = tat;
    veSau = function () { veCho(c); };
    goc.classList.add("tvd-mo");
    document.body.appendChild(d);
    d.showModal();
    if (!dangLui) ghiLichSu();
    dong.addEventListener("click", function () { tat(); });
    d.addEventListener("cancel", function (e) { e.preventDefault(); tat(); });
    d.addEventListener("close", function () { tat(); });
    document.addEventListener("fullscreenchange", thoat);
    dong.focus();
    /* xin toàn màn hình thật ngay trong lần bấm; iPhone không có thì lớp phủ đã kín màn */
    if (trong.requestFullscreen) trong.requestFullscreen({ navigationUI: "hide" }).then(function () {
      if (!trong.isConnected) return document.exitFullscreen();
      if (!doc && screen.orientation && screen.orientation.lock) return screen.orientation.lock("landscape");
    }).catch(function () { /* trình duyệt từ chối: giữ lớp phủ */ });
  }
  addEventListener("popstate", function () {
    if (dangLui) {
      dangLui = false;
      /* mở lại trước khi lượt lùi cũ xong: thêm lại mục lịch sử cho video mới */
      if (lop) return ghiLichSu();
    } else if (lop) lop(false);
    if (!veSau) return;
    veSau();
    veSau = null;
    history.scrollRestoration = "auto";
  });

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-phat]");
    if (!a || thuong(e)) return;
    e.preventDefault();
    if (DT.matches && window.HTMLDialogElement) moKin(a);
    else phat(a);
  });

  /* sân khấu: chọn ảnh trong dải thì video đó lên sân khấu (chưa tải trình phát) */
  [].forEach.call(document.querySelectorAll(".vd-san"), function (san) {
    var fig = san.querySelector(".vd"), khung = fig.querySelector(".vd-khung"), nut = [].slice.call(san.querySelectorAll("a[data-chon]"));
    var mau = khung.querySelector("a").cloneNode(true);
    nut.forEach(function (n) {
      n.addEventListener("click", function (e) {
        if (thuong(e)) return;
        e.preventDefault();
        var id = n.getAttribute("data-chon"), ten = n.getAttribute("data-ten"), a = mau.cloneNode(true);
        a.href = n.href;
        a.setAttribute("data-phat", id);
        a.setAttribute("aria-label", "Phát video: " + ten);
        a.querySelector("img").src = n.querySelector("img").src;
        khung.textContent = "";
        khung.appendChild(a);
        fig.querySelector("figcaption b").textContent = ten;
        nut.forEach(function (x) {
          if (x === n) x.setAttribute("aria-current", "true");
          else x.removeAttribute("aria-current");
        });
        var r = khung.getBoundingClientRect();
        if (r.top < 0 || r.bottom > innerHeight) khung.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      });
    });
  });
})();
