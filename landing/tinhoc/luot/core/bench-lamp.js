/* Đèn bàn thử: xanh = hình tròn + dấu tích + chữ ĐÚNG, đỏ = hình vuông + dấu chéo + chữ SAI (mù màu vẫn đọc được). */
import { panel, round, fit, squash } from "./kit-nha-may.js";

export function drawLamp(g, W, H, state, word = true) {
  const cx = W / 2, cy = word ? H * 0.4 : H / 2, r = Math.min(W, H) * (word ? 0.34 : 0.46);
  g.save();
  g.lineCap = g.lineJoin = "round";
  if (state === "ok") {
    g.beginPath();
    g.arc(cx, cy, r, 0, 7);
    g.fillStyle = "#12a150";
    g.fill();
  } else if (state === "bad") round(g, cx - r, cy - r, r * 2, r * 2, r * 0.22, "#d1123f");
  else {
    g.beginPath();
    g.arc(cx, cy, r * 0.9, 0, 7);
    g.fillStyle = "#c3d0d4";
    g.fill();
  }
  g.strokeStyle = "#fff";
  g.lineWidth = r * 0.12;
  g.stroke();
  g.beginPath();
  g.lineWidth = r * 0.24;
  if (state === "ok") { g.moveTo(cx - r * 0.45, cy + r * 0.02); g.lineTo(cx - r * 0.1, cy + r * 0.38); g.lineTo(cx + r * 0.5, cy - r * 0.32); g.stroke(); }
  if (state === "bad") {
    g.moveTo(cx - r * 0.42, cy - r * 0.42); g.lineTo(cx + r * 0.42, cy + r * 0.42);
    g.moveTo(cx + r * 0.42, cy - r * 0.42); g.lineTo(cx - r * 0.42, cy + r * 0.42);
    g.stroke();
  }
  g.restore();
  if (word && state !== "off") {
    round(g, cx - W * 0.44, H * 0.77, W * 0.88, H * 0.23, H * 0.1, "#ffffff");
    fit(g, state === "ok" ? "ĐÚNG" : "SAI", cx, H * 0.89, W * 0.8, H * 0.21, state === "ok" ? "#0a6b35" : "#a80f35");
  }
}

/* một đèn đứng riêng; set("ok" | "bad" | "off") */
export function benchLamp(size = 0.8, word = true) {
  const mesh = panel(size, word ? size * 1.2 : size, null, { px: 200 });
  let cur = "";
  mesh.set = (state = "off") => {
    if (state === cur) return mesh;
    cur = state;
    mesh.redraw((g, W, H) => drawLamp(g, W, H, state, word));
    if (state !== "off") squash(mesh, 0.25);
    return mesh;
  };
  mesh.set("off");
  return mesh;
}
