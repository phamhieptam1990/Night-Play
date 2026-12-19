/* Widget "assemble": STUB đợt 0 (kế hoạch docs/PLAN-TINHOC-LOP10-WIDGET-MOI.md). Đợt sau thay bằng bản thật; giữ tên đăng ký. */
(function () {
  var T = window.TH,
    h = T.h;
  T.widget("assemble", function (host) {
    var box = h("div", { class: "thw-box thw-read", role: "status" }, "Sắp có");
    host.appendChild(box);
    return {
      destroy: function () {
        if (box.parentNode) box.parentNode.removeChild(box);
      },
    };
  });
})();
