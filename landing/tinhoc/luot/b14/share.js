/* Gửi bạn: thiệp thành ảnh 9:16 và clip chữ chạy quanh đường. Dựng ngay trên máy. */
import { openShare } from "../core/share.js";
import { paint } from "../core/draw-render.js";
import { card } from "./docs.js";

const base = (extra) => ({
  ready: true, footer: "Tin học 10 · Xưởng Mèo Mây", ink: "#14243f", halo: "rgba(255,255,255,.9)", sky: ["#bfe8ff", "#fff0d2", "#ffd79a"],
  link: location.origin + location.pathname, file: "thiep-meo-may", alt: "Thiệp khai trương quán Mèo Mây của em", ...extra,
});
const face = (g, w, doc) => paint(g, { ...doc, bg: "none" }, w * 0.05, w * 0.4, (w * 0.9) / doc.w);
const title = (w) => [{ text: "THIỆP CỦA EM", color: "#14243f", size: 82, y: 220 }, { text: "Chữ chạy theo đường (Put on Path)", color: "#174a9c", size: 46, y: 310 }];

export function sharePhoto(c) {
  openShare("photo", base({ lines: title(), draw: (g, w) => face(g, w, card(c)) }));
}
export function shareClip(c) {
  const canvas = document.createElement("canvas");
  let t0 = performance.now();
  openShare("clip", base({
    file: "thiep-chu-chay", lines: title(), stage: { renderer: { domElement: canvas }, resize() {}, render() {} }, portrait() {}, restore() {},
    demo(step) { if (!step) t0 = performance.now(); },
    draw(g, w) {
      const t = Math.min(1, (performance.now() - t0) / 4600);
      /* vòng tròn: chữ chạy hai vòng; đường hở: chữ trượt từ đầu tới cuối */
      face(g, w, card({ ...c, off: c.shape === "circle" ? t * 2 : t }));
    },
  }));
}
