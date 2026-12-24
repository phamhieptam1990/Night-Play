/* Đồ nghề dựng cảnh b09: gom khối thành lưới, tấm chữ vẽ bằng canvas, nhịp thời gian. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { Builder } from "../../core/geo.js";

export const F = "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif";
export const clamp = (v) => Math.max(0, Math.min(1, v));
/* phần đã đi của đoạn thời gian a..b, mềm hai đầu */
export const span = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
/* nảy quá đà rồi về */
export const back = (k) => (k >= 1 ? 1 : k <= 0 ? 0 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2));
export const mix = (a, b, k) => a + (b - a) * k;

export function node(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
/* một lưới màu đỉnh = một lệnh vẽ */
export function part(parent, mat, build, x = 0, y = 0, z = 0) {
  const b = new Builder();
  build(b);
  const m = b.mesh(mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

export function texture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  t.userData.redraw = (fn) => { g.clearRect(0, 0, w, h); fn(g, w, h); t.needsUpdate = true; };
  return t;
}
/* tấm phẳng tự phát sáng (màn hình, biển, giấy) */
export function plate(parent, w, h, tex, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02 }));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

export function rr(g, x, y, w, h, r, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
export function write(g, text, x, y, size, color, weight = 900, max) {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${F}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, x, y, max);
}

/* đoạn ống nối hai điểm (dây câu, que...) */
export function rod(mesh, a, b) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length() || 0.001;
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.scale.set(1, len, 1);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.divideScalar(len));
}
export function stick(parent, mat, r, color, o = {}) {
  return part(parent, mat, (b) => b.cyl(0, 0, 0, r, r, 1, color, { seg: 8, ...o }));
}
