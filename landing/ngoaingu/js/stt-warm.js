/* Tải ngầm bộ nghe (mô hình Whisper chạy trên máy, vài trăm MB) — CHỈ khi sắp dùng tới:
   - Trang Học thử (khung chat): luôn tải (màn chào cũng đợi mô hình xong rồi mới vào chat).
   - Trang Ngoại Ngữ khác: chỉ với người đã từng vào chat (ng-rp-welcomed) VÀ không dùng mạng di động / tiết kiệm dữ liệu → lần sau vào chat gần như có sẵn.
   Khách mới chỉ xem trang giới thiệu, từ vựng… thì KHÔNG tải gì. Mô hình lưu trong trình duyệt nên chỉ tải một lần. */
(function () {
  var onChat = /\/(hoc-thu|try)\/?$/.test(location.pathname),
    seen = false,
    c = navigator.connection,
    slow = !!c && (c.saveData === true || c.type === "cellular" || /^(slow-2g|2g|3g)$/.test(c.effectiveType || ""));
  try { seen = localStorage.getItem("ng-rp-welcomed") === "1"; } catch (e) {}
  if (!onChat && !(seen && !slow)) return;
  var go = function () {
    /* máy yếu (điện thoại, ≤4 GB RAM / ≤4 nhân) ở trang ngoài chat: không tải nền */
    import("/ngoaingu/js/stt/models.js").then(function (md) {
      if (!onChat && md.weak()) return;
      return import("/ngoaingu/js/learn/speech.js").then(function (m) { m.warm(); });
    }).catch(function () {});
  };
  if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 4000 });
  else setTimeout(go, 2500);
})();
