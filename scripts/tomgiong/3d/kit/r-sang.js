// Sàng ăn: khung tre tròn căng lưới, ba dây treo, viên thức ăn (trang Tính nhanh). Hình minh hoạ.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { rng } from '/tomgionghuyhoang/js/tom3d/shared.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// máy vẽ xuất thẳng sRGB (LinearSRGBColorSpace): tự tô sáng trong shader, màu giữ đúng như ghi
const mat = (r, g, b, a = 1) => new THREE.ShaderMaterial({
  transparent: a < 1, side: THREE.DoubleSide, uniforms: { uC: { value: V(r, g, b) }, uA: { value: a } },
  vertexShader: 'varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = -mv.xyz; gl_Position = projectionMatrix*mv; }',
  fragmentShader: `uniform vec3 uC; uniform float uA; varying vec3 vN, vV;
    void main(){ vec3 n = normalize(vN), v = normalize(vV); if (dot(n,v) < 0.) n = -n;
      vec3 l = normalize(vec3(-.45,.75,.5));
      float d = max(dot(n,l),0.), s = pow(max(dot(n, normalize(l+v)),0.), 30.);
      gl_FragColor = vec4(uC*(.45 + .7*d) + s*.25, uA); }`,
});

function thanh(a, b, r, m) {
  const d = b.clone().sub(a), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), m);
  o.position.copy(a).addScaledVector(d, 0.5);
  o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return o;
}

function sang() {
  const g = new THREE.Group(), R = 1, tre = mat(0.78, 0.62, 0.34), luoi = mat(0.36, 0.55, 0.5, 0.9), day = mat(0.86, 0.84, 0.74), vien = mat(0.55, 0.34, 0.17);
  for (const y of [0, 0.14]) { const t = new THREE.Mesh(new THREE.TorusGeometry(R, 0.05, 12, 90), tre); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); }
  for (let k = 0; k < 36; k++) { const a = (k / 36) * Math.PI * 2; g.add(thanh(V(Math.cos(a) * R, 0, Math.sin(a) * R), V(Math.cos(a) * R, 0.14, Math.sin(a) * R), 0.012, luoi)); }
  for (let x = -0.9; x <= 0.91; x += 0.12) {
    const h = Math.sqrt(R * R - x * x);
    g.add(thanh(V(x, 0, -h), V(x, 0, h), 0.007, luoi), thanh(V(-h, 0, x), V(h, 0, x), 0.007, luoi));
  }
  const nut = V(0, 1.45, 0);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + 0.5; g.add(thanh(V(Math.cos(a) * R, 0.14, Math.sin(a) * R), nut, 0.014, day)); }
  const moc = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), tre); moc.position.copy(nut); g.add(moc);
  g.add(thanh(nut, V(0, 1.85, 0), 0.016, day));
  const r = rng(17), hat = new THREE.CylinderGeometry(0.032, 0.032, 0.11, 8);
  for (let i = 0; i < 150; i++) {
    const a = r() * Math.PI * 2, d = Math.pow(r(), 0.8) * 0.66, o = new THREE.Mesh(hat, vien);
    o.position.set(Math.cos(a) * d, 0.035 + r() * 0.1 * (1 - d / 0.66), Math.sin(a) * d);
    o.rotation.set(Math.PI / 2 + (r() - 0.5) * 0.6, 0, r() * Math.PI);
    g.add(o);
  }
  return g;
}

export const items = {
  'sang-an': async (K) => {
    const W = 1800, H = 1800, { scene } = K.stage(W, H);
    scene.add(sang()); scene.updateMatrixWorld(true);
    const cam = K.camera(W, H, { target: [0, 0.75, 0], hw: 1.3, hh: 1.3, pitch: 0.5 });
    return { 'sang-an': K.finish(K.grab(scene, cam), { cam, out: 900, small: 420, kb: 110, kbS: 40, moTa: 'Sàng ăn treo, có viên thức ăn (hình minh hoạ)' }) };
  },
};
