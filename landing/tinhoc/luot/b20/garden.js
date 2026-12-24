/* Khu vườn nổi 4×3 ô: đất, ao, cây (lưới instanced), quả, nước, robot Bíp. Ô đánh số 0..11 như đọc chữ. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "../core/geo.js";
import { dotTexture } from "../core/fx.js";
import { makeRobot } from "./robot.js";
import { CELLS } from "./levels.js";

export const CW = 1.36, CD = 1.3;
export const cellAt = (i) => [((i % 4) - 1.5) * CW, (Math.floor(i / 4) - 1) * CD];
export const BOX = [-2.85, -0.25, -2.0, 2.85, 1.15, 2.0];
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

export function makeGarden(scene, mat, reduce) {
  const group = new THREE.Group();
  scene.add(group);
  /* đảo đất, cỏ, hàng rào, mây */
  const b = new Builder();
  b.box(0, -0.45, 0, 5.9, 0.6, 4.3, "#a86a45", { r: 0.24 });
  b.box(0, -0.13, 0, 5.95, 0.14, 4.35, "#6cc45a", { r: 0.06 });
  for (const [x, y, z, r] of [[-1.6, -1.0, 0.2, 0.8], [1.2, -1.2, -0.3, 0.9], [0, -1.6, 0.1, 0.7]]) b.cone(x, y, z, r, 1.0, "#8a5238", { rx: Math.PI });
  for (let x = -2.8; x <= 2.81; x += 0.56) b.box(x, 0.16, -2.04, 0.1, 0.44, 0.1, "#fff3dc", { r: 0.03 });
  b.box(0, 0.24, -2.04, 5.7, 0.07, 0.06, "#fff3dc", { r: 0 });
  for (const [x, z, s] of [[-2.75, 1.95, 0.16], [2.75, 1.9, 0.13], [2.8, -1.4, 0.18], [-2.8, -0.4, 0.14]]) b.ball(x, 0, z, s, "#4fae57", { seg: 8, seg2: 6 });
  group.add(b.mesh(mat));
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
  cv.width = 1024; cv.height = Math.round((1024 * 3 * CD) / (4 * CW));
  const g = cv.getContext("2d"), tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  const nums = new THREE.Mesh(new THREE.PlaneGeometry(4 * CW, 3 * CD), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  nums.rotation.x = -Math.PI / 2;
  nums.position.y = 0.075;
  group.add(nums);
  function paintNumbers(kinds) {
    g.clearRect(0, 0, cv.width, cv.height);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "900 62px ui-rounded, system-ui, sans-serif";
    const w = cv.width / 4, h = cv.height / 3;
    kinds.forEach((k, i) => {
      const x = (i % 4) * w + 46, y = Math.floor(i / 4) * h + h - 46;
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
  function draw(i) {
    const c = cells[i], [x, z] = cellAt(i), k = kinds[i], s = c.shown;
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
    set(list) {
      kinds = list;
      cells = list.map(() => ({ water: 0, shown: 0, planted: 0, picked: 0 }));
      paintNumbers(list);
      list.forEach((_, i) => draw(i));
    },
    kind: (i) => kinds[i],
    state: (i) => cells[i],
    water(i, liters) {
      const [x, z] = cellAt(i);
      if (!cells[i]) return;
      spray(x, z, Math.min(18, liters * 5));
      cells[i].water += liters;
      draw(i);
    },
    plant(i) { if (cells[i]) { cells[i].planted++; if (reduce) cells[i].shown = 2; draw(i); spray(cellAt(i)[0], cellAt(i)[1], 8, 1.2); } },
    pick(i, n) { if (cells[i] && kinds[i] === "tree") { cells[i].picked = n; draw(i); spray(cellAt(i)[0], cellAt(i)[1], 4, 1.4); } },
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
      geo.attributes.position.needsUpdate = true;
      robot.tick(dt, t);
    },
  };
  return api;
}
