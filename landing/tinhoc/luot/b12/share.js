/* Gửi bạn: huy hiệu ra PNG, ảnh 9:16 và clip phóng to 8 lần không vỡ. Dựng ngay trên máy. */
import { openShare } from "../core/share.js";
import { paint } from "../core/draw-render.js";

const link = () => location.origin + location.pathname;
export function savePNG(doc) {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  paint(c.getContext("2d"), { ...doc, bg: "none" }, 0, 0, 1024 / doc.w);
  c.toBlob((blob) => {
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url;
    a.download = "huy-hieu-meo-may.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, "image/png");
}
const base = (doc, extra) => ({
  ready: true, footer: "Tin học 10 · Xưởng Mèo Mây", ink: "#14243f", halo: "rgba(255,255,255,.9)", sky: ["#bfe8ff", "#fff0d2", "#ffd79a"], link: link(), ...extra,
});
export function sharePhoto(doc) {
  openShare("photo", base(doc, { file: "huy-hieu-meo-may", alt: "Huy hiệu quán Mèo Mây của em",
    lines: [{ text: "HUY HIỆU CỦA EM", color: "#14243f", size: 82, y: 220 }, { text: "Vẽ bằng hình vectơ", color: "#174a9c", size: 50, y: 310 }],
    draw(g, w) { paint(g, { ...doc, bg: "none" }, w * 0.08, w * 0.42, (w * 0.84) / doc.w); },
  }));
}
export function shareClip(doc) {
  const canvas = document.createElement("canvas");
  let zoom = 1, t0 = performance.now();
  openShare("clip", base(doc, {
    file: "phong-to-khong-vo", lines: [], stage: { renderer: { domElement: canvas }, resize() {}, render() {} }, portrait() {}, restore() {},
    demo(step) { if (!step) t0 = performance.now(); },
    draw(g, w, h) {
      const t = Math.min(1, (performance.now() - t0) / 4200);
      zoom = 1 + 7 * t * t;
      const k = ((w * 0.86) / doc.w) * zoom;
      g.save();
      g.beginPath();
      g.rect(0, h * 0.2, w, h * 0.62);
      g.clip();
      paint(g, { ...doc, bg: "none" }, w / 2 - 50 * k, h * 0.51 - 46 * k, k);
      g.restore();
      g.fillStyle = "#14243f";
      g.textAlign = "center";
      g.font = `900 ${w / 13}px ui-rounded, system-ui, sans-serif`;
      g.fillText(`Phóng ${zoom.toFixed(0)} lần vẫn nét`, w / 2, h * 0.13);
    },
  }));
}
