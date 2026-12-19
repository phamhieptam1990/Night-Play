/* Header Tin học: bộ chọn lớp (<details class="th-cls">) đóng khi bấm ra ngoài / Esc / chọn xong; mũi tên lên-xuống chuyển giữa các lớp. Không phụ thuộc JS để dùng (details gốc). */
(function () {
  var d = document;
  [].forEach.call(d.querySelectorAll(".th-cls, .th-fmenu"), wire);
  function wire(box) {
  var sum = box.querySelector("summary");
  function items() { return [].slice.call(box.querySelectorAll("a")); }
  function close(focus) { box.removeAttribute("open"); if (focus) sum.focus(); }
  d.addEventListener("click", function (e) { if (box.open && !box.contains(e.target)) close(false); });
  box.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && box.open) { e.preventDefault(); close(true); return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    var l = items(), i = l.indexOf(d.activeElement);
    if (!box.open) return;
    e.preventDefault();
    var n = e.key === "ArrowDown" ? (i + 1) % l.length : (i - 1 + l.length) % l.length;
    l[i < 0 ? 0 : n].focus();
  });
  box.addEventListener("toggle", function () { sum.setAttribute("aria-expanded", String(box.open)); });
  sum.setAttribute("aria-expanded", "false");
  }
})();
