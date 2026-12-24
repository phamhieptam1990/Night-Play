/* Khu vườn nổi 4×3 ô: đất, ao, cây (lưới instanced), quả, nước, robot Bíp. Ô đánh số 0..11 như đọc chữ.
   makeGarden(stage.scene, nightMaterial(), stage.reduce, cột cố định?) -> set(12 loại ô "bud|soil|grass|pond|cactus|tree"), water, plant, pick,
   color, reset, tick(dt, t), robot.go(...at(i)). Máy quay ôm BOX (đổi theo layout(3|4)). */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "./geo.js";
import { dotTexture } from "./fx.js";
import { makeRobot } from "./garden-robot.js";
import { CELLS } from "./garden-cells.js";

export const CW = 1.36, CD = 1.3;
/* 4×3 ô; máy cao dựng lại thành 3×4 để vườn to và lấp đầy trời (số ô vẫn đọc như đọc chữ) */
let cols = 4, rows = 3;
export const cellAt = (i) => [((i % cols) - (cols - 1) / 2) * CW, (Math.floor(i / cols) - (rows - 1) / 2) * CD];
export const BOX = [-2.85, -0.25, -2.0, 2.85, 1.15, 2.0];
export const sideX = () => (cols * CW) / 2 + 0.9;
export const FLOWER = ["#ff5d8f", "#ffb627", "#8a5cf6", "#ff6b4a"];
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();

function inst(group, geo, count, material) {
  const m = new THREE.InstancedMesh(geo, material, count);
  m.frustumCulled = false;
  for (let i = 0; i < count; i++) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); m.setColorAt(i, C.set("#fff")); }
  group.add(m);
  return m;
}
const part = (build) => { const b = new Builder(); build(b); return b.mesh(null).geometry; };
function put(mesh, i, x, y, z, sx, sy = sx, sz = sx, color) {
  mesh.setMatrixAt(i, M.compose(P.set(x, y, z), Q, S.set(sx, sy, sz)));
  if (color) mesh.setColorAt(i, C.set(color));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.instanceColor.needsUpdate = true;
}

/* đảo đất, cỏ, hàng rào, bụi cây */
function makeIsland(c, r) {
  const b = new Builder(), w = c * CW + 0.46, d = r * CD + 0.4, k = w / 5.9, hx = w / 2, hz = d / 2;
  b.box(0, -0.45, 0, w, 0.6, d, "#a86a45", { r: 0.24 });
  b.box(0, -0.13, 0, w + 0.05, 0.14, d + 0.05, "#6cc45a", { r: 0.06 });
  for (const [x, y, z, s] of [[-1.6, -1.0, 0.2, 0.8], [1.2, -1.2, -0.3, 0.9], [0, -1.6, 0.1, 0.7]]) {
    b.cone(x * k, y, z, s * k, 1.0, "#8a5238", { rx: Math.PI });
  }
  const n = Math.floor((w - 0.3) / 0.56);
  for (let i = 0; i <= n; i++) b.box(-hx + 0.15 + (i * (w - 0.3)) / n, 0.16, -hz + 0.11, 0.1, 0.44, 0.1, "#fff3dc", { r: 0.03 });
  b.box(0, 0.24, -hz + 0.11, w - 0.2, 0.07, 0.06, "#fff3dc", { r: 0 });
  for (const [x, z, s] of [[-hx + 0.2, hz - 0.2, 0.16], [hx - 0.2, hz - 0.25, 0.13], [hx - 0.15, -hz * 0.65, 0.18], [-hx + 0.15, -0.4, 0.14]]) {
    b.ball(x, 0, z, s, "#4fae57", { seg: 8, seg2: 6 });
  }
  return b;
}

/* fixed = số cột riêng cho vườn trong sổ tay: không theo (và không đổi) bố cục của vườn đang chơi */
export function makeGarden(scene, mat, reduce, fixed = 0) {
  let { cols: c0, rows: r0 } = fixed ? { cols: fixed, rows: CELLS / fixed } : { cols, rows };
  const spot = (i) => [((i % c0) - (c0 - 1) / 2) * CW, (Math.floor(i / c0) - (r0 - 1) / 2) * CD];
  const group = new THREE.Group();
  scene.add(group);
  let island = null;
  function buildIsland() {
    if (island) { group.remove(island); island.geometry.dispose(); }
    island = makeIsland(c0, r0).mesh(mat);
    group.add(island);
  }
  buildIsland();
  /* mây trôi sau vườn: chỉ dùng cho dáng cao, để trời khỏi trống (cả trong ảnh 9:16) */
  const sky = new THREE.Group();
  [[-1.5, 2.1, -5.2, 1], [1.7, 1.3, -4.4, 0.75], [0.5, 3.0, -7.4, 0.9]].forEach(([x, y, z, s]) => {
    const c = new Builder();
    for (const [dx, dy, r] of [[0, 0.05, 0.55], [-0.55, -0.08, 0.4], [0.58, -0.1, 0.38], [0.2, 0.28, 0.4]]) {
      c.ball(dx, dy, 0, r, "#ffffff", { ky: 0.72, glow: 0.85, seg: 12, seg2: 8 });
    }
    const m = c.mesh(mat);
    m.position.set(x, y, z);
    m.scale.setScalar(s * 0.8);
    sky.add(m);
  });
  sky.visible = false;
  group.add(sky);
  const flat = () => mat;
  const beds = inst(group, part((q) => q.box(0, 0, 0, CW - 0.16, 0.12, CD - 0.16, "#ffffff", { r: 0.05 })), CELLS, flat());
  const stems = inst(group, part((q) => {
    q.cyl(0, 0.5, 0, 0.04, 0.055, 1, "#2f8f4e", { seg: 6 });
    q.ball(0.15, 0.3, 0, 0.14, "#49b262", { ky: 0.3, rz: 0.4, seg: 8, seg2: 6 });
    q.ball(-0.15, 0.5, 0, 0.14, "#49b262", { ky: 0.3, rz: -0.4, seg: 8, seg2: 6 });
  }), CELLS, flat());
  const heads = inst(group, part((q) => {
    for (let k = 0; k < 6; k++) q.ball(Math.cos(k * 1.047) * 0.19, 0, Math.sin(k * 1.047) * 0.19, 0.14, "#ffffff", { ky: 0.5, seg: 8, seg2: 6, glow: 0.35 });
  }), CELLS, flat());
  const eyes = inst(group, part((q) => q.ball(0, 0.03, 0, 0.12, "#ffe27a", { ky: 0.6, seg: 8, seg2: 6, glow: 0.6 })), CELLS, flat());
  const cacti = inst(group, part((q) => {
    q.cyl(0, 0.28, 0, 0.14, 0.15, 0.55, "#2f9d68", { seg: 10 });
    q.ball(0, 0.55, 0, 0.14, "#2f9d68", { seg: 10, seg2: 6 });
    q.ball(0.2, 0.36, 0, 0.08, "#2f9d68", { ky: 1.6, seg: 8, seg2: 6 });
    q.ball(-0.2, 0.26, 0, 0.08, "#2f9d68", { ky: 1.6, seg: 8, seg2: 6 });
    q.ball(0, 0.69, 0, 0.055, "#ff7aa2", { glow: 0.5, seg: 8, seg2: 6 });
  }), CELLS, flat());
  const crowns = inst(group, part((q) => {
    q.cyl(0, 0.2, 0, 0.07, 0.09, 0.4, "#8a5a3c", { seg: 7 });
    q.ball(0, 0.6, 0, 0.34, "#3f9e55", { seg: 10, seg2: 8 });
  }), CELLS, flat());
  const fruits = inst(group, new THREE.SphereGeometry(0.085, 8, 6), CELLS * 6, new THREE.MeshBasicMaterial({ color: 0xffffff }));

  /* số ô: một canvas, một tấm phẳng nằm trên đất */
  const cv = document.createElement("canvas");
  const g = cv.getContext("2d");
  const newTex = () => {
    cv.width = c0 * 256; cv.height = Math.round((c0 * 256 * r0 * CD) / (c0 * CW));
    const t = new THREE.CanvasTexture(cv);
    t.anisotropy = 4;
    return t;
  };
  let tex = newTex();
  const nums = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  nums.scale.set(c0 * CW, r0 * CD, 1);
  nums.rotation.x = -Math.PI / 2;
  nums.position.y = 0.075;
  group.add(nums);
  function paintNumbers(kinds) {
    g.clearRect(0, 0, cv.width, cv.height);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "900 62px ui-rounded, system-ui, sans-serif";
    const w = cv.width / c0, h = cv.height / r0;
    kinds.forEach((k, i) => {
      const x = (i % c0) * w + 46, y = Math.floor(i / c0) * h + h - 46;
      g.fillStyle = k === "pond" ? "#0d3f66" : "#fff";
      g.beginPath(); g.arc(x, y, 40, 0, 7); g.fill();
      g.fillStyle = k === "pond" ? "#fff" : "#1c3b26";
      g.fillText(i, x, y + 4);
    });
    tex.needsUpdate = true;
  }

  /* giọt nước */
  const N = 60, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), life = new Float32Array(N);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const drops = new THREE.Points(geo, new THREE.PointsMaterial({ map: dotTexture(), color: 0x35a8ff, size: 0.2, transparent: true, depthWrite: false }));
  drops.frustumCulled = false;
  group.add(drops);
  let next = 0;
  function spray(x, z, n, up = 1.6, spread = 0.9) {
    for (let k = 0; k < n; k++) {
      const i = next++ % N;
      pos.set([x, 0.85, z], i * 3);
      vel.set([(Math.random() - 0.5) * spread, up * Math.random() + 0.2, (Math.random() - 0.5) * spread], i * 3);
      life[i] = 0.55 + Math.random() * 0.2;
    }
  }

  let kinds = [], cells = [], color = 0;
  const robot = makeRobot(group, mat, reduce);
  if (fixed) { robot.setHome(-(c0 * CW) / 2, spot(0)[1]); robot.home(); }
  function draw(i) {
    const c = cells[i], [x, z] = spot(i), k = kinds[i], s = c.shown;
    put(beds, i, x, k === "pond" ? -0.035 : 0, z, 1, k === "pond" ? 0.6 : 1, 1,
      k === "pond" ? "#38b6ea" : k === "grass" || k === "tree" ? "#86d16a" : c.water > 0 ? "#6b4630" : "#b98256");
    const flower = k === "bud" || (k === "soil" && c.planted);
    const h = flower ? 0.16 + Math.min(6, k === "soil" ? 2 : s) * 0.13 : 0;
    put(stems, i, x, 0.06, z, flower ? 0.9 : 0, h, flower ? 0.9 : 0);
    const open = flower && s > 0.05 ? 0.75 + Math.min(1, s) * 0.45 : flower ? 0.38 : 0;
    put(heads, i, x, 0.06 + h, z, open, open, open, s > 0.05 || k === "soil" ? FLOWER[color % 4] : "#c9a27a");
    put(eyes, i, x, 0.06 + h, z, open);
    const drown = k === "cactus" && c.water > 0;
    put(cacti, i, x, 0.06, z, k === "cactus" ? (drown ? 1.3 : 0.9) : 0, k === "cactus" ? (drown ? 0.45 : 0.9) : 0, k === "cactus" ? (drown ? 1.3 : 0.9) : 0,
      drown ? "#9a8fb0" : "#ffffff");
    put(crowns, i, x, 0.06, z, k === "tree" ? 0.95 : 0);
    for (let f = 0; f < 6; f++) {
      const a = f * 2.4 + 0.5, on = k === "tree" && f < i - c.picked ? 1 : 0;
      put(fruits, i * 6 + f, x + Math.cos(a) * 0.29, 0.6 + ((f * 7) % 5) * 0.07, z + 0.18 + Math.sin(a) * 0.16, on, on, on, "#ff9d1c");
    }
  }
  const api = {
    group, robot, spray, fruits,
    /* đổi số cột; trả true nếu có đổi */
    at: spot,
    layout(c) {
      if (fixed || c === cols) return false;
      const p = robot.group.position;
      let at = -1, best = 0.8;
      for (let i = 0; i < CELLS; i++) {
        const [x, z] = cellAt(i), d = Math.hypot(p.x + 0.34 - x, p.z - 0.26 - z);
        if (d < best) { best = d; at = i; }
      }
      cols = c0 = c; rows = r0 = CELLS / c;
      const hx = (cols * CW) / 2 + 0.13, hz = (rows * CD) / 2 + 0.05;
      BOX.splice(0, 6, -hx, -0.25, -hz, hx, 1.15, hz);
      buildIsland();
      sky.visible = cols === 3;
      nums.scale.set(cols * CW, rows * CD, 1);
      tex.dispose();
      nums.material.map = tex = newTex();
      paintNumbers(kinds);
      kinds.forEach((_, i) => draw(i));
      robot.setHome(-(cols * CW) / 2, cellAt(0)[1]);
      if (at < 0) robot.home();
      else robot.put(...cellAt(at));
      return true;
    },
    set(list) {
      kinds = list;
      cells = list.map(() => ({ water: 0, shown: 0, planted: 0, picked: 0 }));
      paintNumbers(list);
      list.forEach((_, i) => draw(i));
    },
    kind: (i) => kinds[i],
    state: (i) => cells[i],
    water(i, liters) {
      const [x, z] = spot(i);
      if (!cells[i]) return;
      spray(x, z, Math.min(18, liters * 5));
      cells[i].water += liters;
      draw(i);
    },
    plant(i) { if (cells[i]) { cells[i].planted++; if (reduce) cells[i].shown = 2; draw(i); spray(...spot(i), 8, 1.2); } },
    pick(i, n) { if (cells[i] && kinds[i] === "tree") { cells[i].picked = n; draw(i); spray(...spot(i), 4, 1.4); } },
    color(c) { color = c; cells.forEach((_, i) => draw(i)); },
    reset() { this.set(kinds); robot.home(); },
    tick(dt, t) {
      cells.forEach((c, i) => {
        const want = kinds[i] === "soil" ? c.planted * 2 : c.water;
        if (Math.abs(c.shown - want) < 0.01) return;
        c.shown = reduce ? want : c.shown + (want - c.shown) * Math.min(1, dt * 7);
        draw(i);
      });
      let live = false;
      for (let i = 0; i < N; i++) {
        if (life[i] <= 0) { pos[i * 3 + 1] = -20; continue; }
        live = true;
        life[i] -= dt;
        vel[i * 3 + 1] -= dt * 6;
        for (let a = 0; a < 3; a++) pos[i * 3 + a] += vel[i * 3 + a] * dt;
      }
      drops.visible = live;
      if (sky.visible && !reduce) sky.children.forEach((m, i) => (m.position.x += Math.cos(t * 0.3 + i * 2) * dt * 0.08));
      geo.attributes.position.needsUpdate = true;
      robot.tick(dt, t);
    },
  };
  return api;
}
