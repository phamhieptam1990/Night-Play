/* Menu ☰ máy tính của Tin học: (1) đổi mô tả hàng "Chế độ tập trung"; (2) thay popup "Độ tuổi" của Ngoại Ngữ (Trẻ em/Người lớn, tải lại trang, YouGlish) bằng hồ sơ riêng của Tin học (Theo lớp / Nhỏ / Vừa / Lớn, TH.age.set, đổi ngay không tải lại). Cũ: chữ riêng cho hàng "Chế độ tập trung" trong menu ☰ máy tính (focus-mode.js dựng hàng, ở đây chỉ đổi mô tả). Chỉ body.thpg. */
(function () {
  if (!document.body || !document.body.classList.contains("thpg")) return;
  function fix() {
    [].forEach.call(document.querySelectorAll(".ng-mi-focus small"), function (s) { s.textContent = "Gọn tiêu đề, tắt nền động, chỉ còn bài học"; });
  }
  [400, 900, 1800].forEach(function (ms) { setTimeout(fix, ms); });
})();

(function () {
  if (!document.body || !document.body.classList.contains("thpg")) return;
  var T = window.TH, OPT = [
    ["auto", "grid", "Theo lớp", "Tự chọn kiểu giao diện hợp với lớp đang học."],
    ["kid", "rocket", "Nhỏ", "Nút to, chữ lớn, nhiều hình. Hợp lớp 3 đến 5."],
    ["mid", "book", "Vừa", "Cân bằng giữa hình và chữ. Hợp lớp 6 đến 9."],
    ["teen", "cube", "Lớn", "Gọn, nhiều thông tin hơn. Hợp lớp 10 đến 12."]];
  function cur() { return T.store.get("th-age") || "auto"; }
  function build(pop) {
    if (pop.getAttribute("data-th")) return;
    pop.setAttribute("data-th", "1"); pop.innerHTML = "";
    var b = document.createElement("b"); b.textContent = "Kiểu giao diện"; pop.append(b);
    OPT.forEach(function (o) {
      var r = document.createElement("button"); r.type = "button"; r.className = "ag-opt"; r.setAttribute("role", "radio"); r.dataset.v = o[0];
      r.append(T.icon(o[1], 22));
      var t = document.createElement("span"), s = document.createElement("strong"), m = document.createElement("small");
      s.textContent = o[2]; m.textContent = o[3]; t.append(s, m); r.append(t);
      r.addEventListener("click", function () { T.age.set(o[0]); sync(pop); });
      pop.append(r);
    });
    var n = document.createElement("p"); n.className = "ag-n"; n.textContent = "Đổi ngay, không cần tải lại trang."; pop.append(n);
    sync(pop);
  }
  function sync(pop) { var c = cur(); [].forEach.call(pop.querySelectorAll(".ag-opt"), function (r) { r.setAttribute("aria-checked", String(r.dataset.v === c)); }); }
  function fix() { var p = document.querySelector(".ag-pop"); if (p) build(p); var b = document.getElementById("agBtn"); if (b) { b.setAttribute("aria-label", "Kiểu giao diện"); b.title = "Kiểu giao diện"; } }
  [60, 400, 900, 1800].forEach(function (ms) { setTimeout(fix, ms); });
})();
