/* Đồ vật của trạm tưới bài 19: chậu cao có ống đo ẩm, đèn True/False, trời (nắng, mây, mưa), bãi cỏ, chữ nổi. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "../core/geo.js";
import { label, glow } from "../core/fx.js";
import { moodOf } from "./levels.js";

const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
export const mesh = (mat, build) => { const b = new Builder(); build(b); return b.mesh(mat); };

/* chữ trong cảnh, đổi được mà không tạo lại canvas cho chữ đã dùng */
const cache = new Map();
export function tag(group, size = 0.34, color = "#0c2f27") {
  let cur = null, last = null;
  const api = {
    at: new THREE.Vector3(),
    set(text) {
      if (text === last) return api;
      last = text;
      if (cur) group.remove(cur);
      cur = null;
      if (text === "" || text === null) return api;
      const key = `${text}|${size}|${color}`;
      if (!cache.has(key)) cache.set(key, label(String(text), { size, color, halo: "rgba(255,255,255,1)" }));
      cur = cache.get(key).clone();
      /* sổ tay vẽ trên lớp 1: chữ thêm sau phải theo lớp của cảnh */
      cur.layers.mask = group.layers.mask;
      cur.position.copy(api.at);
      group.add(cur);
      return api;
    },
    move(x, y, z) { api.at.set(x, y, z); cur?.position.copy(api.at); return api; },
  };
  return api;
}

/* đảo nổi của trạm: mặt cỏ, lớp đất, bụi cây ở hai góc sau, hoa dại ven mép. area = [x0, z0, x1, z1] */
export function ground(group, mat, [x0, z0, x1, z1], seed = 5) {
  let s = seed * 977 + 13;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  group.add(mesh(mat, (b) => {
    b.box(cx, -0.63, cz, w, 0.46, d, "#a86a45", { r: 0.2 });
    b.box(cx, -0.38, cz, w + 0.06, 0.12, d + 0.06, "#7ccb5c", { r: 0.05 });
    for (const x of [x0 + 0.22, x1 - 0.22]) {
      b.ball(x, -0.2, z0 + 0.22, 0.2, "#4fae57", { ky: 0.8, seg: 10, seg2: 7 });
      b.ball(x + (x < cx ? 0.22 : -0.22), -0.26, z0 + 0.14, 0.13, "#63bd5c", { seg: 8, seg2: 6 });
    }
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? x1 - 0.1 : x0 + 0.1, z = z0 + 0.1 + rnd() * (d - 0.2);
      b.ball(side + (rnd() - 0.5) * 0.1, -0.29, z, 0.055, ["#ff5d8f", "#ffd23f", "#ffffff", "#8a5cf6"][i % 4], { glow: 0.3, seg: 6, seg2: 4 });
    }
  }));
}

const PETAL = ["#ff5d8f", "#ff9d1c", "#8a5cf6", "#ff6b4a"];
function plant(mat, mood, color) {
  return mesh(mat, (b) => {
    const kho = mood === "kho", ung = mood === "ung";
    const leaf = kho ? "#a9962f" : ung ? "#8fae86" : "#35a653";
    const head = kho ? "#b58a4a" : ung ? "#b7b0d4" : color;
    const stem = kho ? "#9a8430" : ung ? "#6f9a70" : "#2f8f4e";
    const lean = kho ? 0.75 : ung ? -0.9 : 0;
    b.cyl(0, 0.2, 0, 0.035, 0.05, 0.4, stem, { seg: 6 });
    const hx = Math.sin(lean) * 0.26, hy = 0.4 + Math.cos(lean) * 0.26;
    b.cyl(hx / 2, 0.4 + (hy - 0.4) / 2, 0, 0.03, 0.035, 0.28, stem, { seg: 6, rz: -lean });
    for (const s of [-1, 1]) b.ball(s * 0.15, kho ? 0.14 : 0.27, 0, 0.14, leaf, { ky: 0.3, rz: s * (kho ? -0.9 : 0.45), seg: 8, seg2: 6 });
    for (let k = 0; k < 6; k++) {
      const a = k * 1.047;
      b.ball(hx + Math.cos(a) * 0.14, hy + (kho ? -Math.abs(Math.cos(a)) * 0.05 : 0), Math.sin(a) * 0.14, kho ? 0.085 : 0.115, head, { ky: 0.55, seg: 8, seg2: 6, glow: 0.3 });
    }
    b.ball(hx, hy + 0.035, 0, 0.09, "#ffe27a", { ky: 0.7, seg: 8, seg2: 6, glow: 0.6 });
  });
}

/* chậu gỗ cao + đất + ống đo ẩm + cây. set(ẩm) đổi mọi thứ cùng lúc. */
export function makeBed(parent, mat, x, z, o = {}) {
  const g = new THREE.Group(), w = o.w || 0.92;
  g.position.set(x, -0.32, z);
  parent.add(g);
  g.add(mesh(mat, (b) => {
    b.box(0, 0.22, 0, w, 0.44, 0.74, "#c98a55", { r: 0.07 });
    b.box(0, 0.45, 0, w + 0.07, 0.07, 0.81, "#e0a96d", { r: 0.03 });
    for (const dx of [-w / 2 + 0.07, w / 2 - 0.07]) b.box(dx, 0.22, 0.39, 0.09, 0.46, 0.04, "#8a5238", { r: 0.01 });
  }));
  const soil = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, 0.64), basic("#8a5a3c"));
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.49;
  g.add(soil);
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), basic("#4bbcf0", { transparent: true, opacity: 0.85 }));
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(0.05, 0.5, 0.05);
  g.add(puddle);
  /* ống đo ẩm ở mặt trước */
  const gx = -w / 2 + 0.19, gz = 0.45;
  g.add(mesh(mat, (b) => b.box(gx, 0.34, gz - 0.02, 0.2, 0.66, 0.06, "#ffffff", { r: 0.02, glow: 0.5 })));
  const fill = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1, 0.03), basic("#1f8fe0"));
  fill.position.set(gx, 0.05, gz + 0.03);
  g.add(fill);
  const color = PETAL[(o.k || 0) % 4];
  const plants = Object.fromEntries(["kho", "vui", "ung"].map((m) => {
    const p = plant(mat, m, color);
    p.position.set(0.1, 0.48, -0.04);
    p.scale.setScalar(o.scale || 1.1);
    p.visible = false;
    g.add(p);
    return [m, p];
  }));
  const num = tag(g, o.num || 0.3).move(0.18, 0.2, 0.52);
  const dry = new THREE.Color("#e2b884"), wet = new THREE.Color("#4a2e20");
  let dat = 0, shown = 0, bounce = 0, mood = "";
  const api = {
    group: g, x, z, get dat() { return dat; }, get mood() { return mood; },
    set(v, instant) {
      dat = v;
      if (instant) shown = v;
      const m = moodOf(v);
      if (m !== mood) { mood = m; bounce = instant ? 0 : 1; }
      for (const k in plants) plants[k].visible = k === m;
      puddle.visible = m === "ung";
      num.set(String(v));
    },
    hideNum() { num.set(""); },
    tick(dt, t) {
      shown += (dat - shown) * Math.min(1, dt * 6);
      soil.material.color.copy(dry).lerp(wet, Math.min(1, shown / 90));
      fill.scale.y = Math.max(0.02, (shown / 100) * 0.6);
      fill.position.y = 0.05 + fill.scale.y / 2;
      bounce = Math.max(0, bounce - dt * 2.4);
      const p = plants[mood];
      if (p) p.rotation.z = (mood === "vui" ? Math.sin(t * 2 + x * 3) * 0.05 : 0) + Math.sin(bounce * 14) * 0.25 * bounce;
    },
  };
  api.set(o.dat ?? 50, true);
  return api;
}

/* đèn điều kiện trên cột: xanh = True, tắt = False, null = chưa hỏi */
export function makeLamp(parent, mat, x, z, o = {}) {
  const g = new THREE.Group(), h = o.h || 1.15, r = o.r || 0.27;
  g.position.set(x, -0.32, z);
  parent.add(g);
  g.add(mesh(mat, (b) => {
    b.cyl(0, h / 2, 0, 0.05, 0.07, h, "#3c5a63", { seg: 8 });
    b.cyl(0, 0.05, 0, 0.19, 0.22, 0.1, "#3c5a63", { seg: 12 });
    b.cyl(0, h + 0.03, 0, r * 0.72, r * 0.5, 0.1, "#3c5a63", { seg: 12 });
  }));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), basic("#6d8088"));
  bulb.position.y = h + r;
  g.add(bulb);
  const halo = glow("#57ff8e", r * 5.2, 0.9);
  halo.position.copy(bulb.position);
  halo.material.blending = THREE.NormalBlending;
  g.add(halo);
  const name = tag(g, o.size || 0.3).move(0, h + r * 2 + 0.52, 0);
  const val = tag(g, o.size || 0.3).move(0, h + r * 2 + 0.2, 0);
  let on = null, pop = 0;
  const api = {
    group: g, at: [x, h + r - 0.32, z], get on() { return on; },
    name(text) { name.set(text); return api; },
    set(v) {
      if (v !== on) pop = 1;
      on = v;
      bulb.material.color.set(v ? "#2fd36c" : v === false ? "#54636b" : "#c8d3d6");
      halo.visible = !!v;
      val.set(v === null ? "?" : v ? "True" : "False");
      return api;
    },
    tick(dt) {
      pop = Math.max(0, pop - dt * 3);
      bulb.scale.setScalar(1 + Math.sin(pop * Math.PI) * 0.3);
    },
  };
  api.set(null);
  return api;
}

/* mặt trời, mây, mưa ở khoảng trời phía sau. set("nắng"|"mưa"|"âm u") */
export function makeSky(parent, mat, o = {}) {
  const g = new THREE.Group();
  g.position.set(o.x || 0, o.y ?? 2.45, o.z ?? -1.3);
  g.scale.setScalar(o.s || 1);
  parent.add(g);
  const sun = new THREE.Group();
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), basic("#ffc21f")));
  for (let i = 0; i < 10; i++) {
    const ray = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.04), basic("#ff9d1c"));
    const a = (i / 10) * Math.PI * 2;
    ray.position.set(Math.cos(a) * 0.53, Math.sin(a) * 0.53, 0);
    ray.rotation.z = a;
    sun.add(ray);
  }
  g.add(sun);
  const cloudOf = (color) => mesh(mat, (b) => {
    for (const [dx, dy, r] of [[0, 0.06, 0.4], [-0.44, -0.06, 0.29], [0.45, -0.08, 0.28], [0.16, 0.22, 0.29]]) b.ball(dx, dy, 0, r, color, { ky: 0.75, glow: 0.75, seg: 12, seg2: 8 });
  });
  const white = cloudOf("#ffffff"), grey = cloudOf("#8c9bb8");
  g.add(white, grey);
  const N = 26, pos = new Float32Array(N * 6);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: "#1b7fd6" }));
  rain.frustumCulled = false;
  g.add(rain);
  const seeds = Array.from({ length: N }, (_, i) => [((i * 0.618) % 1) * 1.5 - 0.75, (i * 0.381) % 1]);
  let kind = "nắng", k = 0;
  return {
    group: g, get kind() { return kind; },
    at: () => [g.position.x, g.position.y, g.position.z],
    set(v) {
      if (v !== kind) k = 1;
      kind = v;
      sun.visible = v !== "mưa";
      sun.position.set(v === "âm u" ? 0.5 : 0, v === "âm u" ? 0.2 : 0, -0.3);
      white.visible = v === "âm u";
      white.position.set(-0.1, -0.02, 0);
      grey.visible = rain.visible = v === "mưa";
    },
    tick(dt, t) {
      k = Math.max(0, k - dt * 2.5);
      sun.rotation.z = t * 0.3;
      sun.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.25);
      white.position.x = -0.1 + Math.sin(t * 0.6) * 0.1;
      grey.position.x = Math.sin(t * 0.5) * 0.08;
      if (!rain.visible) return;
      seeds.forEach(([x, p], i) => {
        const y = -0.2 - ((p + t * 1.1) % 1) * (o.fall || 1.1);
        pos.set([x, y, 0, x - 0.03, y - 0.15, 0], i * 6);
      });
      geo.attributes.position.needsUpdate = true;
    },
  };
}

/* giọt nước bắn khi robot tưới */
export function makeSpray(parent) {
  const N = 80, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), life = new Float32Array(N);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const q = c.getContext("2d");
  q.fillStyle = "#fff"; q.beginPath(); q.arc(16, 16, 13, 0, 7); q.fill();
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: "#1f9cf0", size: 0.13, transparent: true, depthWrite: false }));
  pts.frustumCulled = false;
  parent.add(pts);
  let next = 0;
  return {
    at(x, y, z, n = 14) {
      for (let k = 0; k < n; k++) {
        const i = next++ % N;
        pos.set([x, y, z], i * 3);
        vel.set([(Math.random() - 0.5) * 0.9, Math.random() * 1.6 + 0.3, (Math.random() - 0.5) * 0.9], i * 3);
        life[i] = 0.5 + Math.random() * 0.2;
      }
    },
    tick(dt) {
      let live = false;
      for (let i = 0; i < N; i++) {
        if (life[i] <= 0) { pos[i * 3 + 1] = -20; continue; }
        live = true;
        life[i] -= dt;
        vel[i * 3 + 1] -= dt * 6;
        for (let a = 0; a < 3; a++) pos[i * 3 + a] += vel[i * 3 + a] * dt;
      }
      pts.visible = live;
      geo.attributes.position.needsUpdate = true;
    },
  };
}
