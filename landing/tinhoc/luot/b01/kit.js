/* Đồ của trạm tin (trạm chơi và sổ dùng chung): thẻ dữ liệu, băng chuyền, phông nền, điểm số. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, crate, panel, fit, round, icon } from "../core/kit-nha-may.js";

export const SCORES = [7, 9, 6, 8];
export const avg = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
export const num = (v, d = 1) => v.toFixed(d).replace(".", ",");
export const bits = (ch) => ch.charCodeAt(0).toString(2).padStart(8, "0");

/* bốn kiểu dữ liệu: số, chữ, âm thanh, hình ảnh */
export const DATA = [
  { id: "so", show: "39", say: "Con số 39: một dữ liệu.", color: "#ffd65a" },
  { id: "chu", show: "h", say: "Chữ cái cũng là dữ liệu.", color: "#7fe0c4" },
  { id: "am", show: "♪", say: "Một tiếng nhạc cũng là dữ liệu.", color: "#ff9fb8" },
  { id: "hinh", show: "photo", say: "Một tấm hình cũng là dữ liệu.", color: "#9fc4ff" },
];
export function chip(mat, d, size = 0.95) {
  return crate(mat, { w: size, h: size, d: 0.5, color: d.color, draw: (g, W, H) => {
    if (d.show === "photo") icon(g, "photo", W / 2, H / 2, H * 0.78, "#2a1a14");
    else fit(g, d.show, W / 2, H / 2 + H * 0.04, W * 0.86, H * 0.72, "#2a1a14");
  } });
}

export function belt(mat, w = 4.6) {
  return built(mat, (b) => {
    b.box(0, 0, 0, w, 0.22, 1.1, "#3a2b2b", { r: 0.1 });
    for (let k = 0; k <= 8; k++) b.cyl(-w / 2 + 0.2 + (k * (w - 0.4)) / 8, 0.1, 0, 0.05, 0.05, 1.04, "#c99a4e", { rx: Math.PI / 2, seg: 10 });
    for (const x of [-w / 2 + 0.5, w / 2 - 0.5]) b.box(x, -0.55, 0, 0.18, 0.9, 0.7, "#8a5a3c", { r: 0.06 });
  });
}

/* phông sân khấu: null = chưa có bối cảnh, "troi" = dự báo thời tiết, "kham" = phòng khám */
export const SCENE_SAY = { troi: ["39°C ngoài trời", "Trời nắng gắt"], kham: ["39°C đo ở người", "Bạn đang sốt"], trong: ["39 …", "39 cái gì cơ?"] };
export function drawBackdrop(g, W, H, kind) {
  if (kind === "troi") {
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#ffb347"); sky.addColorStop(1, "#ffe6a8");
    round(g, 0, 0, W, H, 40, sky);
    g.strokeStyle = g.fillStyle = "#e8482c"; g.lineWidth = W * 0.014; g.lineCap = "round";
    const x = W * 0.76, y = H * 0.33, r = H * 0.13;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      g.beginPath(); g.moveTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35); g.lineTo(x + Math.cos(a) * r * 1.8, y + Math.sin(a) * r * 1.8); g.stroke();
    }
    g.fillStyle = "#c9793f"; g.fillRect(0, H * 0.82, W, H * 0.18);
    fit(g, "DỰ BÁO THỜI TIẾT", W * 0.36, H * 0.14, W * 0.62, H * 0.11, "#5a1f10");
  } else if (kind === "kham") {
    round(g, 0, 0, W, H, 40, "#cfeee6");
    g.fillStyle = "#ffffff"; g.fillRect(0, H * 0.82, W, H * 0.18);
    g.fillStyle = "#d9433a"; g.fillRect(W * 0.72, H * 0.24, W * 0.14, H * 0.08); g.fillRect(W * 0.76, H * 0.18, W * 0.06, H * 0.2);
    round(g, W * 0.12, H * 0.28, W * 0.07, H * 0.45, W * 0.035, "#ffffff");
    round(g, W * 0.138, H * 0.34, W * 0.033, H * 0.38, W * 0.016, "#d9433a");
    g.beginPath(); g.arc(W * 0.155, H * 0.74, W * 0.055, 0, 7); g.fill();
    fit(g, "PHÒNG KHÁM", W * 0.45, H * 0.12, W * 0.5, H * 0.11, "#0f4a40");
  } else {
    round(g, 0, 0, W, H, 40, "#6b4a44");
    fit(g, "?", W * 0.5, H * 0.2, W * 0.3, H * 0.24, "#ffe6c8");
  }
}
export function backdrop(w = 4.4, h = 3) {
  const p = panel(w, h, null, { px: 160 });
  p.show = (kind) => p.redraw((g, W, H) => drawBackdrop(g, W, H, kind));
  p.show("trong");
  return p;
}

/* hàng đèn ba bước: tiếp nhận -> xử lí -> đưa ra */
export function stepsLamp(w = 4.4) {
  const p = panel(w, 0.5, null, { px: 150 });
  p.show = (at) => p.redraw((g, W, H) => ["1 · Tiếp nhận", "2 · Xử lí", "3 · Đưa ra"].forEach((t, i) => {
    round(g, (i * W) / 3 + 5, 4, W / 3 - 10, H - 8, H / 2, i < at ? "#ffd65a" : "#2b1613");
    fit(g, t, (i + 0.5) * (W / 3), H / 2 + 2, W / 3 - 30, H * 0.52, i < at ? "#2a1a14" : "#ffe6c8");
  }));
  p.show(0);
  return p;
}
export const group = () => new THREE.Group();
