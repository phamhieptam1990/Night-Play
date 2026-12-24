/* /moi/: clip hero (chỉ thêm khi mạng + thiết bị cho phép, ảnh tĩnh là mặc định), chuyển cảnh ảnh nở sang trang riêng,
   và chấm "mới từ lần bạn ghé trước" (chỉ lưu trên máy, không cookie). */
(function () {
  "use strict";
  var d = document, body = d.body;
  var all = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var net = navigator.connection || {};
  var allowClip = !still.matches && !net.saveData && !/(^|-)(2g|3g)$/.test(net.effectiveType || "") && !(navigator.deviceMemory < 4);

  /* ---- mới từ lần ghé trước ---- */
  try {
    var ids = all("[data-id]").map(function (p) { return p.getAttribute("data-id"); });
    var list = !!d.querySelector(".mt");
    var fresh = sessionStorage.getItem("np-moi-new");
    if (fresh === null && list) {
      var old = JSON.parse(localStorage.getItem("np-moi-seen") || "null");
      fresh = JSON.stringify(old ? ids.filter(function (id) { return old.indexOf(id) < 0; }) : []);
      sessionStorage.setItem("np-moi-new", fresh);
      localStorage.setItem("np-moi-seen", JSON.stringify(ids.filter(function (id, i) { return ids.indexOf(id) === i; })));
    }
    fresh = JSON.parse(fresh || "[]");
    all("[data-id]").forEach(function (p) {
      if (fresh.indexOf(p.getAttribute("data-id")) < 0) return;
      var dot = d.createElement("span"); dot.className = "mo-dot"; dot.title = body.getAttribute("data-seen");
      var sr = d.createElement("span"); sr.className = "mo-sr"; sr.textContent = body.getAttribute("data-seen");
      dot.appendChild(sr); p.insertBefore(dot, p.firstChild);
    });
  } catch (e) {}

  /* ---- chuyển cảnh: ảnh của mục vừa bấm nở thành hero trang riêng (trình duyệt không hỗ trợ thì chuyển trang như thường) ---- */
  d.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".mc-go, .mt-go, .mh-cta .ghost");
    if (!a || still.matches) return;
    var img = a.closest("article").querySelector("img");
    all("img").forEach(function (i) { i.style.viewTransitionName = ""; });
    if (img) img.style.viewTransitionName = "mo-hero";
  });
  addEventListener("pageshow", function () { all("img[style]").forEach(function (i) { i.style.viewTransitionName = ""; }); });

  /* ---- clip hero ---- */
  if (!allowClip) return;
  var phone = matchMedia("(max-width: 599px)"), paused = false;
  var hosts = all("[data-clip]");
  if (!hosts.length) return;
  function active(h) { return h.classList.contains("md-feat") || (phone.matches ? h === hosts[0] : h.classList.contains("on")); }
  function sync() {
    hosts.forEach(function (h) {
      var v = h.querySelector("video"), on = active(h) && h.dataset.seen === "1" && !d.hidden;
      if (on && !v) v = make(h);
      if (v) { if (on && !paused) v.play().catch(function () {}); else v.pause(); }
    });
  }
  function make(h) {
    var img = h.querySelector("img"), v = d.createElement("video");
    v.className = "mo-clip " + (img.classList.contains("mh-bg") ? "mh-bg" : "md-bg");
    v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true"); v.tabIndex = -1;
    v.src = h.getAttribute("data-clip");
    v.addEventListener("playing", function () { v.classList.add("go"); });
    img.insertAdjacentElement("afterend", v);
    var b = d.createElement("button"); b.type = "button"; b.className = "mo-pause"; b.setAttribute("aria-label", body.getAttribute("data-pause"));
    b.addEventListener("click", function () {
      paused = !paused;
      all(".mo-pause").forEach(function (x) { x.classList.toggle("off", paused); x.setAttribute("aria-label", body.getAttribute(paused ? "data-resume" : "data-pause")); });
      sync();
    });
    if (paused) b.classList.add("off");
    h.appendChild(b);
    return v;
  }
  /* chỉ tải sau khi trang đã tải xong và rảnh, và khi hero đang trong khung nhìn: không tính vào tải đầu */
  function start() {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { en.target.dataset.seen = en.isIntersecting ? "1" : ""; }); sync(); }, { threshold: .25 });
    hosts.forEach(function (h) { io.observe(h); });
    new MutationObserver(sync).observe(d.querySelector("main"), { subtree: true, attributes: true, attributeFilter: ["class"] });
    d.addEventListener("visibilitychange", sync);
  }
  addEventListener("load", function () { setTimeout(start, 2500); });
})();
