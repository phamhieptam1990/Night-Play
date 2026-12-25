/* Người hoạt hoạ đầu to (đồ chơi), không giống ai thật. person(mat, {...}) -> { group, mood(m), tick(t) }.
   m: "happy" | "sad" | "wow" | "think". Cao khoảng 2.1 đơn vị, chân ở y = 0, nhìn về +z. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "./geo.js";
import { panel, blob } from "./kit-nha-may.js";

function face(g, W, H, m) {
  const ink = "#26304f";
  g.fillStyle = g.strokeStyle = ink;
  g.lineWidth = W * 0.045;
  g.lineCap = "round";
  for (const x of [0.3, 0.7]) {
    g.beginPath();
    g.ellipse(W * x, H * 0.4, W * 0.062, m === "wow" ? W * 0.09 : W * 0.075, 0, 0, 7);
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath(); g.arc(W * x + W * 0.02, H * 0.37, W * 0.022, 0, 7); g.fill();
    g.fillStyle = ink;
  }
  g.fillStyle = "rgba(255,110,130,.5)";
  for (const x of [0.15, 0.85]) { g.beginPath(); g.ellipse(W * x, H * 0.57, W * 0.085, W * 0.05, 0, 0, 7); g.fill(); }
  g.fillStyle = ink;
  g.beginPath();
  if (m === "sad") { g.arc(W / 2, H * 0.84, W * 0.14, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
  else if (m === "wow") { g.ellipse(W / 2, H * 0.69, W * 0.075, W * 0.095, 0, 0, 7); g.fill(); }
  else if (m === "think") { g.moveTo(W * 0.4, H * 0.71); g.lineTo(W * 0.6, H * 0.68); g.stroke(); }
  else { g.arc(W / 2, H * 0.6, W * 0.16, 0.14 * Math.PI, 0.86 * Math.PI); g.stroke(); }
}

/* hair: "bun" | "short" | "tail" | "spike"; extra: "cap" (mũ bếp) | "apron" | "glasses" | "tie" | "phones" */
export function person(mat, { shirt = "#2e9bd6", pants = "#33477a", hair = "#3a2a55", style = "short", skin = "#ffd2a8", extra = [], scale = 1 } = {}) {
  const group = new THREE.Group(), body = new THREE.Group(), b = new Builder(), has = (x) => extra.includes(x);
  for (const x of [-0.17, 0.17]) {
    b.cyl(x, 0.28, 0, 0.12, 0.12, 0.5, pants, { seg: 10 });
    b.ball(x, 0.07, 0.07, 0.14, "#232b52", { ky: 0.55, kz: 1.35 });
  }
  b.box(0, 0.82, 0, 0.7, 0.66, 0.46, shirt, { r: 0.22, glow: 0.12 });
  for (const s of [-1, 1]) {
    b.cyl(s * 0.42, 0.83, 0, 0.09, 0.11, 0.5, shirt, { rz: s * 0.35, seg: 10, glow: 0.12 });
    b.ball(s * 0.52, 0.57, 0, 0.11, skin, { glow: 0.2 });
  }
  b.ball(0, 1.6, 0, 0.5, skin, { seg: 22, seg2: 16, glow: 0.22 });
  b.ball(0, 1.76, -0.09, 0.53, hair, { seg: 22, seg2: 14, ky: 0.86 });
  if (style === "bun") b.ball(0, 2.28, -0.14, 0.2, hair);
  if (style === "tail") { b.ball(-0.5, 1.6, -0.2, 0.19, hair, { ky: 1.6 }); b.ball(0.5, 1.6, -0.2, 0.19, hair, { ky: 1.6 }); }
  if (style === "spike") for (const [x, r] of [[-0.24, 0.3], [0, 0], [0.24, -0.3]]) b.cone(x, 2.2, -0.04, 0.16, 0.34, hair, { rz: r });
  if (has("cap")) { b.cyl(0, 2.2, -0.05, 0.34, 0.36, 0.2, "#ffffff", { glow: 0.4 }); b.ball(0, 2.34, -0.05, 0.36, "#ffffff", { ky: 0.55, glow: 0.4 }); }
  if (has("apron")) { b.box(0, 0.72, 0.245, 0.5, 0.5, 0.04, "#fff4d6", { r: 0.02, glow: 0.25 }); b.box(0, 0.64, 0.275, 0.24, 0.14, 0.02, "#ff7a9c", { r: 0.02 }); }
  if (has("tie")) b.box(0, 0.86, 0.245, 0.11, 0.42, 0.03, "#ffcf3d", { r: 0.02, glow: 0.3 });
  if (has("glasses")) for (const x of [-0.19, 0.19]) b.torus(x, 1.66, 0.52, 0.13, 0.022, "#1d2a55");
  if (has("phones")) {
    b.torus(0, 1.75, -0.02, 0.55, 0.045, "#ff6f61", { arc: Math.PI });
    for (const x of [-0.54, 0.54]) b.ball(x, 1.64, 0, 0.15, "#ff6f61", { kx: 0.7 });
  }
  body.add(b.mesh(mat));
  const f = panel(0.72, 0.6, null, { px: 190 });
  f.position.set(0, 1.56, 0.505);
  body.add(f);
  const shade = blob(1.0, 0.7, 0.28);
  shade.position.y = 0.012;
  group.add(shade, body);
  group.scale.setScalar(scale);
  let cur = "", jump = 0, seed = Math.random() * 6;
  const api = {
    group,
    mood(m) {
      if (m === cur) return api;
      cur = m;
      f.redraw((g, W, H) => face(g, W, H, m));
      jump = m === "happy" ? 1 : 0;
      return api;
    },
    tick(t, dt, still) {
      jump = Math.max(0, jump - dt * 1.3);
      body.position.y = still ? 0 : Math.abs(Math.sin(jump * 9)) * 0.22 * jump + Math.sin(t * 2 + seed) * 0.014;
      body.rotation.z = still ? 0 : cur === "sad" ? 0.05 : Math.sin(t * 1.3 + seed) * 0.018;
    },
  };
  return api.mood("happy");
}
