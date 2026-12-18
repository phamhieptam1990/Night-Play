/* Hỗ trợ MÙ MÀU: html[data-ng-cb="1"] + data-ng-cbm="rg"|"by" (css/colorblind.css). Khoá localStorage ng-cb = "" | "rg" | "by".
   Chạy sớm trong <head> (trước font-size.js) để không nháy màu. API: ngCb() đọc, ngCb("rg") đặt, ngCb.modes. Sự kiện "ng-cb".
   Máy tính: thêm hàng chọn vào popup "Aa" (.fs-pop). Mobile: hàng trong sheet Tôi (js/m-me-set.js gọi ngCb.row()). */
(function () {
  /* Nút ⚙ "Cài đặt khác" RIÊNG cạnh nút Aa (Aa chỉ còn Cỡ chữ): mọi hàng cài đặt phụ (mù màu, giọng thật, giọng đọc, kết nối) nằm trong popup này. Dùng chung: colorblind.js, real-voice-set.js, net-flaky.js. Trả về popup (nơi append hàng). */
  window.ngFsMore = window.ngFsMore || function () {
    var pop = document.querySelector(".set-pop"); if (pop) return pop;
    var tools = document.querySelector(".top .tools, nav.nav .tools"); if (!tools) return document.createElement("div");
    var vi = !/^en/i.test(document.documentElement.lang || "vi"), t = vi ? "Cài đặt khác" : "More settings";
    var btn = document.createElement("button"); btn.id = "setBtn"; btn.type = "button"; btn.className = "fs-btn set-btn"; btn.title = t; btn.setAttribute("aria-label", t);
    btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
    pop = document.createElement("div"); pop.className = "fs-pop set-pop"; pop.hidden = true;
    var h = document.createElement("b"); h.textContent = t; pop.appendChild(h);
    var shut = function () { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", function () { pop.hidden = !pop.hidden; btn.setAttribute("aria-expanded", String(!pop.hidden)); });   /* không chặn nổi bọt: popup Aa tự đóng */
    document.addEventListener("click", function (e) { if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) shut(); }, true);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { shut(); btn.focus(); } });
    var fb = document.getElementById("fsBtn"); tools.insertBefore(btn, fb ? fb.nextSibling : tools.firstChild);
    (tools.closest(".top, nav.nav") || document.body).appendChild(pop); return pop;
  };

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
    var pop = ngFsMore(); if (pop.querySelector(".cb-row:not(.rv-row)")) return;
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
