/* Hình vẽ trên màn các máy (canvas 2D): mặt Bit, tắt, cuộc gọi của bà, tranh, phim, chữ, mũi tên. Mọi hàm: (g, W, H). */
const oval = (g, x, y, rx, ry, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = c; g.fill(); };
const back = (g, W, H, c) => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
const stroke = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; };

export const off = (g, W, H) => {
  back(g, W, H, "#27314f");
  g.fillStyle = "rgba(255,255,255,.12)";
  g.beginPath(); g.moveTo(W * 0.1, 0); g.lineTo(W * 0.4, 0); g.lineTo(W * 0.12, H); g.lineTo(0, H); g.lineTo(0, H * 0.3); g.fill();
};

/* mặt cười chung (màn đang bật) */
export const smile = (g, W, H) => {
  back(g, W, H, "#7fe3ff");
  const s = Math.min(W, H);
  for (const x of [-1, 1]) oval(g, W / 2 + x * s * 0.18, H * 0.42, s * 0.065, s * 0.09, "#17305c");
  stroke(g, "#17305c", s * 0.07);
  g.beginPath(); g.arc(W / 2, H * 0.52, s * 0.2, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
};

export function bitFace(g, W, H, bg = "#ffd86b", wink = false) {
  back(g, W, H, bg);
  const s = Math.min(W, H) * 0.94, x = W / 2, y = H * 0.55;
  stroke(g, "#4cb2fa", s * 0.08);
  g.beginPath(); g.arc(x, y - s * 0.04, s * 0.38, Math.PI, 0); g.stroke();
  oval(g, x, y, s * 0.36, s * 0.4, "#24628c");
  for (const k of [-1, 1]) oval(g, x + k * s * 0.13, y - s * 0.07, s * 0.16, s * 0.17, "#fff");
  oval(g, x, y + s * 0.07, s * 0.2, s * 0.14, "#fff");
  for (const k of [-1, 1]) {
    oval(g, x + k * s * 0.38, y, s * 0.08, s * 0.12, "#4cb2fa");
    if (wink && k > 0) { stroke(g, "#20143a", s * 0.04); g.beginPath(); g.arc(x + s * 0.13, y - s * 0.05, s * 0.06, Math.PI, 0); g.stroke(); }
    else { oval(g, x + k * s * 0.13, y - s * 0.08, s * 0.065, s * 0.082, "#20143a"); oval(g, x + k * s * 0.13 + s * 0.022, y - s * 0.11, s * 0.022, s * 0.022, "#fff"); }
    oval(g, x + k * s * 0.22, y + s * 0.07, s * 0.05, s * 0.03, "#ff8fb3");
  }
  g.fillStyle = "#ff9f2e";
  g.beginPath(); g.moveTo(x - s * 0.08, y + s * 0.01); g.lineTo(x + s * 0.08, y + s * 0.01); g.lineTo(x, y + s * 0.12); g.fill();
}

export function grandma(g, W, H) {
  back(g, W, H, "#ffd7e2");
  const s = Math.min(W, H), x = W / 2, y = H * 0.56;
  oval(g, x, y + s * 0.52, s * 0.4, s * 0.25, "#8a6cf0");
  oval(g, x, y - s * 0.31, s * 0.18, s * 0.14, "#dfe3ee");
  oval(g, x, y - s * 0.06, s * 0.34, s * 0.32, "#dfe3ee");
  oval(g, x, y + s * 0.03, s * 0.26, s * 0.27, "#ffd2ac");
  stroke(g, "#5b4a6e", s * 0.028);
  for (const k of [-1, 1]) {
    g.beginPath(); g.arc(x + k * s * 0.11, y - s * 0.01, s * 0.08, 0, 7); g.stroke();
    g.beginPath(); g.arc(x + k * s * 0.11, y + s * 0.01, s * 0.035, Math.PI, 0); g.stroke();
    oval(g, x + k * s * 0.17, y + s * 0.11, s * 0.045, s * 0.03, "#ff9bb0");
  }
  g.beginPath(); g.moveTo(x - s * 0.03, y - s * 0.02); g.lineTo(x + s * 0.03, y - s * 0.02); g.stroke();
  stroke(g, "#c4455f", s * 0.035);
  g.beginPath(); g.arc(x, y + s * 0.11, s * 0.09, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
}

/* tranh: nhà, mặt trời, cây */
export function drawing(g, W, H, part = 1) {
  back(g, W, H, "#fffdf5");
  const s = Math.min(W, H);
  if (part > 0.05) { oval(g, W * 0.8, H * 0.22, s * 0.13, s * 0.13, "#ffc53d"); }
  g.fillStyle = "#3ec46d"; g.fillRect(0, H * 0.78, W * Math.min(1, part * 2), H * 0.22);
  if (part > 0.4) {
    g.fillStyle = "#4cb2fa"; g.fillRect(W * 0.22, H * 0.46, W * 0.36, H * 0.34);
    g.fillStyle = "#ff5d73"; g.beginPath(); g.moveTo(W * 0.17, H * 0.47); g.lineTo(W * 0.4, H * 0.2); g.lineTo(W * 0.63, H * 0.47); g.fill();
    g.fillStyle = "#7a4a2a"; g.fillRect(W * 0.36, H * 0.6, W * 0.09, H * 0.2);
  }
  if (part > 0.7) { g.fillStyle = "#7a4a2a"; g.fillRect(W * 0.76, H * 0.58, W * 0.04, H * 0.22); oval(g, W * 0.78, H * 0.54, s * 0.14, s * 0.16, "#2e9e57"); }
}

/* phim: cá bơi trong biển, t = giây */
export function film(g, W, H, t = 0) {
  back(g, W, H, "#1f7fc4");
  const s = Math.min(W, H);
  for (let i = 0; i < 6; i++) oval(g, ((i * 0.19 + 0.07) % 1) * W, H - ((t * 0.3 + i * 0.27) % 1) * H, s * 0.035, s * 0.035, "rgba(255,255,255,.55)");
  [["#ff9f2e", 0.4, 0.2, 1], ["#ffdd4a", 0.7, 0.14, 1.5]].forEach(([c, yy, r, v]) => {
    const x = (((t * 0.22 * v) % 1.4) - 0.2) * W, y = H * yy + Math.sin(t * 3 * v) * s * 0.04;
    oval(g, x, y, s * r, s * r * 0.62, c);
    g.fillStyle = c; g.beginPath(); g.moveTo(x - s * r * 0.8, y); g.lineTo(x - s * r * 1.6, y - s * r * 0.6); g.lineTo(x - s * r * 1.6, y + s * r * 0.6); g.fill();
    oval(g, x + s * r * 0.45, y - s * r * 0.12, s * r * 0.14, s * r * 0.14, "#20143a");
  });
}

export function heart(g, x, y, r, c = "#ff4d6d") {
  g.fillStyle = c;
  g.beginPath(); g.moveTo(x, y + r);
  g.bezierCurveTo(x - r * 1.5, y, x - r, y - r * 1.1, x, y - r * 0.35);
  g.bezierCurveTo(x + r, y - r * 1.1, x + r * 1.5, y, x, y + r);
  g.fill();
}
export function star(g, x, y, r, c = "#ffc53d") {
  g.fillStyle = c; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.48 : r; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * k, y + Math.sin(a) * k); }
  g.closePath(); g.fill();
}
export const love = (g, W, H) => { back(g, W, H, "#fff"); heart(g, W / 2, H * 0.48, Math.min(W, H) * 0.3); };

export function letters(g, W, H, text) {
  back(g, W, H, "#fff");
  g.fillStyle = "#17305c";
  g.font = `900 ${H * 0.42}px ui-rounded, system-ui, sans-serif`;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, W / 2, H / 2, W * 0.92);
}
/* màn nền xanh + mũi tên chuột ở (u, v) trong 0..1 */
export function pointer(g, W, H, u, v) {
  back(g, W, H, "#bdeecb");
  star(g, W * 0.8, H * 0.3, H * 0.14);
  const x = W * u, y = H * v, s = H * 0.34;
  g.fillStyle = "#17305c"; stroke(g, "#fff", s * 0.1);
  g.beginPath();
  g.moveTo(x, y); g.lineTo(x, y + s); g.lineTo(x + s * 0.27, y + s * 0.75); g.lineTo(x + s * 0.45, y + s * 1.12);
  g.lineTo(x + s * 0.64, y + s * 1.02); g.lineTo(x + s * 0.46, y + s * 0.68); g.lineTo(x + s * 0.8, y + s * 0.66);
  g.closePath(); g.stroke(); g.fill();
}

/* mặt đồng hồ kim */
export function clock(g, W, H) {
  back(g, W, H, "#27314f");
  const s = Math.min(W, H), x = W / 2, y = H / 2;
  oval(g, x, y, s * 0.42, s * 0.42, "#eef3ff");
  for (let i = 0; i < 12; i++) oval(g, x + Math.cos((i * Math.PI) / 6) * s * 0.34, y + Math.sin((i * Math.PI) / 6) * s * 0.34, s * 0.022, s * 0.022, "#44507e");
  stroke(g, "#17305c", s * 0.055);
  g.beginPath(); g.moveTo(x, y - s * 0.26); g.lineTo(x, y); g.lineTo(x + s * 0.18, y + s * 0.06); g.stroke();
}

/* nút nguồn: vòng tròn hở và vạch đứng */
export function powerIcon(g, W, H, color = "#12a84e", bg) {
  if (bg) back(g, W, H, bg);
  const s = Math.min(W, H);
  stroke(g, color, s * 0.11);
  g.beginPath(); g.arc(W / 2, H / 2 + s * 0.03, s * 0.3, -Math.PI * 0.32, Math.PI * 1.32); g.stroke();
  g.beginPath(); g.moveTo(W / 2, H / 2 - s * 0.36); g.lineTo(W / 2, H / 2 - s * 0.02); g.stroke();
}
export function battery(g, W, H, level = 0.1) {
  back(g, W, H, level > 0.5 ? "#c9f5d4" : "#3a3f66");
  const s = Math.min(W, H), x = W / 2 - s * 0.32, y = H / 2 - s * 0.17;
  stroke(g, level > 0.5 ? "#17305c" : "#fff", s * 0.05);
  g.strokeRect(x, y, s * 0.6, s * 0.34);
  g.strokeRect(x + s * 0.6, y + s * 0.11, s * 0.05, s * 0.12);
  g.fillStyle = level > 0.5 ? "#2fbf5b" : "#ff9f2e";
  g.fillRect(x + s * 0.04, y + s * 0.04, s * 0.52 * level, s * 0.26);
}
export function speakerIcon(g, W, H) {
  const s = Math.min(W, H);
  g.fillStyle = "#17305c";
  g.beginPath(); g.moveTo(W * 0.2, H * 0.4); g.lineTo(W * 0.35, H * 0.4); g.lineTo(W * 0.53, H * 0.23); g.lineTo(W * 0.53, H * 0.77); g.lineTo(W * 0.35, H * 0.6);
  g.lineTo(W * 0.2, H * 0.6); g.fill();
  stroke(g, "#17305c", s * 0.07);
  for (const r of [0.14, 0.27]) { g.beginPath(); g.arc(W * 0.56, H / 2, s * r, -0.8, 0.8); g.stroke(); }
}
export const starIcon = (g, W, H) => star(g, W / 2, H / 2, Math.min(W, H) * 0.42, "#ffb300");
/* màn đang khởi động: mặt trời mọc dần, k = 0..1 */
export function boot(g, W, H, k) {
  back(g, W, H, `rgb(${Math.round(40 + 90 * k)},${Math.round(50 + 170 * k)},${Math.round(100 + 155 * k)})`);
  const s = Math.min(W, H);
  oval(g, W / 2, H * (1.1 - 0.62 * k), s * 0.2, s * 0.2, "#ffd23f");
  g.fillStyle = "#3ec46d"; g.fillRect(0, H * 0.8, W, H * 0.2);
  for (let i = 0; i < 3; i++) star(g, W * (0.22 + i * 0.28), H * 0.17, s * 0.09, k > (i + 1) * 0.27 ? "#fff6a8" : "rgba(255,255,255,.22)");
}
