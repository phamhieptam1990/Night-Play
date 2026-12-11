/* Trang chủ điện thoại (khung app): các mục giải thích ở panel "Tìm hiểu" thu gọn mặc định (bấm tiêu đề để mở). Nội dung vẫn nằm trong DOM. Desktop không đổi. */
(function () {
  if (!matchMedia("(max-width: 600px)").matches) return;
  var ids = ["cach", "phanhoi", "riengtu", "hoidap"];
  function setup() {
    ids.forEach(function (id) {
      var sec = document.getElementById(id), h = sec && sec.querySelector("h2");
      if (!h || sec.classList.contains("m-fold")) return;
      sec.classList.add("m-fold", "closed");
      h.setAttribute("role", "button");
      h.tabIndex = 0;
      h.setAttribute("aria-expanded", "false");
      var toggle = function () {
        var shut = sec.classList.toggle("closed");
        h.setAttribute("aria-expanded", shut ? "false" : "true");
      };
      h.addEventListener("click", toggle);
      h.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();
})();
