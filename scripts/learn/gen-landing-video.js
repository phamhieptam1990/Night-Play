// Sinh khối video cho landing Học Vui: khung điện thoại có <video> (trang từng môn) và mục "Xem 20 giây" (trang tổng). Video dựng bởi scripts/video/render.js.
const V = {
  toan: { vi: ["Xem Mochi dạy Toán: video 20 giây", "Ghép bóng có tổng bằng 10, Mochi gợi ý khi sai, bố mẹ xem được chỗ bé yếu."], en: ["Watch Mochi teach math: 20-second video", "Pop bubbles that add up to 10, Mochi hints when wrong, parents see where kids struggle."] },
  "tieng-viet": { vi: ["Xem Mầm dạy Tiếng Việt: video 20 giây", "Nhìn hình, ghép vần thành tiếng, Mầm gợi ý nhẹ nhàng, bố mẹ xem được vần bé còn vấp."], en: ["Watch Mầm teach Vietnamese: 20-second video", "Look at a picture, build the word, Mầm hints gently, parents see which sounds are hard."] },
  "tieng-anh": { vi: ["Xem Bibi dạy Tiếng Anh: video 20 giây", "Nghe giọng thật, chọn từ đúng, tập nói cùng Bibi, bố mẹ xem tiến bộ mỗi tuần."], en: ["Watch Bibi teach English: 20-second video", "Hear a real voice, pick the word, speak with Bibi, parents see weekly progress."] },
  hub: { vi: ["Xem Học Vui trong 20 giây", "Ba linh vật, ba môn, học bằng trò chơi, bố mẹ theo dõi được."], en: ["See Học Vui in 20 seconds", "Three mascots, three subjects, learning by play, with a parent view."] }
};
const URLS = { toan: ["/hoc/toan/", "/en/hoc/toan/"], "tieng-viet": ["/hoc/tieng-viet/", "/en/hoc/tieng-viet/"], "tieng-anh": ["/hoc/tieng-anh/", "/en/hoc/tieng-anh/"], hub: ["/hoc/", "/en/hoc/"] };
const FILE = { toan: "toan", "tieng-viet": "viet", "tieng-anh": "anh", hub: "hub" };
const fs = require("fs"), path = require("path");
/* ?v=<giờ sửa tệp>: dựng lại video thì địa chỉ đổi, trình duyệt và service worker không giữ bản cũ */
const ver = f => { try { return "?v=" + Math.floor(fs.statSync(path.join(__dirname, "../../landing", f)).mtimeMs / 1000).toString(36); } catch (e) { return ""; } };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const UI = { vi: { snd: "Bật tiếng", play: "Phát video", mute: "Tắt tiếng" }, en: { snd: "Turn sound on", play: "Play video", mute: "Mute" } };

/* khung điện thoại 9:18.5 chứa video (autoplay tắt tiếng khi cuộn tới, bấm loa để nghe); vid.js điều khiển */
function phone(id, l) {
  const f = `/hoc/video/${FILE[id]}-${l}`, [name, desc] = V[id][l], u = UI[l], vm = ver(f + ".mp4"), vj = ver(f + ".jpg");
  return `<div class="dev vdev"><div class="scr vscr"><video class="vid" data-vid="${f}.mp4${vm}" poster="${f}.jpg${vj}" width="720" height="1480" muted playsinline loop preload="none" aria-label="${esc(name)}"></video>
      <button class="vplay" type="button" aria-label="${u.play}"><svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></button>
      <button class="vsnd" type="button" data-on="${u.mute}" data-off="${u.snd}" aria-label="${u.snd}" aria-pressed="false"><span aria-hidden="true">🔇</span></button></div></div>`;
}
/* dữ liệu có cấu trúc VideoObject cho Google */
function ld(id, l) {
  const f = `https://nightplay.vn/hoc/video/${FILE[id]}-${l}`, [name, desc] = V[id][l];
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "VideoObject", name, description: desc, thumbnailUrl: f + ".jpg", contentUrl: f + ".mp4",
    uploadDate: "2026-12-02T14:30:00+07:00", duration: "PT20S", inLanguage: l, isFamilyFriendly: true })   /* uploadDate có múi giờ; không khai embedUrl vì trang không phải trình phát nhúng (Google chỉ cần contentUrl) */}</script>`;
}
/* mục "Xem 20 giây" của trang tổng */
function hubSection(l, tryHref, tryLabel) {
  const T = { vi: { tag: "Xem thử", h: "20 giây để thấy bé học vui thế nào", p: "Mochi, Mầm và Bibi biến bài học thành trò chơi: chạm, ghép, nghe, nói. Sai thì linh vật gợi ý từng bước, còn bố mẹ có trang riêng để biết con yếu ở đâu.", pts: ["Học bằng trò chơi, không phải làm bài khô khan", "Linh vật gợi ý, không đưa đáp án", "Bố mẹ xem được con tiến bộ mỗi tuần"] },
    en: { tag: "Watch", h: "20 seconds to see how kids learn by play", p: "Mochi, Mầm and Bibi turn lessons into games: tap, match, listen, speak. When kids slip, mascots hint step by step, and parents get their own page to see where kids struggle.", pts: ["Learning by games, not dry worksheets", "Mascots hint, never hand over answers", "Parents see progress every week"] } }[l];
  return `<section class="sec" id="xem"><div class="wrap demo rev"><div class="reveal"><span class="tag" style="text-align:left">${T.tag}</span><h2 style="text-align:left;margin:0 0 14px">${esc(T.h)}</h2>
    <p class="sub" style="text-align:left;margin:0 0 20px">${esc(T.p)}</p><ul class="points">${T.pts.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    <div class="cta"><a class="btn big" href="${tryHref}">${tryLabel} →</a></div></div>
    <div class="reveal vwrap">${phone("hub", l)}</div></div>${ld("hub", l)}</section>`;
}
module.exports = { phone, ld, hubSection, V, FILE, ver };
