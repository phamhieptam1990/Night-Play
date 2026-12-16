/* Hỗ trợ MÙ MÀU: html[data-ng-cb="1"] + data-ng-cbm="rg"|"by" (css/colorblind.css). Khoá localStorage ng-cb = "" | "rg" | "by".
   Chạy sớm trong <head> (trước font-size.js) để không nháy màu. API: ngCb() đọc, ngCb("rg") đặt, ngCb.modes. Sự kiện "ng-cb".
   Máy tính: thêm hàng chọn vào popup "Aa" (.fs-pop). Mobile: hàng trong sheet Tôi (js/m-me-set.js gọi ngCb.row()). */
(function () {
  var KEY = "ng-cb", de = document.documentElement, en = !/^vi/i.test(de.lang || "vi"), MODES = ["", "rg", "by"];
  var T = en ? { t: "Color-blind support", off: "Off", rg: "Red-green", by: "Blue-yellow", d: "Blue/orange or teal/red pairs, plus ✓ ✗ marks and patterns." }
    : { t: "Hỗ trợ mù màu", off: "Tắt", rg: "Đỏ-lục", by: "Xanh-vàng", d: "Đổi cặp màu đúng/sai và thêm dấu ✓ ✗, vân, gạch chân." };
  function get() { try { var v = localStorage.getItem(KEY); return MODES.indexOf(v) > 0 ? v : ""; } catch (e) { return ""; } }
  function apply(v) { if (v) { de.setAttribute("data-ng-cb", "1"); de.setAttribute("data-ng-cbm", v); } else { de.removeAttribute("data-ng-cb"); de.removeAttribute("data-ng-cbm"); } }
  apply(get());
  window.ngCb = function (v) {
    if (v === undefined) return get();
    v = MODES.indexOf(v) > 0 ? v : "";
    try { localStorage.setItem(KEY, v); } catch (e) {}
    apply(v); window.dispatchEvent(new Event("ng-cb")); window.dispatchEvent(new Event("resize")); return v;
  };
  ngCb.text = T; ngCb.modes = MODES;
  window.addEventListener("storage", function (e) { if (e.key === KEY) { apply(get()); window.dispatchEvent(new Event("ng-cb")); } });
  /* popup "Aa" (máy tính): nhóm 3 nút radio */
  function build() {
    var pop = document.querySelector(".fs-pop"); if (!pop || pop.querySelector(".cb-row:not(.rv-row)")) return;
    var w = document.createElement("div"); w.className = "cb-row"; w.setAttribute("role", "radiogroup"); w.setAttribute("aria-label", T.t);
    w.innerHTML = "<b></b>"; w.firstChild.textContent = T.t;
    MODES.forEach(function (m) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.dataset.v = m; b.textContent = T[m || "off"];
      b.addEventListener("click", function (e) { e.stopPropagation(); ngCb(m); paint(); });
      w.appendChild(b);
    });
    function paint() { [].forEach.call(w.querySelectorAll("button"), function (b) { b.setAttribute("aria-checked", String(b.dataset.v === get())); }); }
    window.addEventListener("ng-cb", paint); paint(); pop.appendChild(w);
  }
  document.addEventListener("DOMContentLoaded", function () { setTimeout(build, 30); });
})();
