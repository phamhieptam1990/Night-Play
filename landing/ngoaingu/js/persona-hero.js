/* Vật thể 3D isometric phát sáng (hero) của theme "Neon Glass" (docs/NGOAINGU-PERSONA-NEON.md §4). Chèn <span class="pn-hero"> chứa SVG inline
   (assets/iso/<id>.svg, bộ sinh scripts/ngoaingu/gen-iso-hero.js) để ăn biến màu --nx/--cy/--nk của theme. Đặt ở: thẻ hero trang chủ (.ng-sum),
   thẻ tuổi (.cs-agecard), đầu sheet "Tôi" (.m-me-body), hero desktop (.hero/.vp-hero). Đổi linh vật: vật thể cũ hạ + mờ, mới nảy lên từ bệ.
   Chưa có tệp SVG thì bỏ qua êm (ô rỗng bị ẩn). CSS: css/m-persona-neon.css. Script thường, nạp defer. */
(function () {
  var root = document.documentElement, BASE = "/ngoaingu/assets/iso/", cache = {}, uid = 0, timer = 0, last = "";
  var TARGETS = [   /* [selector chứa, nơi chèn, lớp thêm] — chèn đầu phần tử chứa (trừ khi ghi khác) */
    [".ng-pick > .ng-sum", "", "pn-home"],
    /* thẻ chọn tuổi (.cs-agecard) giữ hình ABC / tai nghe ở mọi thiết bị, không chèn vật thể hero */
    [".m-me-body", "", "pn-sheet"],
    [".m-dict-hint", "", "pn-dict"],   /* trạng thái rỗng của Từ điển (chưa tra) */
    [".ng-hero-txt, .vp-hero", "", "pn-desk"]
  ];
  function pid() { return root.getAttribute("data-persona") || "default"; }
  function load(id) {
    if (!cache[id]) cache[id] = fetch(BASE + id + ".svg").then(function (r) { return r.ok ? r.text() : ""; }).catch(function () { return ""; });
    return cache[id];
  }
  function uniq(svg) {   /* id trong SVG (gradient/filter) đổi duy nhất mỗi lần chèn: nhiều bản cùng trang, bản ẩn không làm hỏng bản hiện */
    var n = ++uid;
    return svg.replace(/\bid="([^"]+)"/g, 'id="$1-' + n + '"').replace(/url\(#([^)]+)\)/g, "url(#$1-" + n + ")").replace(/href="#([^"]+)"/g, 'href="#$1-' + n + '"');
  }
  function paint(h, id, anim) {
    h.setAttribute("data-pn", id);
    load(id).then(function (svg) {
      if (h.getAttribute("data-pn") !== id) return;
      h.innerHTML = svg ? uniq(svg) : "";
      if (h.parentNode) h.parentNode.classList.toggle("pn-has", !!svg);   /* lớp trên cha thay cho :has(.pn-hero:not(:empty)) — WebKit/iOS không tính lại :has khi chèn SVG sau */
      if (anim && svg) { h.classList.add("pn-in"); setTimeout(function () { h.classList.remove("pn-in"); }, 360); }
    });
  }
  function swap(h, id) {   /* cũ hạ + mờ (180ms) → mới nảy lên (320ms); giảm chuyển động thì đổi ngay (CSS tắt animation) */
    h.setAttribute("data-pn", id);
    h.classList.add("pn-out");
    setTimeout(function () { h.classList.remove("pn-out"); paint(h, id, true); }, 180);
  }
  function make(cls) {
    var h = document.createElement("span"); h.className = "pn-hero " + cls; h.setAttribute("aria-hidden", "true"); h.setAttribute("data-pn", ""); return h;
  }
  function slot(host, cls) {
    var t = cls === "pn-age" ? host.querySelector(".cs-aface") : host;
    if (!t) return null;
    var cur = t.querySelector(":scope > .pn-hero." + cls);
    if (cur) return cur;
    if (cls === "pn-age") {   /* chỉ thẻ đang chọn (hoặc thẻ đầu nếu chưa chọn) */
      var all = document.querySelectorAll(".cs-agecard"), sel = document.querySelector('.cs-agecard[aria-checked="true"]') || all[0];
      if (host !== sel) return null;
    }
    var h = make(cls);
    if (cls === "pn-sheet") { var b = t.querySelector(".m-me-buddy"); b ? t.insertBefore(h, b) : t.insertBefore(h, t.firstChild); }
    else t.insertBefore(h, t.firstChild);
    return h;
  }
  function sync() {
    var id = pid();
    TARGETS.forEach(function (T) {
      document.querySelectorAll(T[0]).forEach(function (host) {
        var h = slot(host, T[2]);
        if (h && h.getAttribute("data-pn") !== id) (h.getAttribute("data-pn") ? swap : paint)(h, id, !!last && last !== id);   /* ô mới dựng lại sau khi đổi bạn (sheet): vẫn nảy lên */
      });
    });
    last = id;
    /* thẻ tuổi: bỏ hero ở thẻ không còn được chọn */
    document.querySelectorAll(".cs-agecard .pn-hero").forEach(function (h) {
      var c = h.closest(".cs-agecard"), sel = document.querySelector('.cs-agecard[aria-checked="true"]') || document.querySelector(".cs-agecard");
      if (c !== sel) h.remove();
    });
  }
  function later() { clearTimeout(timer); timer = setTimeout(sync, 90); }
  function start() {
    sync();
    if (window.MutationObserver) {
      new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-checked"] });
      new MutationObserver(later).observe(root, { attributes: true, attributeFilter: ["data-persona"] });
    }
    window.addEventListener("storage", function (e) { if (e.key === "ng-rp-persona") later(); });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
