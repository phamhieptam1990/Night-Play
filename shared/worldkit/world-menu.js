/* WorldKit menu: thanh trên chỉ giữ ← + chỉ số + nút ☰; các nút còn lại (?, sách, sổ thú, nhà, loa…) tự gom vào bảng thả xuống. Theo dõi nút thêm vào sau (loa, ?). */
(function (root) {
  "use strict";
  var SVG_MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h14"/></svg>';
  var SVG_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  root.WorldKit.menu = function (h) {
    var f0 = h.firstElementChild, keep = f0 && f0.tagName === "A" && f0.classList.contains("wk-btn") ? f0 : null, panel = document.createElement("div"), btn = document.createElement("button"), sp = h.querySelector(".wk-sp");
    if (h.__wkm) return; h.__wkm = 1;
    panel.className = "wk-menu"; panel.hidden = true; btn.type = "button"; btn.className = "wk-btn wk-mbtn"; btn.setAttribute("aria-label", "Menu"); btn.setAttribute("aria-expanded", "false"); btn.innerHTML = SVG_MENU;
    function flag() { var on = !!panel.querySelector("[data-n]:not([data-n=''])"); btn.classList.toggle("has", on); }
    function toggle(v) { panel.hidden = v === undefined ? !panel.hidden : !v; btn.setAttribute("aria-expanded", String(!panel.hidden)); btn.innerHTML = panel.hidden ? SVG_MENU : SVG_X; }
    btn.onclick = function () { toggle(); };
    panel.addEventListener("click", function (e) { if (e.target.closest("a,button")) setTimeout(function () { toggle(false); }, 60); });
    document.addEventListener("pointerdown", function (e) { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) toggle(false); });
    h.appendChild(btn); h.appendChild(panel);
    function sweep() {
      [].slice.call(h.children).forEach(function (c) {
        if (c === keep || c === btn || c === panel || c === sp || c.classList.contains("wk-pill") || c.classList.contains("wk-lv")) return;
        if (c.tagName === "A" || c.tagName === "BUTTON" || c.classList.contains("wg-q") || c.classList.contains("wk-btn")) panel.appendChild(c);
      });
      if (h.lastElementChild !== panel || btn.nextSibling !== panel) { h.appendChild(btn); h.appendChild(panel); }
      flag();
    }
    sweep(); new MutationObserver(function () { sweep(); }).observe(h, { childList: true });
    new MutationObserver(flag).observe(panel, { attributes: true, subtree: true, attributeFilter: ["data-n"] });
  };
})(window);
