/* Gửi bạn: ảnh 9:16 có sticker và thông số, link mở lại đúng sticker. */
import { openShare } from "../core/share.js";
import { render } from "./sticker.js";

export function setupShare(api) {
  return {
    go(kind) {
      const st = api.st().state;
      const info = {
        sky: ["#2c5d70", "#173a52", "#0b1c2a"], ink: "#e8fbff", footer: "Xưởng ảnh · Tin học 10", halo: "rgba(4,16,26,.9)",
        file: "sticker-cua-to", alt: "Ảnh dọc có sticker em tô", ready: true,
        draw(g, w, h) {
          g.imageSmoothingEnabled = false;
          g.drawImage(render(st.code, 256), w * 0.14, h * 0.28, w * 0.72, w * 0.72);
        },
        lines: [{ text: "Sticker của tớ", color: "#fff0d6", size: 92, y: 260 }, { text: "8 × 8 điểm ảnh", color: "#ffd65a", size: 72, y: 380 }],
        link: `${location.origin}${location.pathname}#t=p${st.code}`,
        dareTitle: "Sticker tớ tự tô", dareText: "Bạn mở link sẽ thấy đúng sticker này, rồi tô tiếp. Hình nằm ngay trong link.",
        portrait() {}, restore() {}, demo() {},
      };
      openShare(kind, info);
    },
  };
}
