/* NHẠC NỀN VƯỜN THÚ (shared/play-music.js, tự sinh, không tệp): cảnh các chuồng = nhạc êm chậm kiểu đồng cỏ; mở hoạt động / ấp trứng (có lớp phủ .hx) = nhịp vui hơn. Theo nút loa của trang (PlaySound): tắt loa là im.
   Chỉ bắt đầu SAU lần chạm đầu (chính sách autoplay, tránh dồn nốt khi AudioContext còn đóng); mỗi 0,9 giây kiểm tra đang ở cảnh nào để đổi bản. */
(function () {
  "use strict";
  const TH = { garden: { root: 60, step: .65, wave: "sine", vol: .05 }, play: { root: 64, step: .4, wave: "triangle", vol: .042 } };
  let started = false, cur = "";
  const want = () => document.querySelector(".hx") ? "play" : "garden";
  function set(n) { if (!started || cur === n || !window.PlayMusic) return; cur = n; PlayMusic.start(TH[n]); }
  const first = () => { if (started) return; started = true; set(want()); };
  ["pointerdown", "keydown", "touchstart"].forEach(e => addEventListener(e, first, { passive: true, once: true }));
  setInterval(() => set(want()), 900);
})();
