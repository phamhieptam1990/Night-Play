/* Thau thử tôm ở trang chủ: video kết xuất img/kit/thau-xoay.* khi đã có tệp; chưa có thì ảnh thật tôm con trong thau. */
"use strict";
const fs = require("fs"), path = require("path");
const NHAN = "Thau nước xoáy: tôm con khoẻ bám ở mép, con yếu bị cuốn vào giữa";
module.exports = (root, G, anh) => {
  const co = f => fs.existsSync(path.join(root, "img", "kit", f));
  const nguon = ["thau-xoay-s.webm", "thau-xoay-s.mp4", "thau-xoay.webm", "thau-xoay.mp4"].filter(co);
  if (!nguon.length || !co("thau-xoay.webp")) return anh("tom-con-trong-thau thau-hinh");
  const s = f => '<source src="' + G + "img/kit/" + f + '" type="video/' + f.split(".").pop() + '"' + (f.includes("-s.") ? ' media="(max-width: 51.99em)"' : "") + ">";
  return '<video class="thau-hinh" muted loop playsinline preload="none" poster="' + G + 'img/kit/thau-xoay.webp" width="720" height="720" aria-label="' + NHAN + '">' + nguon.map(s).join("") + "</video>\n" +
    '<button type="button" class="thau-nut" hidden aria-pressed="false"><span class="an">Dừng hình thau</span><svg viewBox="0 0 24 24" aria-hidden="true"><path class="dung" d="M8 5v14M16 5v14"/><path class="chay" d="M7 5l12 7-12 7Z"/></svg></button>';
};
