/* Vẽ một ô cửa sổ nhà hàng xóm (kèm hai cần gạt p, q) và dãy bốn biển đèn AND OR XOR NOT. */
const F = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
export const WIN_W = 512, WIN_H = 420, SIGN_W = 1024, SIGN_H = 220;

function text(g, t, x, y, size, color) {
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `900 ${size}px ${F}`;
  g.shadowColor = "rgba(5,8,30,.9)"; g.shadowBlur = 12;
  g.fillStyle = color;
  g.fillText(t, x, y);
  g.shadowBlur = 0;
}
function circle(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
/* v: 0, 1 hoặc null (chưa thử); open 0..1 rèm kéo ra */
export function drawWindow(g, { a, b, v, open, sway }) {
  g.clearRect(0, 0, WIN_W, WIN_H);
  const x = 36, y = 8, w = 440, h = 292;
  const lit = v === 1;
  const sky = g.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, lit ? "#fff3b8" : "#141b45");
  sky.addColorStop(1, lit ? "#ffb03a" : "#27336e");
  g.fillStyle = sky;
  g.fillRect(x, y, w, h);
  if (v !== null) {
    if (lit) {
      /* bóng mèo nhảy múa sau ô cửa sáng đèn */
      const cx = 135, cy = 232 - Math.abs(sway) * 16, c = "#8a4a12";
      circle(g, cx, cy, 34, c); circle(g, cx, cy - 46, 27, c);
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(cx - 26, cy - 58); g.lineTo(cx - 22, cy - 92); g.lineTo(cx - 4, cy - 68);
      g.moveTo(cx + 26, cy - 58); g.lineTo(cx + 22, cy - 92); g.lineTo(cx + 4, cy - 68);
      g.fill();
    } else {
      circle(g, 135, 100, 34, "#ffe9b0"); circle(g, 150, 90, 30, "#1b2356");
    }
    text(g, v, 320, 154, 190, lit ? "#5a2c00" : "#dfe6ff");
  }
  /* rèm */
  const k = v === null ? 0 : open;
  const half = (w / 2) * (1 - k * 0.94);
  for (const side of [0, 1]) {
    const rx = side ? x + w - half : x;
    g.fillStyle = "#6b58b8";
    g.fillRect(rx, y, half, h);
    g.fillStyle = "#57479c";
    for (let i = 1; i < 6; i += 2) g.fillRect(rx + (half / 6) * i, y, half / 6, h);
  }
  if (v === null) text(g, "?", 256, 158 + sway * 6, 170, "#aef6ff");
  g.strokeStyle = "#efeaff"; g.lineWidth = 16;
  g.strokeRect(x, y, w, h);
  g.fillStyle = "#cfc6f2";
  g.fillRect(12, y + h + 2, 488, 22);
  lever(g, 70, 366, "p", a);
  lever(g, 306, 366, "q", b);
}
function lever(g, x, y, name, on) {
  text(g, name, x, y, 70, "#fff");
  g.lineCap = "round";
  g.strokeStyle = "#8f9ad0"; g.lineWidth = 12;
  g.beginPath(); g.moveTo(x + 34, y + 16); g.lineTo(x + 84, y + 16); g.stroke();
  g.strokeStyle = on ? "#ffc45e" : "#aab5ee"; g.lineWidth = 12;
  g.beginPath(); g.moveTo(x + 34, y + 16); g.lineTo(on ? x + 84 : x + 66, on ? y + 16 : y - 22); g.stroke();
  circle(g, on ? x + 84 : x + 66, on ? y + 16 : y - 22, 14, on ? "#ff6b57" : "#8f9ad0");
  text(g, on, x + 122, y, 70, on ? "#ffd36b" : "#c3ccff");
}
/* biển đang chọn sáng rực; bốn chấm = số trường hợp đã thử của phép đó */
export function drawSigns(g, ops, sel, seen) {
  g.clearRect(0, 0, SIGN_W, SIGN_H);
  ops.forEach((op, i) => {
    const cx = 128 + i * 256, on = i === sel;
    g.fillStyle = on ? "#ffcf5c" : "#2b3378";
    g.shadowColor = on ? "rgba(255,200,90,.95)" : "rgba(5,8,30,.6)"; g.shadowBlur = on ? 34 : 10;
    g.beginPath(); g.roundRect(cx - 112, 26, 224, 120, 60); g.fill();
    g.shadowBlur = 0;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `900 82px ${F}`;
    g.fillStyle = on ? "#22103f" : "#fff";
    g.fillText(op, cx, 90);
    for (let k = 0; k < 4; k++) circle(g, cx - 57 + k * 38, 184, 13, k < seen[i] ? "#ffd455" : "#6a74b8");
  });
}
