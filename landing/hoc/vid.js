/* Video demo Học Vui: chỉ tải khi cuộn tới, tự phát tắt tiếng, dừng khi ra khỏi màn hình; bấm loa để nghe; bấm nút ▶ để phát lại.
   Không tự phát khi bật "giảm chuyển động" hoặc "tiết kiệm dữ liệu". Không cookie, không theo dõi. */
(function () {
  var d = document, calm = (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || (navigator.connection && navigator.connection.saveData);
  Array.prototype.forEach.call(d.querySelectorAll("video[data-vid]"), function (v) {
    var box = v.parentNode, play = box.querySelector(".vplay"), snd = box.querySelector(".vsnd"), loaded = false, want = false;
    function load() { if (loaded) return; loaded = true; v.src = v.getAttribute("data-vid"); }
    function paused(p) { if (p) box.setAttribute("data-paused", ""); else box.removeAttribute("data-paused"); }
    function go() { load(); var r = v.play(); if (r && r.catch) r.catch(function () { paused(true); }); }
    v.addEventListener("play", function () { paused(false); });
    v.addEventListener("pause", function () { paused(true); });
    if (play) play.addEventListener("click", function () { want = true; go(); });
    v.addEventListener("click", function () { if (v.paused) { want = true; go(); } else { want = false; v.pause(); } });
    if (snd) snd.addEventListener("click", function () {
      var on = v.muted; v.muted = !on; snd.setAttribute("aria-pressed", String(on));
      snd.setAttribute("aria-label", snd.getAttribute(on ? "data-on" : "data-off")); snd.firstChild.textContent = on ? "🔊" : "🔇";
      if (on) { v.currentTime = 0; want = true; go(); }
    });
    paused(true);
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (es) {
      var seen = es[0].isIntersecting;
      if (seen) { if ((!calm && !box.hasAttribute("data-click")) || want) go(); } else if (loaded && !v.paused) v.pause();
    }, { threshold: 0.5 }).observe(box);
  });
})();
