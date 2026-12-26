/* Đường và xe tin của bản đồ mạng. Đường nằm trên mặt phẳng XY; xe nhìn từ trên xuống nên quay hướng nào cũng đọc được. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, panel, fit, round, blob } from "./kit-nha-may.js";

const flat = (color, o = 1) => new THREE.MeshBasicMaterial({ color, transparent: o < 1, opacity: o });
const UNIT = new THREE.PlaneGeometry(1, 1);

/* một con đường: set(a, b) đặt hai đầu; look("on"|"plan"|"cut"|"dead") — plan = chưa nối (nét đứt), cut = đứt (hở giữa + biển ✕), dead = đứt, không lặp biển */
export function road(parent) {
  const g = new THREE.Group(), body = new THREE.Group(), dashes = new THREE.Group();
  const base = new THREE.Mesh(UNIT, flat(0x4b5a86)), edge = new THREE.Mesh(UNIT, flat(0xffffff));
  edge.position.z = -0.01;
  body.add(edge, base);
  const dash = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(UNIT, flat(0xffe27a)); dashes.add(m); return m; });
  const sign = panel(0.62, 0.62, (c, W, H) => {
    round(c, 4, 4, W - 8, H - 8, W * 0.2, "#ffffff");
    c.lineWidth = W * 0.08; c.strokeStyle = "#b3261e"; c.stroke();
    fit(c, "✕", W / 2, H * 0.4, W * 0.7, H * 0.52, "#b3261e");
    fit(c, "ĐỨT", W / 2, H * 0.77, W * 0.76, H * 0.25, "#8a1c10");
  });
  sign.visible = false;
  g.add(body, dashes, sign);
  parent.add(g);
  const a = new THREE.Vector2(), b = new THREE.Vector2();
  let state = "on";
  function draw() {
    const d = b.clone().sub(a), L = d.length(), ang = Math.atan2(d.y, d.x), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const dead = state === "dead", cut = state === "cut" || dead, plan = state === "plan";
    body.visible = !plan;
    body.position.set(mx, my, 0.02);
    body.rotation.z = ang;
    base.scale.set(L, 0.26, 1); edge.scale.set(L, 0.34, 1);
    base.material.color.setHex(cut ? 0x9aa3bd : 0x4b5a86);
    const n = Math.min(dash.length, Math.max(2, Math.round(L / 0.3)));
    dash.forEach((m, i) => {
      const k = (i + 0.5) / n;
      m.visible = i < n && !(cut && Math.abs(k - 0.5) < 0.22);
      m.position.set(a.x + d.x * k, a.y + d.y * k, 0.035);
      m.rotation.z = ang;
      m.scale.set(plan ? 0.16 : 0.12, plan ? 0.1 : 0.05, 1);
      m.material.color.setHex(plan ? 0x2f3d68 : cut ? 0xffffff : 0xffe27a);
    });
    sign.visible = cut && !dead;
    sign.position.set(mx, my, 0.45);
  }
  return {
    set(p, q) { a.set(p[0], p[1]); b.set(q[0], q[1]); draw(); },
    look(s) { if (s !== state) { state = s; draw(); } },
    get state() { return state; },
    show(on) { g.visible = on; },
  };
}

function letter(c, W, H) {
  round(c, 2, H * 0.12, W - 4, H * 0.76, H * 0.12, "#ffffff");
  c.strokeStyle = "#1d2a55"; c.lineWidth = W * 0.06; c.lineJoin = "round";
  c.strokeRect(W * 0.08, H * 0.2, W * 0.84, H * 0.6);
  c.beginPath(); c.moveTo(W * 0.1, H * 0.23); c.lineTo(W / 2, H * 0.56); c.lineTo(W * 0.9, H * 0.23); c.stroke();
}

/* xe tin: thân quay theo đường, lá thư luôn thẳng. look(chữ) đổi lá thư thành thẻ chữ ngắn */
export function car(mat, color = "#ffb238") {
  const g = new THREE.Group(), body = new THREE.Group();
  body.add(built(mat, (b) => {
    b.box(0, 0, 0, 0.56, 0.32, 0.2, color, { r: 0.1 });
    b.box(0.19, 0, 0.09, 0.14, 0.26, 0.1, "#dff4ff", { glow: 0.5, r: 0.03 });
    for (const x of [-0.17, 0.17]) for (const y of [-0.18, 0.18]) b.box(x, y, -0.04, 0.15, 0.08, 0.14, "#1d2340", { r: 0.03 });
  }));
  const tag = panel(0.42, 0.32, letter);
  tag.position.set(0, 0, 0.3);
  const shade = blob(0.6, 0.4, 0.3);
  shade.rotation.x = 0;
  shade.position.set(0.04, -0.08, -0.08);
  g.add(shade, body, tag);
  return {
    group: g, body,
    head(ang) { body.rotation.z = ang; },
    look(text) {
      tag.redraw(text ? (c, W, H) => { round(c, 2, H * 0.14, W - 4, H * 0.72, H * 0.14, "#fff7c2"); fit(c, text, W / 2, H / 2, W * 0.86, H * 0.5, "#1d2a55"); } : letter);
    },
  };
}
