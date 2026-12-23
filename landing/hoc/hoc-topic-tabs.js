/* Chọn lớp trong "Chủ đề theo lớp" (trang môn): không tải lại trang, phím ←/→/Home/End, nhớ lớp (learn:grade). */
(function () {
  var bar = document.querySelector(".tt-bar"); if (!bar) return;
  var tabs = [].slice.call(bar.querySelectorAll(".tt-tab"));
  function pick(t, focus) {
    tabs.forEach(function (b) { var on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute("aria-controls")).hidden = !on; });
    if (focus) t.focus();
    try { localStorage.setItem("learn:grade", t.dataset.g); } catch (e) {}
  }
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { pick(b); });
    b.addEventListener("keydown", function (e) {
      var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
      if (j < 0) return; e.preventDefault(); pick(tabs[(j + tabs.length) % tabs.length], true);
    });
  });
  try { var g = localStorage.getItem("learn:grade"), t = tabs.filter(function (b) { return b.dataset.g === g; })[0]; if (t && t !== tabs[0]) pick(t); } catch (e) {}
})();
