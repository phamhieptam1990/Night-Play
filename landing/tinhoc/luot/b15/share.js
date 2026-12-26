/* Gửi bạn: tờ rơi ra ảnh dọc 9:16 hoặc tệp PNG rộng 1200 px (4 inch ở 300 dpi). Dựng ngay trên máy. */
import { openShare } from "../core/share.js";
import { paint } from "../core/draw-render.js";

const link = () => location.origin + location.pathname;
export function savePNG(doc) {
  const c = document.createElement("canvas");
  c.width = 1200; c.height = 1800;
  paint(c.getContext("2d"), doc, 0, 0, 1200 / doc.w);
  c.toBlob((blob) => {
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url;
    a.download = "to-roi-meo-may.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, "image/png");
}
export function sharePhoto(doc) {
  openShare("photo", {
    ready: true, footer: "Tin học 10 · Xưởng Mèo Mây", ink: "#14243f", halo: "rgba(255,255,255,.9)", sky: ["#bfe8ff", "#fff0d2", "#ffd79a"], link: link(),
    file: "to-roi-meo-may", alt: "Tờ rơi hội đổi sách của em",
    lines: [{ text: "TỜ RƠI CỦA EM", color: "#14243f", size: 76, y: 150 }],
    draw(g, w) {
      const k = (w * 0.8) / doc.w;
      g.save();
      g.shadowColor = "rgba(20,36,63,.35)"; g.shadowBlur = 30; g.fillStyle = "#fff";
      g.fillRect(w * 0.1, w * 0.2, w * 0.8, w * 1.2);
      g.restore();
      g.save();
      g.beginPath(); g.rect(w * 0.1, w * 0.2, w * 0.8, w * 1.2); g.clip();
      paint(g, doc, w * 0.1, w * 0.2, k);
      g.restore();
    },
  });
}
