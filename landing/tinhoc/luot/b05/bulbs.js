/* Vẽ dàn bóng đèn của cảnh 6 lên canvas: dây treo, bóng thuỷ tinh có đui, cần gạt tí hon thay cho chữ p, q. */
const F = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";

export function bulbArt(g) {
  const circle = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); };
  function halo(x, y, r, a, b) {
    const h = g.createRadialGradient(x, y, 6, x, y, r);
    h.addColorStop(0, a); h.addColorStop(1, b);
    g.fillStyle = h;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  /* bóng: đui ở trên, bầu tròn ở dưới */
  function glass(x, y, r, fill) {
    g.fillStyle = "#8f9ad0";
    g.fillRect(x - r * 0.34, y - r * 1.34, r * 0.68, r * 0.42);
    g.fillStyle = "#5d679c";
    g.fillRect(x - r * 0.38, y - r * 1.17, r * 0.76, r * 0.09);
    g.fillStyle = fill;
    circle(x, y, r); g.fill();
    g.fillStyle = "rgba(255,255,255,.45)";
    g.beginPath(); g.ellipse(x - r * 0.42, y - r * 0.4, r * 0.16, r * 0.3, 0.7, 0, 7); g.fill();
  }
  function shade(x, y, r, top, bottom) {
    const f = g.createRadialGradient(x - r * 0.3, y - r * 0.35, 4, x, y, r);
    f.addColorStop(0, top); f.addColorStop(1, bottom);
    return f;
  }
  function text(t, x, y, color, size) {
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `900 ${size}px ${F}`;
    g.shadowColor = "rgba(5,8,30,.95)"; g.shadowBlur = 14;
    g.fillStyle = color;
    g.fillText(t, x, y);
    g.shadowBlur = 0;
  }
  return {
    back(w, h) {
      g.save();
      g.translate(w / 2, h / 2);
      g.scale(1, h / w);
      halo(0, 0, w * 0.6, "rgba(10,14,48,.88)", "rgba(10,14,48,0)");
      g.restore();
    },
    title: text,
    cord(x, y0, y1) {
      g.strokeStyle = "rgba(150,162,220,.45)";
      g.lineWidth = 5;
      g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 10, (y0 + y1) / 2, x, y1); g.stroke();
    },
    bulb(x, y, v, k, hi) {
      const r = (hi ? 68 : 58) * k;
      if (v) halo(x, y, r * 2, "rgba(255,210,110,.95)", "rgba(255,160,50,0)");
      glass(x, y, r, shade(x, y, r, v ? "#fffef2" : "#525d98", v ? "#ffb93a" : "#1b2250"));
      text(v, x, y + 6, v ? "#5a3000" : "#e6ebff", Math.round(66 * k));
    },
    unknown(x, y, wobble) {
      g.save();
      g.translate(x, y - 75);
      g.rotate(wobble);
      g.translate(-x, -(y - 75));
      halo(x, y, 100, "rgba(127,240,255,.22)", "rgba(127,240,255,0)");
      glass(x, y, 56, "rgba(127,240,255,.16)");
      text("?", x, y + 6, "#aef6ff", 70);
      g.restore();
    },
    lever(x, y, on) {
      g.lineCap = "round";
      g.strokeStyle = "#6f7ab8"; g.lineWidth = 12;
      g.beginPath(); g.moveTo(x - 30, y + 14); g.lineTo(x + 30, y + 14); g.stroke();
      g.strokeStyle = on ? "#ffc45e" : "#8f9ad0"; g.lineWidth = 11;
      g.beginPath(); g.moveTo(x - 30, y + 14); g.lineTo(x + (on ? 30 : 12), y + (on ? 14 : -30)); g.stroke();
      g.fillStyle = on ? "#ff6b57" : "#8f9ad0";
      circle(x + (on ? 30 : 12), y + (on ? 14 : -30), 13); g.fill();
      text(on, x, y + 56, on ? "#ffd36b" : "#aab5ee", 46);
    },
  };
}
