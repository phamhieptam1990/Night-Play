// Đời sống bến cảng cho phông minh hoạ: bóng người thời Edward (InstancedMesh), xe ngựa, tàu kéo/thuyền, cột buồm tàu khác, ống khói + khói, thân tàu Olympic đang dựng (sườn).
// Mọi thứ là khối đơn giản để nhẹ cho điện thoại; không mô tả người thật.
import * as THREE from 'three';
import { GY, mat, boxes, hash } from './tt-yard-kit.js';

const COAT = ['#26262a', '#33302d', '#3d3834', '#4a443d', '#2c3036', '#554b40', '#1f2124'], CAPS = ['#2a2a2e', '#4a4238', '#5a5248', '#383a3f'];
let body, head, cap, bowl;
function mk(geo, m, n, col) { const im = new THREE.InstancedMesh(geo, m, Math.max(1, n)); im.frustumCulled = false; im.count = n; im.userData.col = col; return im; }
// list: {p:[x,y,z], r: hướng, s: chiều cao ~1.7 m, k: 0..1 chọn màu/mũ}; y là mặt chân đứng
export function crowd(list) {
  const n = list.length, d = new THREE.Object3D(), c = new THREE.Color(), bowlers = list.filter((a) => a.k > 0.55), caps = list.filter((a) => a.k <= 0.55);
  body = mk(new THREE.CylinderGeometry(0.2, 0.3, 1.45, 7), mat({ roughness: 1, flatShading: false }), n);
  head = mk(new THREE.SphereGeometry(0.115, 7, 5), mat({ color: '#caa58a', roughness: 1 }), n);
  cap = mk(new THREE.CylinderGeometry(0.16, 0.14, 0.07, 8), mat({ roughness: 1 }), caps.length);
  bowl = mk(new THREE.CylinderGeometry(0.09, 0.125, 0.14, 8), mat({ color: '#141416', roughness: 0.7 }), bowlers.length);
  list.forEach((a, i) => {
    const s = (a.s || 1.7) / 1.7, hp = (y) => { d.position.set(a.p[0], a.p[1] + y * s, a.p[2]); d.scale.set(s, s, s); d.rotation.set(0, a.r || 0, 0); d.updateMatrix(); };
    hp(0.74); body.setMatrixAt(i, d.matrix); body.setColorAt(i, c.set(COAT[Math.floor(hash(i + 5) * COAT.length)]));
    hp(1.56); head.setMatrixAt(i, d.matrix);
  });
  caps.forEach((a, i) => { const s = (a.s || 1.7) / 1.7; d.position.set(a.p[0], a.p[1] + 1.68 * s, a.p[2]); d.scale.set(s, s, s); d.rotation.set(0.1, a.r || 0, 0); d.updateMatrix();
    cap.setMatrixAt(i, d.matrix); cap.setColorAt(i, c.set(CAPS[i % CAPS.length])); });
  bowlers.forEach((a, i) => { const s = (a.s || 1.7) / 1.7; d.position.set(a.p[0], a.p[1] + 1.7 * s, a.p[2]); d.scale.set(s, s, s); d.rotation.set(0, 0, 0); d.updateMatrix();
    bowl.setMatrixAt(i, d.matrix); });
  const g = new THREE.Group(); [body, head, cap, bowl].forEach((m) => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; g.add(m); }); return g;
}
function rot(x, z, ry, lx, lz) { const c = Math.cos(ry), s = Math.sin(ry); return [x + lx * c + lz * s, z - lx * s + lz * c]; }
export function carts(list) {                                                                                     // xe ngựa: thùng, bánh, ngựa (thân, cổ, đầu, chân)
  const L = [], B = [];
  list.forEach(([x, y, z, ry], i) => {
    const P = (lx, ly, lz, s, c, tgt = L) => { const [wx, wz] = rot(x, z, ry, lx, lz); tgt.push({ p: [wx, y + ly, wz], s, r: ry, c }); };
    P(0, 1.5, 0, [3.6, 0.5, 1.7], '#6a4a2e'); P(0, 2.1, 0.85, [3.6, 0.8, 0.1], '#5a3d26'); P(0, 2.1, -0.85, [3.6, 0.8, 0.1], '#5a3d26'); P(-0.4, 2.5, 0, [1.6, 1.4, 1.5], '#7a6a52');
    [[-1.2, 0.9], [-1.2, -0.9], [1.0, 0.9], [1.0, -0.9]].forEach(([wx, wz]) => P(wx, 0.7, wz, [1.4, 1.4, 0.18], '#2b2018', B));
    [[3.4, 0.5], [3.4, -0.5]].forEach(([hx, hz], k) => { const c = k ? '#3a2a20' : '#2a1d17'; P(hx, 1.7, hz, [2.1, 1.0, 0.7], c); P(hx + 1.2, 2.5, hz, [0.5, 1.2, 0.35], c); P(hx + 1.7, 2.9,
      hz, [0.7, 0.35, 0.3], c);
      [[0.8, 0.25], [0.8, -0.25], [-0.8, 0.25], [-0.8, -0.25]].forEach(([lx, lz]) => P(hx + lx, 0.6, hz + lz, [0.2, 1.2, 0.2], c)); });
    P(1.8, 1.8, 0, [3.2, 0.12, 0.12], '#2b2018');
  });
  const g = new THREE.Group(); g.add(boxes(L, mat({ roughness: 1 })), boxes(B, mat({ roughness: 1 }))); return g;
}
export function tug(x, z, ry, y = 0) {                                                                            // tàu kéo nhỏ: thân, buồng lái, ống khói đỏ-đen
  const L = [], P = (lx, ly, lz, s, c) => { const [wx, wz] = rot(x, z, ry, lx, lz); L.push({ p: [wx, y + ly, wz], s, r: ry, c }); };
  P(0, 1.0, 0, [20, 3.2, 5.4], '#1d1f22'); P(9.5, 1.2, 0, [4, 3, 3.6], '#1d1f22'); P(-9.8, 1.5, 0, [2, 3, 5], '#1d1f22'); P(0, 3.1, 0, [18, 0.3, 5.2], '#7a6a52');
  P(-1, 5, 0, [6.5, 3.2, 4], '#d9d6cc'); P(-1, 6.8, 0, [7.2, 0.3, 4.6], '#3a3a3c'); P(-4.6, 8, 0, [2.2, 6, 2.2], '#1a1a1c'); P(-4.6, 10.6, 0, [2.3, 1.2, 2.3], '#b3342a'); P(4, 5.5, 0, [0.3,
    7, 0.3], '#4a3a2a');
  return boxes(L, mat({ roughness: 0.9 }));
}
export function rowboats(list) {
  const L = [];
  list.forEach(([x, y, z, ry], i) => { const P = (lx, ly, lz, s, c) => { const [wx, wz] = rot(x, z, ry, lx, lz); L.push({ p: [wx, y + ly, wz], s, r: ry, c }); };
    P(0, 0.3, 0, [5, 0.7, 1.7], i % 2 ? '#3a2d22' : '#2d3a40'); P(2.7, 0.55, 0, [1.4, 0.7, 0.8], '#3a2d22'); P(-2.6, 0.55, 0, [1.2, 0.7, 0.9], '#3a2d22'); P(0, 0.5, 0, [4.4, 0.08, 1.4],
      '#8a7a62'); });
  return boxes(L, mat({ roughness: 1 }));
}
export function farShips(list) {                                                                                  // tàu khác ở xa: thân tối, cột buồm, xà ngang, ống khói
  const L = [];
  list.forEach(([x, y, z, len, hh, n]) => {
    L.push({ p: [x, y + hh / 2, z], s: [len, hh, hh * 1.4], c: '#1e2124' }, { p: [x, y + hh + 1.2, z], s: [len * 0.8, 2.4, hh * 1.1], c: '#cfcac0' });
    for (let k = 0; k < n; k++) { const mx = x + (k - (n - 1) / 2) * len * 0.28, mh = hh * 3.4;
      L.push({ p: [mx, y + hh + mh / 2, z], s: [0.5, mh, 0.5], c: '#2b2420' }, { p: [mx, y + hh + mh * 0.72, z], s: [0.3, 0.3, hh * 1.6], c: '#2b2420' }, { p: [mx, y + hh + 5, z], s: [2.6,
        6, 2.6], c: k % 2 ? '#c2833a' : '#1a1a1c' }); }
  });
  return boxes(L, mat({ roughness: 1 }));
}
export function skeleton(zc, x0, x1) {                                                                            // thân tàu (Olympic) đang dựng trên ván trượt bên cạnh: sườn + vài hàng tôn
  const L = [], w = (x) => 0.35 + 0.65 * Math.min(1, Math.min(x - x0, x1 - x) / 45);
  for (let x = x0; x <= x1; x += 2.4) { const hw = 13 * w(x), hh = 24 * (0.55 + 0.45 * w(x));
    for (const sd of [-1, 1]) { L.push({ p: [x, GY + 1.5 + hh / 2, zc + sd * hw], s: [0.35, hh, 0.35], c: '#4a3f38' }, { p: [x, GY + 1.5 + hh * 0.4, zc + sd * hw * 0.55], s: [0.35, 0.35,
      hw * 0.9], c: '#4a3f38', rx: sd * 0.5 }); }
    L.push({ p: [x, GY + 1.8, zc], s: [0.35, 0.35, hw * 2], c: '#4a3f38' }); }
  for (let j = 0; j < 7; j++) L.push({ p: [(x0 + x1) / 2, GY + 3 + j * 3.5, zc + 13 * 0.9], s: [x1 - x0, 0.3, 0.3], c: '#5a4b40' }, { p: [(x0 + x1) / 2, GY + 3 + j * 3.5, zc - 13 * 0.9],
    s: [x1 - x0, 0.3, 0.3], c: '#5a4b40' });
  for (let j = 0; j < 5; j++) for (const sd of [-1, 1]) L.push({ p: [x1 - 40, GY + 3.5 + j * 3.6, zc + sd * 12.8 * (0.85 + j * 0.03)], s: [78, 3.4, 0.25], c: j % 2 ? '#3f3d3b' : '#4a4846' });
  return boxes(L, mat({ roughness: 0.9, metalness: 0.2 }));
}
// khói: các hạt mềm (Points + shader) trôi lên theo gió, to dần và mờ dần. emit = [[x,y,z,số hạt,tốc độ,hệ số cao/cỡ]]
const SMOKE_V = `attribute float aS; attribute float aA; varying float vA; uniform float uK;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vA = aA;
  gl_PointSize = min(aS * uK / -mv.z, 220.0); gl_Position = projectionMatrix * mv; }`;
const SMOKE_F = `varying float vA; uniform vec3 uC;
void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; float a = smoothstep(1.0, 0.15, r) * vA;
  if (a < 0.01) discard; gl_FragColor = vec4(uC, a); }`;
export function smoke(emit) {
  const n = emit.reduce((a, e) => a + e[3], 0), pos = new Float32Array(n * 3), sz = new Float32Array(n), al = new Float32Array(n), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sz, 1)); g.setAttribute('aA', new THREE.BufferAttribute(al, 1));
  const m = new THREE.ShaderMaterial({ vertexShader: SMOKE_V, fragmentShader: SMOKE_F, transparent: true, depthWrite: false, uniforms: { uK: { value: 700 },
    uC: { value: new THREE.Color('#9a9a9c') } } });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false;
  const tick = (time) => {
    let i = 0; m.uniforms.uK.value = innerHeight * Math.min(devicePixelRatio || 1, 2) * 1.12;
    emit.forEach((e, k) => { const f = e[5] || 1; for (let j = 0; j < e[3]; j++, i++) {
      const a = (time * (e[4] || 0.06) + j / e[3] + hash(k)) % 1;
      pos[i * 3] = e[0] + a * 60 * f + Math.sin(a * 6 + j) * 2; pos[i * 3 + 1] = e[1] + a * 55 * f; pos[i * 3 + 2] = e[2] + Math.cos(a * 5 + j) * 2;
      sz[i] = (3 + a * 14) * f; al[i] = 0.34 * Math.min(1, a * 6) * (1 - a);
    } });
    g.attributes.position.needsUpdate = g.attributes.aS.needsUpdate = g.attributes.aA.needsUpdate = true;
  };
  tick(0); return { object: pts, tick, setScale: (h, fov) => { m.uniforms.uK.value = h / (2 * Math.tan((fov * Math.PI) / 360)); } };
}
export function chimneys(list) {
  const L = []; list.forEach(([x, z, hgt]) => { L.push({ p: [x, GY + hgt / 2, z], s: [4.4, hgt, 4.4], c: '#7b4f40' }, { p: [x, GY + hgt - 1, z], s: [5.2, 2, 5.2], c: '#5a3a30' }, { p: [x,
    GY + 3, z], s: [7, 6, 7], c: '#6f4538' }); });
  return boxes(L, mat({ roughness: 1 }));
}
