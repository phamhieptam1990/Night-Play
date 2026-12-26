// Mặt Trời: quả cầu shader sôi + tấm nhật hoa luôn quay về máy quay + bóng ống kính rất nhẹ (che bởi hành tinh theo góc, mờ dần khi ra khỏi khung).
import * as THREE from 'three';
import { SUN_VS, SUN_FS, CORONA_VS, CORONA_FS } from './shaders/vt-sun-glsl.js';
import { cfg } from './vt-quality.js';

function soft(stops, size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const spr = (map, color) => new THREE.Sprite(new THREE.SpriteMaterial({ map, color, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false,
  transparent: true, opacity: 0, toneMapped: false }));
const HALF = 7.5;

export function createSun(SIZE) {
  const group = new THREE.Group(), time = { value: 0 };
  const mat = new THREE.ShaderMaterial({ vertexShader: SUN_VS, fragmentShader: SUN_FS, uniforms: { uTime: time }, toneMapped: false });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(SIZE, 96, 64), mat); group.add(ball);
  const cu = { uTime: time, uR: { value: SIZE }, uHalf: { value: HALF }, uGain: { value: 1 } };
  const corona = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: CORONA_VS, fragmentShader: CORONA_FS, uniforms: cu,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  corona.frustumCulled = false; group.add(corona);

  // ---- ống kính phủ màn (che bằng hình học góc, không dùng depth query)
  const fScene = new THREE.Scene(), fCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const veil = spr(soft([[0, 'rgba(255,214,170,.55)'], [0.25, 'rgba(255,170,110,.14)'], [0.6, 'rgba(255,140,90,.03)'], [1, 'rgba(255,120,80,0)']], 256), 0xffffff); fScene.add(veil);
  const ring = soft([[0, 'rgba(255,255,255,.05)'], [0.55, 'rgba(255,255,255,.12)'], [0.86, 'rgba(255,255,255,.3)'], [0.96, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]);
  const ghosts = [[0.42, 0.07, 0xffa060], [0.78, 0.035, 0x90d0ff], [1.25, 0.16, 0x50a8a0], [1.62, 0.05, 0xffc890]].map(([pos, sz, col]) => {
    const s = spr(ring, col); s.userData = { pos, sz }; fScene.add(s); return s; });
  const v = new THREE.Vector3(), tmp = new THREE.Vector3(), dir = new THREE.Vector3(), d = new THREE.Vector3();
  let vis = 0, power = 1, disc = 1, discT = 1;
  function setDisc(k, now) { discT = k; if (now) disc = k; }
  function applyDisc(dt) { disc += (discT - disc) * Math.min(1, dt * 2.5); ball.scale.setScalar(disc); cu.uR.value = SIZE * disc; }
  function updateFlare(camera, occluders, aspect, dt) { // occluders: [{pos: Vector3, r}]
    let target = 0; group.getWorldPosition(v); const dist = v.distanceTo(camera.position);
    cu.uGain.value = 0.28 + 0.72 * THREE.MathUtils.smoothstep(dist / (SIZE * disc), 4, 11); // lại gần thì quầng dịu xuống, không trắng cả màn
    tmp.copy(v).project(camera);
    if (cfg().flare && tmp.z < 1) {
      const m = Math.max(Math.abs(tmp.x), Math.abs(tmp.y)); target = 1 - Math.min(1, Math.max(0, (m - 0.7) / 0.9));
      const angS = Math.asin(Math.min(1, SIZE * disc / dist)); dir.copy(v).sub(camera.position).normalize();
      for (const o of occluders) { d.copy(o.pos).sub(camera.position); const od = d.length(); if (od > dist) continue;
        const sep = Math.acos(Math.min(1, dir.dot(d.normalize()))), aR = Math.asin(Math.min(1, o.r / od));
        const f = THREE.MathUtils.smoothstep(sep, aR + angS * 0.3, aR + angS * 2.2); target *= f * f; }
      target *= Math.min(1, dist / 14);
    }
    vis += (target - vis) * Math.min(1, dt * 6);
    const o = vis * power, a = 1 / aspect, k = Math.min(1, 1 / aspect + 0.2);
    veil.material.opacity = 0.2 * o; veil.scale.set(2.6 * a * k, 2.6 * k, 1); veil.position.set(tmp.x, tmp.y, 0);
    ghosts.forEach((g) => { g.position.set(-tmp.x * (g.userData.pos - 0.2), -tmp.y * (g.userData.pos - 0.2), 0); g.scale.set(g.userData.sz * a * 2 * k, g.userData.sz * 2 * k, 1);
      g.material.opacity = (aspect < 0.85 ? 0.035 : 0.065) * o * Math.min(1, Math.hypot(tmp.x, tmp.y) * 2.2); });
    return vis;
  }
  return { group, overlay: { scene: fScene, camera: fCam }, setDisc, get disc() { return disc; },
    update(t, dt = 0.016) { applyDisc(dt); time.value = t; }, updateFlare, setFlarePower: (p) => { power = p; }, size: SIZE, get flareVisible() { return vis; } };
}
