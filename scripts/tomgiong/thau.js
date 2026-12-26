/* Thau thử tôm ở trang chủ: video kết xuất img/kit/thau-xoay.* khi đã có tệp; chưa có thì ảnh thật tôm con trong thau. */
"use strict";
const fs = require("fs"), path = require("path");
const NHAN = "Thau nước xoáy: tôm con khoẻ bám ở mép, con yếu bị cuốn vào giữa";
module.exports = (root, G, anh) => {
  const co = f => fs.existsSync(path.join(root, "img", "kit", f));
  /* chỉ MP4 H.264 (iPhone giải mã bằng phần cứng); ?v= để máy cũ không giữ bản đã lưu */
  const V = "?v=2", nguon = ["thau-xoay-s.mp4", "thau-xoay.mp4"].filter(co);
  if (!nguon.length || !co("thau-xoay.webp")) return anh("tom-con-trong-thau thau-hinh");
  const s = f => '<source src="' + G + "img/kit/" + f + V + '" type="video/mp4"' + (f.includes("-s.") ? ' media="(max-width: 51.99em)"' : "") + ">";
  return '<video class="thau-hinh" muted loop playsinline preload="none" poster="' + G + "img/kit/thau-xoay.webp" + V + '" width="840" height="752" aria-label="' + NHAN + '">' + nguon.map(s).join("") + "</video>\n" +
    '<button type="button" class="thau-nut" hidden aria-pressed="false"><span class="an">Dừng hình thau</span><svg viewBox="0 0 24 24" aria-hidden="true"><path class="dung" d="M8 5v14M16 5v14"/><path class="chay" d="M7 5l12 7-12 7Z"/></svg></button>';
};
