/* Trang game dùng màn bật loa chung (shared/play-sound.js): nạp trước nhóm giọng của trang. Thẻ: <script src="…/voice-warm-page.js" data-group="khucho"></script>. Nạp sau voice-prefetch.js + voice-load.js. */
(function () {
  "use strict";
  var s = document.currentScript, g = s && s.getAttribute("data-group");
  if (g && window.VoiceLoad) window.VoiceLoad.watch(g);
})();
