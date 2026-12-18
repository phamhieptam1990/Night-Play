/* Nạp cấu hình lớp: trang lớp đặt <html data-th-class="lop-10">, lop-N/config.js đã gọi TH.registerClass.
   TH.loadClass(id) đặt TH.cls (cấu hình), TH.TOPICS (mục lục), TH.READY (bài đã có nội dung). Dữ liệu từng lớp nằm ở lop-N/config.js, không ở đây. */
(function () {
  var T = window.TH;
  T.loadClass = function (id) {
    var c = T.classes[id];
    if (!c) return null;
    T.cls = c;
    T.TOPICS = c.topics;
    T.READY = c.READY || [];
    return c;
  };
  /* bạn dẫn chủ đề: config.topics[i].mascot, thiếu thì bạn mặc định của lớp (người dùng vẫn chọn bạn/theme bất kỳ ở menu Tôi) */
  T.mascotOf = function (tp) {
    return (tp && tp.mascot) || (T.cls && T.cls.defaultMascot) || "cyber-fox";
  };
  T.lid = function (n) {
    return "b" + (n < 10 ? "0" : "") + n;
  };
  T.loadClass(document.documentElement.getAttribute("data-th-class"));
})();
