/* Đồ dùng chung bài "đơn đặt hàng" / "ca trực" (b31, b32): bảng chữ trong cảnh và người khách có mặt vui/buồn. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { panel, round, fit, built, blob, tween } from "./kit-nha-may.js";

/* bảng chữ: lines = [[chữ, màu?, cỡ tương đối?]]; trả { group, set(lines, bg) } */
export function board(mat, w, h, { bg = "#ffffff", ink = "#123c34", frame = "#2f8f86", mono = false } = {}) {
  const group = new THREE.Group();
  group.add(built(mat, (b) => b.box(0, 0, -0.12, w + 0.16, h + 0.16, 0.08, frame, { r: 0.04 })));
  const face = panel(w, h, null, { px: 190 });
  group.add(face);
  let last = "";
  const api = {
    group,
    set(lines, fill = bg) {
      const key = JSON.stringify([lines, fill]);
      if (key === last) return api;
      last = key;
      face.redraw((g, W, H) => {
        round(g, 0, 0, W, H, Math.min(W, H) * 0.1, fill);
        const total = lines.reduce((a, l) => a + (l[2] || 1), 0);
        let y = H * 0.04;
        for (const [text, color = ink, k = 1] of lines) {
          const rowH = (H * 0.92 * k) / total;
          fit(g, String(text), W / 2, y + rowH / 2, W * 0.93, rowH * 0.74, color, 900, mono);
          y += rowH;
        }
      });
      return api;
    },
  };
  return api;
}

/* người khách: mood "" (chờ) | "ok" (cười, dấu ✓) | "bad" (mếu, dấu ✗) */
export function buddy(mat, { body = "#ff8a5c", skin = "#ffd9b0", hat = "#2f6fd6" } = {}) {
  const group = new THREE.Group(), fig = new THREE.Group();
  fig.add(built(mat, (b) => {
    for (const x of [-0.11, 0.11]) b.cyl(x, 0.12, 0, 0.07, 0.07, 0.24, "#34495e");
    b.cyl(0, 0.46, 0, 0.19, 0.27, 0.5, body);
    b.ball(0, 0.92, 0, 0.25, skin);
    b.cyl(0, 1.13, 0, 0.19, 0.23, 0.13, hat);
    b.box(0, 1.08, 0.2, 0.34, 0.05, 0.16, hat, { r: 0.02 });
  }));
  const face = panel(0.4, 0.3, null, { px: 260 });
  face.position.set(0, 0.89, 0.262);
  const badge = panel(0.42, 0.42, null, { px: 200 });
  badge.position.set(0.36, 1.32, 0.2);
  const shade = blob(0.6, 0.5);
  shade.position.y = 0.012;
  fig.add(face, badge);
  group.add(shade, fig);
  let cur = null;
  const api = {
    group,
    mood(m = "") {
      if (m === cur) return;
      cur = m;
      face.redraw((g, W, H) => {
        g.fillStyle = g.strokeStyle = "#3a2414";
        g.lineWidth = H * 0.08;
        g.lineCap = "round";
        for (const x of [W * 0.3, W * 0.7]) { g.beginPath(); g.arc(x, H * 0.3, H * 0.08, 0, 7); g.fill(); }
        g.beginPath();
        if (m === "ok") g.arc(W / 2, H * 0.55, H * 0.24, 0.15 * Math.PI, 0.85 * Math.PI);
        else if (m === "bad") g.arc(W / 2, H * 0.96, H * 0.24, 1.2 * Math.PI, 1.8 * Math.PI);
        else { g.moveTo(W * 0.38, H * 0.72); g.lineTo(W * 0.62, H * 0.72); }
        g.stroke();
      });
      badge.visible = m !== "";
      if (m) badge.redraw((g, W, H) => {
        round(g, 0, 0, W, H, W / 2, m === "ok" ? "#0c7a3d" : "#b31238");
        fit(g, m === "ok" ? "✓" : "✗", W / 2, H / 2 + H * 0.03, W * 0.8, H * 0.7, "#fff");
      });
      if (m) tween(420, (k, raw) => {
        fig.position.y = m === "ok" ? Math.abs(Math.sin(raw * Math.PI * 2)) * 0.18 : 0;
        fig.position.x = m === "bad" ? Math.sin(raw * Math.PI * 6) * 0.07 * (1 - raw) : 0;
      }, (k) => k);
    },
  };
  api.mood("");
  return api;
}

/* máy dọc thấp: nút chạy treo dưới khối mã, chừa thêm khoảng trời trên cảnh để khỏi đè biển chữ */
export const roomy = (make, more = 0.6) => (env) => {
  const s = make(env), box = s.box;
  Object.defineProperty(s, "box", { get: () => (innerHeight < 620 && innerHeight > innerWidth ? box.map((v, i) => (i === 4 ? v + more : v)) : box) });
  return s;
};
