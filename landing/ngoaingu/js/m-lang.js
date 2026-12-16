/* Chọn ngôn ngữ trên điện thoại (≤600px): thay MỌI hàng 3 nút English / 日本語 / 한국어 (.ng-tab, .vt-tab, .cs-lang…) bằng MỘT nút tròn 40px (chữ ngắn EN/JA/KO)
   mở sheet nhỏ 3 mục (ô màu + ✓). Tự dò theo cấu trúc: phần tử có ≥2 nút con trực tiếp, mỗi nút có lang ∈ {en,ja,ko}. Nút gốc GIỮ trong DOM (ẩn bằng CSS), chọn = b.click(),
   nên logic cũ không đổi. Nút gắn ngay trong nhóm gốc (cuối hàng đầu tiên của nội dung; trong màn fs thì ở thanh trên/hàng của nhóm), không tạo hàng riêng. CSS: css/m-lang.css. */
(function () {
  var d = document, mq = matchMedia("(max-width: 600px)"), vi = !/^en/i.test(d.documentElement.lang || "vi") && !/^\/en\//.test(location.pathname);
  var META = { en: ["EN", "A", "English"], ja: ["JA", "あ", "日本語"], ko: ["KO", "한", "한국어"] };
  var GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg>';
  var sheet = null, opener = null;
  function langBtns(g) { return [].filter.call(g.children, function (c) { return c.tagName === "BUTTON" && !c.classList.contains("m-lang-btn"); }); }
  function isGroup(g) {
    var bs = langBtns(g);
    if (bs.length < 2 || bs.length > 3) return false;
    var seen = {};
    return bs.every(function (b) { var l = b.getAttribute("lang"); if (!META[l] || seen[l]) return false; seen[l] = 1; return true; });
  }
  function cur(g) { var on = langBtns(g).filter(function (b) { return b.classList.contains("on") || b.getAttribute("aria-selected") === "true" || b.getAttribute("aria-pressed") === "true"; })[0]; return on ? on.getAttribute("lang") : langBtns(g)[0].getAttribute("lang"); }
  function label(g) { return (vi ? "Ngôn ngữ: " : "Language: ") + META[cur(g)][2]; }
  function paint(btn, g) {
    var l = cur(g);
    btn.innerHTML = GLOBE + "<b>" + META[l][0] + "</b>";
    btn.setAttribute("aria-label", label(g));
  }
  function make(g) {
    var btn = d.createElement("button");
    btn.type = "button"; btn.className = "m-lang-btn"; btn.setAttribute("aria-haspopup", "dialog");
    btn.mGroup = g; paint(btn, g);
    btn.addEventListener("click", function (e) { e.stopPropagation(); open(btn); });
    new MutationObserver(function () { paint(btn, g); }).observe(g, { attributes: true, subtree: true, attributeFilter: ["class", "aria-selected", "aria-pressed"] });
    return btn;
  }
  function closeSheet(back) {
    if (!sheet) return;
    sheet.remove(); sheet = null; d.removeEventListener("keydown", onKey, true);
    if (back && opener && opener.isConnected) opener.focus();
  }
  function onKey(e) {
    if (e.key === "Escape") { e.stopPropagation(); closeSheet(true); return; }
    if (e.key === "Tab" && sheet) {
      var items = [].slice.call(sheet.querySelectorAll("button")), i = items.indexOf(d.activeElement);
      e.preventDefault(); items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && sheet) {
      var its = [].slice.call(sheet.querySelectorAll(".m-lang-it")), k = its.indexOf(d.activeElement);
      e.preventDefault(); its[(k + (e.key === "ArrowDown" ? 1 : -1) + its.length) % its.length].focus();
    }
  }
  function open(btn) {
    closeSheet(false);
    var g = btn.mGroup, now = cur(g); opener = btn;
    var root = d.createElement("div"), box = d.createElement("div"), h = d.createElement("p");
    root.className = "m-lang-sheet"; box.className = "m-lang-box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
    h.className = "m-lang-h"; h.id = "m-lang-h"; h.textContent = vi ? "Chọn ngôn ngữ" : "Choose a language"; box.setAttribute("aria-labelledby", "m-lang-h");
    box.appendChild(h);
    langBtns(g).forEach(function (b) {
      var l = b.getAttribute("lang"), it = d.createElement("button"), on = l === now;
      it.type = "button"; it.className = "m-lang-it" + (on ? " on" : ""); it.setAttribute("lang", l); it.setAttribute("aria-current", on ? "true" : "false");
      it.innerHTML = '<i class="m-lang-ic m-lang-' + l + '" aria-hidden="true">' + META[l][1] + "</i><span>" + META[l][2] + '</span><em aria-hidden="true">' + (on ? "✓" : "") + "</em>";
      it.addEventListener("click", function () { closeSheet(true); if (!on) b.click(); });
      box.appendChild(it);
    });
    root.appendChild(box);
    root.addEventListener("click", function (e) { if (e.target === root) closeSheet(true); });
    d.body.appendChild(root); sheet = root; d.addEventListener("keydown", onKey, true);
    (box.querySelector(".m-lang-it.on") || box.querySelector(".m-lang-it")).focus();
  }
  function scan() {
    if (!mq.matches) return;
    [].forEach.call(d.querySelectorAll(".ng-tabs, .vt-tabs, .cs-langs, [role=tablist], .rp-lg-seg"), function (g) {
      if (g.classList.contains("m-lang-g") || !isGroup(g)) return;
      if (g.closest(".m-pagebar, .m-lang-sheet")) return;
      g.classList.add("m-lang-g"); g.appendChild(make(g));
    });
  }
  /* Gom ĐỒNG BỘ trong callback MutationObserver (microtask, chạy trước khi vẽ) để nhóm gốc không kịp hiện một nhịp. Chỉ quét khi có nút được thêm. */
  function onMut(ms) {
    for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { scan(); return; }
  }
  function init() { scan(); new MutationObserver(onMut).observe(d.body, { childList: true, subtree: true }); mq.addEventListener && mq.addEventListener("change", scan); }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
})();
