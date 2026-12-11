/* Màn hình riêng toàn màn hình trên điện thoại (≤600px), dùng chung (css/m-fs.css). API: mFs.open(el, {title, onClose}) → true nếu đã mở (false trên máy tính: gọi nơi giữ cách cũ);
   mFs.close(); mFs.isOpen(); mFs.isMobile(). el được DỜI vào màn (giữ nguyên trình nghe sự kiện) và trả về đúng chỗ cũ khi đóng.
   Nút ← / Back của trình duyệt / vuốt lùi / Esc đều đóng; đóng xong trả vị trí cuộn trang cũ. */
(function () {
  if (window.mFs) return;
  var d = document, de = d.documentElement, stack = [], mq = matchMedia("(max-width: 600px)");
  var vi = /^vi/i.test(de.lang || "vi");
  function teardown() {
    var s = stack.pop();
    if (!s) return;
    var fin = function () {
      if (s.holder.parentNode) s.holder.replaceWith(s.el);
      s.root.remove();
      if (!stack.length) { de.classList.remove("ng-fs-open"); window.scrollTo(0, s.y); }
      if (s.onClose) s.onClose();
    };
    s.root.classList.add("out");
    if (mq.matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(fin, 180); else fin();
  }
  function close() {
    var s = stack[stack.length - 1];
    if (!s) return;
    if (history.state && history.state.mFs === stack.length) history.back(); else teardown();
  }
  function open(el, o) {
    if (!el || !mq.matches) return false;
    o = o || {};
    var y0 = window.scrollY;   /* đo TRƯỚC khi dời nội dung (trang ngắn lại thì trình duyệt kẹp vị trí cuộn) */
    var root = d.createElement("div"), bar = d.createElement("div"), back = d.createElement("button"), t = d.createElement("h2"), body = d.createElement("div"), holder = d.createElement("div");
    root.className = "m-fs"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true");
    bar.className = "m-fs-bar"; back.type = "button"; back.className = "m-fs-back"; back.setAttribute("aria-label", vi ? "Quay lại" : "Back");
    back.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
    t.className = "m-fs-title"; t.textContent = o.title || ""; body.className = "m-fs-body"; holder.hidden = true;
    root.setAttribute("aria-label", o.title || "");
    bar.append(back, t); root.append(bar, body);
    el.before(holder); body.append(el); d.body.append(root);
    stack.push({ root: root, el: el, holder: holder, y: y0, onClose: o.onClose });
    de.classList.add("ng-fs-open");
    try { history.pushState({ mFs: stack.length }, ""); } catch (e) {}
    back.addEventListener("click", close);
    root.tabIndex = -1; root.focus({ preventScroll: true });
    return true;
  }
  window.addEventListener("popstate", function () { if (stack.length && !(history.state && history.state.mFs >= stack.length)) teardown(); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && stack.length) { e.stopPropagation(); close(); } });
  window.mFs = { open: open, close: close, isOpen: function () { return stack.length > 0; }, isMobile: function () { return mq.matches; } };
})();
