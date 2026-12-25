/* Gửi bạn cho cảnh "Điện thoại": ảnh 9:16 là chiếc máy vẽ lại, link đố bạn. info() -> { draw(c, W, H), title, alt, code, dareTitle, dareText } */
import { openShare } from "./share.js";

export const phoneShare = (lesson, footer, info) => (api) => ({
  go(kind) {
    const d = info(api.st());
    openShare(kind, {
      sky: ["#2b5f73", "#24204a", "#141238"], ink: "#e8f4ff", footer, halo: "rgba(10,12,40,.9)", file: lesson + "-cua-to", alt: d.alt, ready: true,
      lines: [{ text: d.title, color: "#ffd65a", size: 76, y: 210 }],
      draw(g, w, h) {
        const sw = w * 0.82, sh = sw * 1.3, x = w * 0.09, y = h * 0.17;
        g.fillStyle = "#2b2350";
        g.beginPath(); g.roundRect(x - 24, y - 24, sw + 48, sh + 48, 70); g.fill();
        g.save();
        g.translate(x, y);
        g.beginPath(); g.roundRect(0, 0, sw, sh, 50); g.clip();
        /* hàm vẽ máy giả nghĩ theo khổ 570 x 741 */
        g.scale(sw / 570, sh / 741);
        d.draw(g, 570, 741);
        g.restore();
      },
      link: `${location.origin}${location.pathname}#t=${d.code}`, dareTitle: d.dareTitle, dareText: d.dareText,
      portrait() {}, restore() {}, demo() {},
    });
  },
});
