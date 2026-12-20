// Bầu trời đúng từng nơi. Sao Hỏa: bơ sữa + quầng xanh lam quanh Mặt Trời + bụi bay. Mặt Trăng: đen kịt, sao thật (dùng lại bầu sao của trang), Trái Đất ~1,9° treo trên trời.
import * as THREE from 'three';
import { DOME_VS, MARS_SKY_FS } from './shaders/vt-terrain-glsl.js';

export function createMarsSky(sun, tier) {
  const group = new THREE.Group(), u = { uSun: { value: sun.clone() }, uHor: { value: new THREE.Color(1.25, 0.9, 0.62) }, uZen: { value: new THREE.Color(0.55, 0.36, 0.26) }, uHalo: { value: new THREE.Color(0.30, 0.42, 0.75) }, uDisc: { value: 1 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), new THREE.ShaderMaterial({ vertexShader: DOME_VS, fragmentShader: MARS_SKY_FS, uniforms: u, side: THREE.BackSide, depthWrite: false, depthTest: false })); dome.renderOrder = -50; dome.frustumCulled = false; group.add(dome);
  let dust = null;
  if (tier >= 1) { // bụi bay ngang tầm mắt
    const n = tier >= 2 ? 700 : 360, pos = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pos[i] = Math.random();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const cx = cv.getContext('2d'), gr = cx.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 32, 32);
    dust = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(1.1, 0.78, 0.55), map: new THREE.CanvasTexture(cv), size: 0.22, transparent: true, opacity: 0.32, depthWrite: false, sizeAttenuation: true })); dust.frustumCulled = false; group.add(dust);
  }
  // hoàng hôn xanh: k 0..1 (Mặt Trời hạ thấp): quầng xanh lam quanh Mặt Trời đậm, chân trời + thiên đỉnh tối dần
  const hor0 = u.uHor.value.clone(), zen0 = u.uZen.value.clone(), halo0 = u.uHalo.value.clone();
  const setSun = (v, k) => { u.uSun.value.copy(v); u.uHor.value.copy(hor0).lerp(new THREE.Color(0.12, 0.1, 0.14), k * 0.95); u.uZen.value.copy(zen0).lerp(new THREE.Color(0.07, 0.07, 0.11), k * 0.85); u.uHalo.value.copy(halo0).multiplyScalar(1 + 2.6 * k); };
  return { group, setSun, update(cam, t, dt, move) { dome.position.copy(cam.position);
    if (dust) { const p = dust.geometry.attributes.position, S = 40; for (let i = 0; i < p.count; i++) { let x = p.getX(i) * S, y = p.getY(i), z = p.getZ(i) * S; x += dt * 1.6 + Math.sin(t * 0.6 + i) * dt * 0.4; y += dt * 0.02 * Math.sin(t + i); if (x > S) x -= S; p.setXYZ(i, x / S, ((y % 1) + 1) % 1, z / S); }
      p.needsUpdate = true; dust.position.set(cam.position.x - S / 2, cam.position.y - 1.2, cam.position.z - S / 2); dust.scale.set(S, 6, S); } },
    dispose() { dome.geometry.dispose(); dome.material.dispose(); if (dust) { dust.geometry.dispose(); dust.material.map.dispose(); dust.material.dispose(); } } };
}

export function createMoonSky(vt, sun, loadTex) {
  const group = new THREE.Group(), sky = vt.sky, home = sky.group.parent;
  const el = 38 * Math.PI / 180, earthDir = new THREE.Vector3(-0.3 * Math.cos(el), Math.sin(el), -Math.cos(el) * 0.95).normalize(), D = 600, rad = D * Math.tan(1.05 * Math.PI / 180); // Trái Đất ~2,1° (thật 1,9°) phía trước-trên
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: new THREE.Color(0.06, 0.09, 0.16) }), earth = new THREE.Mesh(new THREE.SphereGeometry(rad, 48, 32), mat); earth.position.copy(earthDir).multiplyScalar(D); earth.rotation.y = 1.9; group.add(earth);
  loadTex('img/earth.webp').then((t) => { mat.map = t; mat.needsUpdate = true; }).catch(() => {});
  const halo = new THREE.Mesh(new THREE.SphereGeometry(rad * 1.35, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.45, 1), transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide })); halo.position.copy(earth.position); group.add(halo);
  const disc = new THREE.Mesh(new THREE.SphereGeometry(D * Math.tan(0.27 * Math.PI / 180), 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(14, 13, 11), toneMapped: false })); disc.position.copy(sun).multiplyScalar(D); group.add(disc);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(D * 0.05, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.1, 0.9), transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending })); glow.position.copy(disc.position); group.add(glow);
  group.add(sky.group); // mượn bầu sao + Ngân Hà; trả lại khi rời cảnh
  return { group, update(cam, t) { group.position.copy(cam.position); sky.update(cam, t); sky.group.position.set(0, 0, 0); }, earthDir,
    dispose() { if (home) home.add(sky.group); sky.group.position.set(0, 0, 0); mat.dispose(); earth.geometry.dispose(); halo.geometry.dispose(); halo.material.dispose(); disc.geometry.dispose(); disc.material.dispose(); glow.geometry.dispose(); glow.material.dispose(); } };
}
