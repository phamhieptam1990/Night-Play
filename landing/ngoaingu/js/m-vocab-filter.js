/* Từ vựng trên điện thoại (≤600px): hàng chip lọc ngôn ngữ (Tất cả / EN / 日本語 / 한국어) được ẩn bằng CSS (vẫn còn trong DOM),
   thay bằng MỘT nút tròn 40px trong ô tìm; bấm = mở tấm chọn (dùng chung giao diện .m-lang-sheet của js/m-lang.js, css/m-lang.css).
   Chọn một mục = bấm chip thật nên logic lọc không đổi. */
(function () {
  if (window.mVFilter) return;   /* nạp 1 lần (tệp có thể được nạp thêm từ js/m-dict-fs.js cho màn Từ điển) */
  var d = document, KEY = ["ALL", "EN", "JA", "KO"], IC = ["✱", "A", "あ", "한"], CLS = ["all", "en", "ja", "ko"];
  var GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9s1-6.300 3.500-9z"/></svg>';
  var en = function () { return /^en/i.test(d.documentElement.lang); }, sheet = null, opener = null;
  function chips(g) { return [].slice.call(g.querySelectorAll(".vs-chip")); }
  function curIdx(g) { return Math.max(0, chips(g).findIndex(function (c) { return c.classList.contains("on"); })); }
  function paint(btn, g) {
    var cs = chips(g), i = curIdx(g);
    btn.innerHTML = GLOBE + "<b>" + (KEY[i] || "") + "</b>";
    btn.setAttribute("aria-label", (cs[i] ? cs[i].textContent : "") + " — " + (en() ? "change language filter" : "đổi bộ lọc ngôn ngữ"));
  }
  function close(back) {
    if (!sheet) return;
    sheet.remove(); sheet = null; d.removeEventListener("keydown", onKey, true);
    if (back && opener && opener.isConnected) opener.focus();
  }
  function onKey(e) {
    if (!sheet) return;
    if (e.key === "Escape") { e.stopPropagation(); close(true); return; }
    var its = [].slice.call(sheet.querySelectorAll(".m-lang-it")), k = its.indexOf(d.activeElement);
    if (e.key === "Tab" || e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault(); its[(k + (e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey) ? -1 : 1) + its.length) % its.length].focus();
    }
  }
  function open(btn, g) {
    close(false); opener = btn;
    var root = d.createElement("div"), box = d.createElement("div"), h = d.createElement("p"), now = curIdx(g);
    root.className = "m-lang-sheet"; box.className = "m-lang-box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
    h.className = "m-lang-h"; h.id = "m-vf-h"; h.textContent = en() ? "Show words in" : "Hiện từ của"; box.setAttribute("aria-labelledby", "m-vf-h");
    box.appendChild(h);
    chips(g).forEach(function (c, i) {
      var it = d.createElement("button"), on = i === now;
      it.type = "button"; it.className = "m-lang-it" + (on ? " on" : ""); it.setAttribute("aria-current", on ? "true" : "false");
      if (c.lang) it.setAttribute("lang", c.lang);
      it.innerHTML = '<i class="m-lang-ic m-lang-' + (CLS[i] || "all") + '" aria-hidden="true">' + (IC[i] || "") + "</i><span></span><em aria-hidden=\"true\">" + (on ? "✓" : "") + "</em>";
      it.querySelector("span").textContent = c.lang === "en" ? "English" : c.textContent;
      it.addEventListener("click", function () { close(true); if (!on) c.click(); });
      box.appendChild(it);
    });
    root.appendChild(box);
    root.addEventListener("click", function (e) { if (e.target === root) close(true); });
    d.body.appendChild(root); sheet = root; d.addEventListener("keydown", onKey, true);
    (box.querySelector(".m-lang-it.on") || box.querySelector(".m-lang-it")).focus();
  }
  /* gắn nút 🌐 vào một ô tìm: form = .vs-form, g = nhóm chip lọc (.vs-filters) */
  function attach(form, g) {
    if (!g || !form || form.querySelector(".m-vfilter")) return !!(g && form);
    var btn = d.createElement("button");
    btn.type = "button"; btn.className = "m-lang-btn m-vfilter"; btn.setAttribute("aria-haspopup", "dialog");
    btn.addEventListener("click", function (e) { e.stopPropagation(); open(btn, g); });
    form.appendChild(btn); paint(btn, g);
    new MutationObserver(function () { paint(btn, g); }).observe(g, { childList: true, subtree: true, attributes: true });
    return true;
  }
  window.mVFilter = { attach: attach };
  function init() { return attach(d.querySelector(".vp-search .vs-form"), d.querySelector(".vs-filters")); }
  var n = 0, t = setInterval(function () { if (init() || ++n > 40) clearInterval(t); }, 150);
})();
