/* Đồ trong vườn của bài 16, 18: thẻ giá trị bay được (xâu là giấy có nháy, số là khối đặc), luống hoa trồng đúng số cây, phiên dịch. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "./geo.js";
import { mesh } from "../b19/world.js";
import { mover } from "../b17/world.js";

const F = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
/* màu theo kiểu, kèm chữ tên kiểu khi cần: không chỉ dựa vào màu */
export const KIND = { int: "#1668c4", float: "#6d35c9", str: "#a84b00", bool: "#0d7a43", none: "#33525c", bad: "#a50f37" };

/* thẻ chữ: set(chữ, kiểu, nhãn dưới). Xâu: nền giấy viền màu; số: nền đặc chữ trắng */
export function makeCard(parent, mat, reduce, o = {}) {
  const w = o.w || 0.82, h = o.h || 0.56;
  const g = new THREE.Group(), body = new THREE.Group();
  g.add(body);
  parent.add(g);
  const back = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.04, 0.12), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = Math.round((256 * h) / w);
  const q = cv.getContext("2d"), tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 4;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  face.position.z = 0.072;
  body.add(back, face);
  const move = mover(g, reduce);
  let key = "";
  const api = {
    group: g, value: null,
    set(text, kind = "str", sub = "") {
      api.value = text;
      g.visible = text !== null && text !== undefined && text !== "";
      if (!g.visible) return api;
      back.layers.mask = face.layers.mask = g.layers.mask;
      if (`${text}|${kind}|${sub}` === key) return api;
      key = `${text}|${kind}|${sub}`;
      const c = KIND[kind] || KIND.none, paper = kind === "str" || kind === "none", H = cv.height;
      back.material.color.set(c);
      q.clearRect(0, 0, 256, H);
      q.fillStyle = paper ? "#fff8e6" : c;
      q.fillRect(0, 0, 256, H);
      q.strokeStyle = paper ? c : "#ffffff";
      q.lineWidth = paper ? 14 : 8;
      q.strokeRect(9, 9, 238, H - 18);
      q.fillStyle = paper ? "#241200" : "#ffffff";
      q.textAlign = "center";
      q.textBaseline = "middle";
      let size = sub ? H * 0.46 : H * 0.6;
      q.font = `900 ${size}px ${F}`;
      const wide = q.measureText(String(text)).width;
      if (wide > 222) q.font = `900 ${(size = (size * 222) / wide)}px ${F}`;
      q.fillText(String(text), 128, sub ? H * 0.4 : H * 0.53);
      if (sub) { q.font = `800 ${H * 0.25}px ${F}`; q.fillText(sub, 128, H * 0.77); }
      tex.needsUpdate = true;
      return api;
    },
    put: (...a) => { move.put(...a); return api; },
    fly: (...a) => move.fly(...a),
    scale(s) { g.scale.setScalar(s); return api; },
    tick(dt) { move.tick(dt); },
  };
  api.set(o.text ?? null, o.kind);
  return api;
}

/* luống hoa: grow(n) trồng đúng n cây (n lẻ .5 thì cây cuối chỉ bằng nửa) trong khung w × d */
export function makeSprouts(parent, mat, reduce, { x = 0, z = 0.55, w = 2.6, d = 1.1, max = 60 } = {}) {
  const g = new THREE.Group();
  g.position.set(x, -0.32, z);
  parent.add(g);
  g.add(mesh(mat, (b) => {
    b.box(0, 0.05, 0, w + 0.2, 0.1, d + 0.16, "#8a5a3c", { r: 0.04 });
    for (const s of [-1, 1]) b.box(0, 0.09, s * (d / 2 + 0.08), w + 0.24, 0.1, 0.07, "#e0a96d", { r: 0.02 });
  }));
  const b = new Builder();
  b.cyl(0, 0.17, 0, 0.022, 0.028, 0.34, "#2f8f4e", { seg: 5 });
  b.ball(0.07, 0.13, 0, 0.07, "#49b262", { ky: 0.3, rz: 0.4, seg: 6, seg2: 4 });
  for (let k = 0; k < 5; k++) b.ball(Math.cos(k * 1.256) * 0.085, 0.36, Math.sin(k * 1.256) * 0.085, 0.07, "#ff5d8f", { ky: 0.7, seg: 7, seg2: 5, glow: 0.35 });
  b.ball(0, 0.39, 0, 0.055, "#ffe27a", { seg: 7, seg2: 5, glow: 0.6 });
  const flowers = new THREE.InstancedMesh(b.mesh(null).geometry, mat, max);
  flowers.frustumCulled = false;
  flowers.count = 0;
  g.add(flowers);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
  let spots = [], shown = 0, want = 0;
  function set(i, k) {
    const s = spots[i];
    flowers.setMatrixAt(i, M.compose(P.set(s.x, 0.1, s.z), Q, S.setScalar(s.s * k)));
    flowers.instanceMatrix.needsUpdate = true;
  }
  return {
    group: g, get count() { return want; },
    grow(n) {
      const whole = Math.min(max, Math.ceil(n));
      const rows = Math.max(1, Math.round(Math.sqrt((whole * d) / w))), cols = Math.max(1, Math.ceil(whole / rows));
      const size = Math.min(2, (w / cols) / 0.3, (d / rows) / 0.3);
      spots = Array.from({ length: whole }, (_, i) => ({
        x: ((i % cols) - (cols - 1) / 2) * Math.min(0.62, w / cols), z: (Math.floor(i / cols) - (rows - 1) / 2) * (d / rows),
        s: size * (i === whole - 1 && n % 1 ? 0.5 : 1),
      }));
      want = whole;
      flowers.layers.mask = g.layers.mask;
      flowers.count = whole;
      shown = reduce ? whole : 0;
      for (let i = 0; i < whole; i++) set(i, reduce ? 1 : 0);
    },
    clear() { want = shown = flowers.count = 0; },
    tick(dt) {
      if (shown >= want) return;
      const from = Math.floor(shown);
      shown = Math.min(want, shown + dt * Math.max(14, want * 1.1));
      for (let i = Math.max(0, from - 2); i < Math.ceil(shown); i++) set(i, Math.min(1, (shown - i) / 2 + 0.35));
      if (shown >= want) for (let i = 0; i < want; i++) set(i, 1);
    },
  };
}

/* chú phiên dịch: robot nhỏ màu xanh đeo kính */
export function makeInterpreter(parent, mat, reduce) {
  const g = new THREE.Group();
  parent.add(g);
  g.add(mesh(mat, (b) => {
    b.cyl(0, 0.34, 0, 0.22, 0.28, 0.5, "#5a7cf0", { seg: 14, glow: 0.2 });
    b.ball(0, 0.82, 0, 0.27, "#ffffff", { ky: 0.88, glow: 0.25 });
    for (const x of [-0.11, 0.11]) {
      b.torus(x, 0.84, 0.25, 0.085, 0.022, "#23306b", { seg: 14 });
      b.ball(x, 0.84, 0.24, 0.035, "#23306b", { seg: 6, seg2: 4 });
    }
    b.box(0, 0.4, 0.27, 0.26, 0.2, 0.04, "#ffd23f", { r: 0.02, glow: 0.4 });
    b.cone(0, 1.14, 0, 0.1, 0.2, "#ff5d8f", { seg: 10 });
    for (const x of [-0.12, 0.12]) b.cyl(x, 0.05, 0.02, 0.08, 0.09, 0.1, "#23306b", { seg: 8 });
  }));
  const move = mover(g, reduce);
  return { group: g, put: (...a) => move.put(...a), fly: (...a) => move.fly(...a), tick: (dt) => move.tick(dt) };
}
