/* Gửi bạn: ảnh 9:16 khay bánh, link thách ghép ra cùng bóng. Dựng ngay trên máy. */
import { openShare } from "../core/share.js";
import { paint } from "../core/draw-render.js";
import { SHADOWS } from "./docs.js";

const link = () => location.origin + location.pathname;
export function sharePhoto(doc) {
  openShare("photo", {
    ready: true, footer: "Tin học 10 · Xưởng Mèo Mây", ink: "#14243f", halo: "rgba(255,255,255,.9)", sky: ["#bfe8ff", "#fff0d2", "#ffd79a"],
    link: link(), file: "khay-banh-meo-may", alt: "Khay bánh quán Mèo Mây của em",
    lines: [{ text: "MẺ BÁNH CỦA EM", color: "#14243f", size: 82, y: 220 }, { text: "Union · Intersection · Difference", color: "#174a9c", size: 46, y: 310 }],
    draw(g, w) { paint(g, { ...doc, bg: "none" }, w * 0.06, w * 0.42, (w * 0.88) / doc.w); },
  });
}
export function shareDare(id) {
  const t = SHADOWS[id] || SHADOWS.moon;
  openShare("dare", { ready: true, link: link() + "?bong=" + id, dareTitle: "Ghép cho khớp bóng",
    dareText: `Thách bạn ghép ra bóng “${t.name}” từ hai hình.` });
}
