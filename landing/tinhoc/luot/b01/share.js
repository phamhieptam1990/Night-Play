/* Gửi bạn: ảnh 9:16 "39 của tớ" hai nửa hai nghĩa; link đố bạn đoán con số của em nói về gì. */
import { openShare } from "../core/share.js";
import { drawBackdrop } from "./kit.js";

function halves(g, w, h) {
  const bw = w * 0.86, bh = bw * 0.68, x = w * 0.07;
  [["troi", h * 0.17, "Trời nắng gắt"], ["kham", h * 0.56, "Bạn đang sốt"]].forEach(([kind, y, line]) => {
    g.save();
    g.translate(x, y);
    drawBackdrop(g, bw, bh, kind);
    g.font = `900 ${bw * 0.3}px system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#2a1a14";
    g.fillText("39", bw * 0.45, bh * 0.45);
    g.font = `900 ${bw * 0.085}px system-ui, sans-serif`;
    g.fillText(line, bw / 2, bh * 0.72);
    g.restore();
  });
}

export function setupShare(api) {
  return {
    go(kind) {
      const { kind: k, v } = api.st().info;
      openShare(kind, {
        sky: ["#6d3a2c", "#47231f", "#1f0f0c"], ink: "#ffe9d6", footer: "Trạm tin · Tin học 10", halo: "rgba(24,8,4,.9)",
        file: "39-cua-to", alt: "Ảnh dọc: cùng số 39, hai phông, hai nghĩa", ready: true, draw: halves,
        lines: [{ text: "39 của tớ: hai nghĩa", color: "#ffd65a", size: 80, y: 220 }],
        link: `${location.origin}${location.pathname}#t=d${k.id}-${v}`,
        dareTitle: "Đố bạn: con số này nói về gì?", dareText: "Bạn chỉ thấy con số, phải đoán bối cảnh. Đáp án nằm trong link.",
        portrait() {}, restore() {}, demo() {},
      });
    },
  };
}
