/* Thẻ vai cuối chuyện: vẽ trên canvas (dùng cho màn trong cảnh và ảnh 9:16), khoe và rủ bạn lập đội.
   card = { kicker, role, why, traits: [chữ], note, color, marks?: ["ok"|"warn"|"none"] } */
import { openShare } from "./share.js";

const F = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";

export function wrap(g, text, maxW) {
  const lines = [""];
  for (const w of text.split(" ")) {
    const next = lines[lines.length - 1] ? lines[lines.length - 1] + " " + w : w;
    if (lines[lines.length - 1] && g.measureText(next).width > maxW) lines.push(w);
    else lines[lines.length - 1] = next;
  }
  return lines;
}
/* đoạn chữ giữa khung; trả về y ngay dưới đoạn */
export function para(g, text, x, y, maxW, size, color, weight = 800) {
  g.font = `${weight} ${size}px ${F}`;
  g.fillStyle = color;
  g.textAlign = "center";
  g.textBaseline = "top";
  for (const l of wrap(g, text, maxW)) { g.fillText(l, x, y, maxW); y += size * 1.22; }
  return y;
}

export function shareCard(kind, card, { footer, file, link, dareText, dareTitle }) {
  openShare(kind, {
    ready: true, file, footer, link, dareText, dareTitle, alt: "Thẻ vai của em", ink: "#14243f", halo: "rgba(255,255,255,.9)",
    sky: ["#bfe6ff", "#fff1d6", "#ffd9a8"], lines: [],
    draw(g, w, h) {
      const k = w / 1080;
      g.save();
      g.scale(k, k);
      g.shadowBlur = 0;
      g.fillStyle = "#fff";
      g.beginPath(); g.roundRect(70, 260, 940, 1350, 60); g.fill();
      g.fillStyle = card.color;
      g.beginPath(); g.roundRect(70, 260, 940, 330, [60, 60, 0, 0]); g.fill();
      para(g, card.kicker, 540, 310, 860, 52, "#fff", 800);
      para(g, card.role, 540, 415, 860, 92, "#fff", 900);
      let y = para(g, card.why, 540, 660, 840, 66, "#14243f", 800) + 50;
      for (const t of card.traits) y = para(g, "★ " + t, 540, y, 840, 60, "#174a9c", 800) + 20;
      /* đường đã đi: mỗi đốt một dấu */
      (card.marks || []).forEach((m, i) => {
        const x = 180 + i * 120;
        g.fillStyle = m === "ok" ? "#12704a" : m === "warn" ? "#ffcf5c" : "#d9deea";
        g.beginPath(); g.arc(x, 1285, 42, 0, 7); g.fill();
        para(g, m === "ok" ? "✓" : m === "warn" ? "!" : String(i + 1), x, 1262, 80, 46, m === "ok" ? "#fff" : "#2b1a00", 900);
      });
      para(g, card.note, 540, 1420, 840, 44, "#4a3a12", 700);
      g.restore();
    },
  });
}
