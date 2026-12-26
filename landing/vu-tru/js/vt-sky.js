// Bầu trời: Ngân Hà toàn cảnh (ESO/S. Brunier, CC BY 4.0; ảnh nhỏ Solar System Scope hiện trước) + ~4500 sao thật (HYG v4.1, mag<5.9) màu theo B-V, lấp lánh nhẹ.
import * as THREE from 'three';
import { cfg, isPhone } from './vt-quality.js';
import { createDust } from './vt-dust.js';

const EPS = 23.4393 * Math.PI / 180, D2R = Math.PI / 180;
// xích đạo (RA,Dec độ) -> toạ độ cảnh (y lên = cực hoàng đạo bắc; z = -y hoàng đạo)
export function eqToScene(raDeg, decDeg, out = new THREE.Vector3()) {
  const a = raDeg * D2R, d = decDeg * D2R, x = Math.cos(d) * Math.cos(a), y = Math.cos(d) * Math.sin(a), z = Math.sin(d);
  const ye = y * Math.cos(EPS) + z * Math.sin(EPS), ze = -y * Math.sin(EPS) + z * Math.cos(EPS);
  return out.set(x, ze, -ye);
}
function bvToRgb(bv) { // B-V -> nhiệt độ -> RGB gần đúng (Ballesteros + xấp xỉ vật đen)
  bv = Math.max(-0.4, Math.min(2.0, bv)); const T = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62)), t = T / 100;
  let r, g, b;
  r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -0.1332);
  g = t <= 66 ? 99.47 * Math.log(t) - 161.1 : 288.1 * Math.pow(t - 60, -0.0755);
  b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5 * Math.log(t - 10) - 305;
  const c = v => Math.max(0, Math.min(255, v)) / 255; return [c(r), c(g), c(b)];
}
const VS = `attribute float aMag; attribute float aPh; attribute vec3 aCol; uniform float uPx, uTime, uScale; varying vec3 vC; varying float vA;
void main(){ float br = clamp((6.2 - aMag) / 7.6, 0.0, 1.0); float tw = 1.0 + 0.22 * sin(uTime * (1.4 + aPh * 2.0) + aPh * 40.0) * (1.0 - br * 0.5);
  vC = aCol * (0.55 + 3.2 * pow(br, 1.8)) * tw; vA = 0.4 + 0.6 * br; gl_PointSize = (1.5 + 5.5 * pow(br, 1.7)) * uPx * uScale;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p; }`;
const FS = `varying vec3 vC; varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; float k = exp(-r * r * 4.5);
  if (k < 0.01) discard; gl_FragColor = vec4(vC * k, k * vA); }`;

export function createSky(loadUrl) {
  const group = new THREE.Group(); group.renderOrder = -100;
  const mw = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24).scale(-1, 1, 1),
    new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide, depthWrite: false, depthTest: false, toneMapped: false, fog: false }));
  mw.renderOrder = -100; mw.frustumCulled = false;
  const gc = eqToScene(266.405, -28.936), ngp = eqToScene(192.859, 27.128), ax = gc.clone().negate();
  mw.matrixAutoUpdate = false; mw.matrix.makeBasis(ax, ngp, ax.clone().cross(ngp)); mw.matrix.setPosition(0, 0, 0);
  group.add(mw);
  // ảnh toàn trời nạp sau (không tính vào thanh tải, không chặn khung đầu): bản nhỏ cho điện thoại, bản lớn cho máy tính bảng/máy tính; hiện dần
  let shown = 0, gain = 0.62, last = 0;
  const later = () => new THREE.TextureLoader().load('img/sky/milkyway-' + (isPhone() ? 'sm' : 'lg') + '.webp', (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; mw.material.map = t; mw.material.needsUpdate = true; });
  const tint = (t) => { if (!mw.material.map) return; const dt = Math.min(0.1, Math.max(0, t - last)); last = t; shown = Math.min(1, shown + dt / 1.2);
    mw.material.color.setRGB(gain, gain * 1.01, gain * 1.07).multiplyScalar(shown); };
  setTimeout(later, 300);
  const dust = createDust(); group.add(dust.points);
  const U = { uPx: { value: Math.min(devicePixelRatio || 1, 2) }, uTime: { value: 0 }, uScale: { value: 1 } };
  const stars = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }));
  stars.renderOrder = -90; stars.frustumCulled = false; group.add(stars);
  let names = [];
  fetch('data/stars.json').then(r => r.json()).then(j => {
    const n = j.stars.length, pos = new Float32Array(n * 3), mag = new Float32Array(n), ph = new Float32Array(n), col = new Float32Array(n * 3), v = new THREE.Vector3();
    j.stars.forEach((s, i) => { eqToScene(s[0] / 100, s[1] / 100, v).multiplyScalar(480); pos.set([v.x, v.y, v.z], i * 3); mag[i] = s[2] / 100; ph[i] = (i * 0.618) % 1;
      col.set(bvToRgb(s[3] / 100), i * 3); });
    const g = stars.geometry; g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aMag', new THREE.BufferAttribute(mag, 1));
    g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); names = j.names;
  }).catch(() => {});
  return { group, names: () => names, setPixelRatio: p => { U.uPx.value = p; }, setSystem: (on) => { dust.points.visible = on; gain = on ? 0.62 : 0.4; },
    update(camera, t) { tint(t); dust.update(camera); group.position.copy(camera.position); U.uTime.value = t; U.uScale.value = 0.75 + 0.25 * cfg().stars; } };
}
