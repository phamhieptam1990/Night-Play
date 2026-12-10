/* Bản đồ truyện: LINH VẬT PHÓNG TO đọc lời kể lúc vào trang (bóng thoại trên đầu, chữ hiện từng từ), xong thu nhỏ về góc rồi biến mất để em xem bản đồ.
   Chỉ hiện MỘT lần mỗi lần mở trang (panel.js gọi ở lần đặt lời đầu tiên). Tự đọc nếu em chưa tắt tiếng; trình duyệt chặn tự phát thì vẫn hiện chữ theo nhịp. Chạm để bỏ qua.
   StoryTalk.show(tiêuĐề, lời) */
(function (root) {
  "use strict";
  var K = root.StoryCore, shown = false, el = null, t1 = 0, t2 = 0, wt = 0;
  function auto() { var a; try { a = localStorage.getItem("learn:auto"); } catch (e) {} return a !== "0"; }
  function end() {
    clearTimeout(t1); clearInterval(wt); if (!el) return; var e = el; el = null; root.__storySaying = ""; try { if (root.StoryVoice) root.StoryVoice.stop(); } catch (x) {}
    e.classList.add("out"); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 650);
  }
  function show(title, text) {
    if (!text || !document.body) return false;
    if (root.StoryGate && root.StoryGate.isOpen()) { root.StoryGate.onClose(function () { show(title, text); }); return true; }   /* chờ em bật loa xong rồi linh vật mới phóng to đọc*/
    var same = root.__storyTalked === text; root.__storyTalked = text; shown = true;
    if (!same && el) { clearTimeout(t1); clearInterval(wt); if (el.parentNode) el.parentNode.removeChild(el); el = null; }   /* điểm khác: thay bằng lời mới ngay */
    if (same) return false;   /* cùng câu vừa đọc ở màn trước (bản đồ lớp → bản đồ chủ đề): không phóng to và đọc lại */
    var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el = document.createElement("div"); el.className = "stk"; el.setAttribute("role", "status");
    var b = document.createElement("div"); b.className = "tb"; var m = document.createElement("img"); m.className = "tm"; m.alt = ""; m.src = K.face(K.subj, K.grade);
    if (title) { var tt = document.createElement("span"); tt.className = "tt"; tt.textContent = title; b.appendChild(tt); }
    var ws = String(text).split(/\s+/).filter(Boolean), sp = ws.map(function (w) {
      var s = document.createElement("span"); s.className = "w" + (reduce ? " on" : ""); s.textContent = w; b.appendChild(s); b.appendChild(document.createTextNode(" ")); return s;
    });
    el.appendChild(b); el.appendChild(m); document.body.appendChild(el); void el.offsetWidth; el.classList.add("on");
    el.addEventListener("pointerdown", end);
    var step = Math.min(420, Math.max(150, text.length * 62 / Math.max(1, ws.length))), i = 0;
    if (!reduce && sp.length) {   /* chữ chỉ chạy khi giọng THẬT SỰ phát (mp3 tải xong / em chạm bật loa); tắt tiếng thì chạy luôn; tối đa chờ 9 giây */
      var born = Date.now(), poll = setInterval(function () {
        var V = root.Voice, ok = !V || !V.began || (Date.now() - born > 250 && V.began()) || Date.now() - born > 9000; if (!ok || !el) { if (!el) clearInterval(poll); return; }
        clearInterval(poll); sp[0].classList.add("on", "cur"); i = 1;
        wt = setInterval(function () { if (i >= sp.length) { clearInterval(wt); return; } sp[i - 1].classList.remove("cur"); sp[i].classList.add("on", "cur"); i++; }, step);
      }, 80);
    }
    if (auto() && root.Voice) {
      try { var V = root.Voice, say = V.speak ? function (t, w, o) { V.speak(t, w, K.lang, o); } : function (t, w, o) { V.say(t, w, K.voiceLang(t), o); }; say(text, K.subj, { profile: "narr", fail: function () { if (root.__storySaying === text) root.__storySaying = ""; },
        done: function () { root.__storyHeard = text; if (root.__storySaying === text) root.__storySaying = ""; } }); root.__storySaying = text; } catch (e) {}   /* chỉ khi ĐỌC XONG trọn câu mới ghi nhận "đã nghe": cảnh truyện bỏ qua đọc lại câu này; bị ngắt giữa chừng thì cảnh đọc lại đủ */
    }
    /* hết giờ dự kiến mà giọng vẫn đang đọc thì CHỜ đọc xong rồi mới thu nhỏ (trước đây đóng đúng giờ và cắt ngang câu); tối đa thêm ~10 giây */
    var waits = 0, fin = function () { var sp = root.Voice && root.Voice.speaking ? root.Voice.speaking() : root.speechSynthesis && root.speechSynthesis.speaking; if (sp && el && waits++ < 20) { t1 = setTimeout(fin, 500); return; } end(); };
    t1 = setTimeout(fin, Math.min(9000, Math.max(2800, text.length * 85 + 1400)));
    return true;   /* true = đã phóng to đọc */
  }
  root.StoryTalk = { show: show };
})(window);
