/* rb-size-seg.js - bộ chọn cỡ khối dạng segmented "2×2 3×3 4×4 5×5" DÙNG CHUNG (menu ⋯ tab Chơi, đầu tab Học / Giải / Hẹn giờ, Cài đặt).
 * Chọn ở đâu thì RB.dim.set(n) -> sự kiện 'rb:dim' -> mọi bộ chọn đang có trong trang tự đổi dấu chọn (không cần nối riêng từng nơi).
 * API: RB.sizeSeg = { make() -> phần tử .rb-sz-bs (radiogroup, 4 nút .rb-sz-b >= 44px), mount(host, { before }) -> phần tử bọc .rb-szseg đã chèn vào host }. Style: css/rb-size.css. */
(function () {
  var RB = window.RB = window.RB || {};
  function lbl(n) { return n + '×' + n; }
  function make() {
    var box = document.createElement('div'), btns = [];
    box.className = 'rb-sz-bs'; box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-label', 'Cỡ khối');
    RB.dim.SIZES.forEach(function (n) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'rb-sz-b'; b.textContent = lbl(n); b.dataset.n = String(n); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', lbl(n));
      b.addEventListener('click', function () { RB.dim.set(n); });
      box.appendChild(b); btns.push(b);
    });
    function sync() { var cur = RB.dim.get(); btns.forEach(function (b) { b.setAttribute('aria-checked', String(+b.dataset.n === cur)); b.tabIndex = +b.dataset.n === cur ? 0 : -1; }); }
    box.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      e.preventDefault(); var i = RB.dim.SIZES.indexOf(RB.dim.get()), n = RB.dim.SIZES[(i + d + 4) % 4]; RB.dim.set(n);
      var nb = box.querySelector('[data-n="' + n + '"]'); if (nb) nb.focus();
    });
    addEventListener('rb:dim', sync); sync(); return box;
  }
  function mount(host, o) {
    var w = document.createElement('div'); w.className = 'rb-szseg'; w.appendChild(make());
    if (o && o.before) host.insertBefore(w, o.before); else host.insertBefore(w, host.firstChild);
    return w;
  }
  RB.sizeSeg = { make: make, mount: mount };
})();
