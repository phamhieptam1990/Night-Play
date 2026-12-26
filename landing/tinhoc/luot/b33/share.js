/* Gửi bạn: áp phích bìa hồ sơ "nhà thiết kế" 9:16 (dùng bố cục em xếp ở cảnh 3) và link rủ. */
import { openShare } from "../core/share.js";
import { paint } from "../core/draw-render.js";
import { para } from "../core/career-card.js";
import { posterDoc, posterStart } from "./docs.js";

export function roleOf(S) {
  if (S.way === "three" && S.asked.length === 3) return { name: "Người phác ý tưởng", why: "Em hỏi kĩ khách rồi dám vẽ nhiều bản." };
  if (S.asked.length === 3) return { name: "Người biết hỏi", why: "Em hỏi trước, vẽ sau." };
  return { name: "Người dám thử", why: "Em cứ làm rồi sửa dần. Nhớ hỏi khách nha." };
}
const link = () => location.origin + location.pathname;

export function sharePoster(S) {
  const role = roleOf(S), doc = posterDoc((S.layers || posterStart()).filter((o) => !o.id.startsWith("mk")));
  openShare("photo", {
    ready: true, file: "ho-so-nha-thiet-ke", alt: "Áp phích hồ sơ nhà thiết kế của em", footer: "Tin học 10 · Xưởng Mèo Mây", ink: "#14243f",
    halo: "rgba(255,255,255,.9)", sky: ["#bfe8ff", "#fff0d2", "#ffd79a"], lines: [], link: link(),
    draw(g, w) {
      const k = w / 1080;
      g.save();
      g.scale(k, k);
      g.shadowBlur = 0;
      para(g, "HỒ SƠ NHÀ THIẾT KẾ", 540, 110, 960, 70, "#14243f", 900);
      g.fillStyle = "#2fb6a8";
      g.fillRect(150, 230, 780, 970);
      paint(g, doc, 170, 250, 7.4);
      let y = para(g, role.name, 540, 1270, 940, 76, "#174a9c", 900) + 20;
      y = para(g, role.why, 540, y, 900, 46, "#14243f", 700) + 30;
      para(g, "Thẻ vai cho vui, không phải kết quả hướng nghiệp", 540, y, 940, 36, "#5a3a00", 700);
      g.restore();
    },
  });
}
export function dare() {
  openShare("dare", { ready: true, link: link(), dareTitle: "Xưởng thiết kế Mèo Mây", dareText: "Vô xưởng làm áp phích cho quán Mèo Mây với tớ." });
}
