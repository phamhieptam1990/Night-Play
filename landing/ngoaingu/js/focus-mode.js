/* "Chế độ tập trung" (html.ng-focus): đầu + chân trang chỉ còn phần cần dùng (css/focus-mode.css). Mặc định BẬT trên máy tính bảng (cảm ứng, cạnh ngắn màn hình
   601–1366), TẮT ở nơi khác; khoá ng-focus "1"/"0" ghi đè. Phần đầu (đồng bộ, trong <head>) chỉ gắn class để không nháy; phần sau DOM dựng nút "Học cùng AI"
   tròn + công tắc trong menu ☰. API: window.ngFocus = { on(), set(v) }. */
(function () {
  var KEY = "ng-focus", de = document.documentElement, vi = !/^en/i.test(de.lang || "vi");
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function dflt() {
    var s = window.screen || {}, lo = Math.min(s.width || 0, s.height || 0);
    return !!(window.matchMedia && matchMedia("(pointer: coarse)").matches) && lo >= 601 && lo <= 1366;
  }
  function on() { var v = get(); return v === "1" ? true : v === "0" ? false : dflt(); }
  function apply(v) { de.classList.toggle("ng-focus", v); }
  apply(on());
  var T = vi ? { name: "Chế độ tập trung", desc: "Ẩn bớt chữ ở đầu và chân trang", on: "Bật", off: "Tắt" } : { name: "Focus mode", desc: "Hide extra text in header and footer", on: "On", off: "Off" };
  var rows = [];
  function paint() { var v = on(); rows.forEach(function (b) { b.setAttribute("aria-checked", v ? "true" : "false"); b.querySelector(".ng-fm-st").textContent = v ? T.on : T.off; }); }
  function set(v) { try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) {} apply(v); paint(); }
  window.ngFocus = { on: on, set: set };
  function ready() {
    var ai = document.querySelector(".top .tools a.btn");   /* "Học cùng AI" → nút tròn có icon, chữ chỉ còn cho trình đọc màn hình */
    if (ai && !ai.querySelector(".ng-fm-ic")) {
      var tx = (ai.textContent || "").trim();
      ai.setAttribute("aria-label", tx); ai.title = tx;
      ai.innerHTML = '<span class="ng-fm-tx">' + tx + '</span><svg class="ng-fm-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9z"/><path d="M19 15l.9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9z"/></svg>';
    }
    var fr = document.querySelector(".foot .flinks"), sn = document.querySelector(".foot .vp-srcnote");   /* ghi chú nguồn dữ liệu → cuối danh sách ⋯ */
    if (fr && sn && !fr.querySelector(".ng-fm-src")) { var p = document.createElement("p"); p.className = "ng-fm-src"; p.innerHTML = sn.innerHTML; fr.appendChild(p); }
    addRows(); [300, 800, 1600].forEach(function (ms) { setTimeout(addRows, ms); });
  }
  function addRows() {   /* công tắc: cả bảng menu đầy đủ lẫn bảng nhỏ (menu ngang) */
    if (innerWidth < 601) return;
    document.querySelectorAll(".top .ng-links").forEach(function (host) {
      if (host.querySelector(".ng-mi-focus")) return;
      var b = document.createElement("button");
      b.type = "button"; b.className = "ng-mi ng-mi-x ng-mi-focus"; b.setAttribute("role", "switch");
      b.style.setProperty("--i", "url(/ngoaingu/assets/icons/focus.svg)");
      b.innerHTML = '<span class="ng-fm-l">' + T.name + '<small>' + T.desc + '</small></span><b class="ng-fm-st"></b>';
      b.addEventListener("click", function (e) { e.stopPropagation(); set(!on()); });
      host.insertBefore(b, host.querySelector(".ng-mi-lang") || null);
      rows.push(b);
    });
    paint();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
