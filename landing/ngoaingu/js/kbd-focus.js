/* Điện thoại: khi bấm vào ô nhập, đợi bàn phím ảo hiện rồi cuộn để ô nằm trên bàn phím (iOS không luôn tự làm vậy trong khung cuộn/chat).
   Dùng visualViewport (phần màn hình còn lại sau bàn phím). Máy bàn / có chuột: bỏ qua. */
(function () {
  if (!matchMedia("(pointer:coarse)").matches) return;
  var d = document;
  var field = function (e) {
    var t = e.target;
    return t && t.matches && t.matches("input[type=text],input[type=search],input:not([type]),textarea") && !t.closest(".m-dk") ? t : null;   /* ô trong thanh dock Từ điển: m-dict-dock.js tự lo */
  };
  var show = function (el) {
    var vv = window.visualViewport,
      vh = vv ? vv.height : innerHeight,
      form = el.closest(".ng-form,.vs-form") || el,
      r = form.getBoundingClientRect(),
      top = vv ? vv.offsetTop : 0;
    /* còn nằm gọn trong phần nhìn thấy (chừa 12px) thì không cuộn */
    if (r.top >= top + 8 && r.bottom <= top + vh - 12) return;
    var y = scrollY + r.bottom - (top + vh) + 20;
    scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  };
  d.addEventListener("focusin", function (e) {
    var el = field(e);
    if (!el) return;
    setTimeout(function () {
      show(el);
    }, 350); /* bàn phím mất ~250-300ms để trượt lên */
  });
  if (window.visualViewport)
    visualViewport.addEventListener("resize", function () {
      var el = d.activeElement;
      if (el && field({ target: el })) show(el);
    });
})();
