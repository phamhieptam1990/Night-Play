// Cảnh Vịnh Hạ Long 3D (dựng nghệ thuật, ghi "Mô phỏng"): núi đá vôi tháp phủ cây, nước phản chiếu, sương nhiều lớp, thuyền buồm nâu đỏ; đứng ở mũi thuyền và lái giữa các đảo.
// Giờ theo giờ Việt Nam (?gio=17.5 để ép). Trả đối tượng "world" cho vt-walk.js: { scene, camera, control(input), update, preRender, setTier, dispose, ... }.
import * as THREE from 'three';
import { makeKarst, rng } from './vt-halong-karst.js';
import { createHalongSky, vnHour } from './vt-halong-sky.js';
import { createWater } from './vt-halong-water.js';
import { createBoats, makeJunk, createBoatCtl } from './vt-halong-boat.js';
import { createWake } from './vt-halong-wake.js';
import { HL_LIT_VS, HL_LIT_FS } from './shaders/vt-halong-glsl.js';

const SHORE_FS = `uniform vec3 uCol; uniform float uClip, uIn; varying vec3 vP; varying vec3 vW; void main(){ if (uClip > 0.5) discard; float r = length(vP.xz); float a = (1.0 - smoothstep(uIn, 1.0, r)) * smoothstep(0.6 * uIn, uIn, r) ; gl_FragColor = vec4(uCol, a * 0.5); }`;
const SHORE_VS = `varying vec3 vP; varying vec3 vW; void main(){ vP = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
// đảo đặt tay quanh điểm xuất phát (bố cục có chủ ý: hai tháp lớn kẹp lối đi, tháp nền xa ở giữa) + rải ngẫu nhiên có giãn cách phía xa
const HAND = [[-150, -300, 38, 130], [175, -390, 46, 165], [-20, -760, 70, 195], [-330, -130, 26, 88], [300, -60, 30, 105], [-470, -560, 56, 155], [480, -620, 50, 145], [60, -170, 11, 40], [-110, -520, 24, 74], [-240, -820, 42, 125], [260, -900, 46, 135], [-60, -1150, 64, 180], [-210, -90, 20, 62], [215, 60, 24, 72], [-270, -400, 28, 96], [-430, 150, 36, 105], [390, 240, 46, 125], [-100, 430, 56, 150], [170, 540, 42, 112], [-520, 380, 34, 92], [560, -330, 40, 110], [30, 760, 70, 170], [-700, -100, 54, 135], [700, 60, 60, 150]];
function layout(tier) {
  const r = rng(20261220), out = HAND.map(([x, z, R, H], i) => ({ x, z, R, H, seed: 100 + i, near: true })); const far = tier === 0 ? 16 : tier === 1 ? 28 : 42;
  for (let tries = 0, n = 0; n < far && tries < 600; tries++) {
    const a = r() * 6.2832, d = 380 + Math.pow(r(), 0.7) * 3000, x = Math.sin(a) * d * 0.9, z = -Math.cos(a) * d - 120 * (r() - 0.3), R = 16 + r() * 44 * (0.5 + d / 3000), H = 45 + r() * 150 * (0.5 + d / 4500);
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < (o.R + R) * 1.5 + 30) || Math.hypot(x, z) < 160) continue; out.push({ x, z, R, H, seed: 300 + n, near: d < 900 }); n++;
  }
  return out;
}
export function createHalong(vt, tier) {
  const hour = vnHour(), sky = createHalongSky(hour, 0.5), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, 0.3, 7000), D = tier >= 2 ? 1 : 0.7;
  const mat = new THREE.ShaderMaterial({ vertexShader: HL_LIT_VS, fragmentShader: HL_LIT_FS, uniforms: sky.lit, side: THREE.DoubleSide }), shoreMats = [];
  scene.add(sky.dome); const water = createWater(sky, tier); scene.add(water.mesh);
  const geos = [], isl = [], islands = layout(tier), shoreGeo = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
  const shoreMat = new THREE.ShaderMaterial({ vertexShader: SHORE_VS, fragmentShader: SHORE_FS, uniforms: { uCol: { value: new THREE.Color(0.06, 0.46, 0.4) }, uClip: sky.lit.uClip, uIn: { value: 0.4 } }, transparent: true, depthWrite: false }); shoreMats.push(shoreMat); geos.push(shoreGeo);
  for (const o of islands) {
    const far = o.near ? 1 : 0.55, g = makeKarst(o.seed, o.R, o.H, Math.round(88 * D * far) + 14, Math.round(60 * D * far) + 10, { squash: 0.72 + (o.seed % 7) * 0.04 }); geos.push(g);
    const m = new THREE.Mesh(g, mat); m.position.set(o.x, 0, o.z); m.frustumCulled = true; scene.add(m); isl.push({ x: o.x, z: o.z, r: o.R * 1.15 });
    if (o.near && o.H > 60) { const rr = rng(o.seed * 7 + 1); for (let q = 0; q < (tier >= 2 ? 2 : 1); q++) { // tháp phụ cạnh tháp chính: bóng dáng cụm núi, không đứng lẻ loi như cột
      const a = rr() * 6.28, dd = o.R * (0.85 + rr() * 0.4), R2 = o.R * (0.42 + rr() * 0.3), H2 = o.H * (0.4 + rr() * 0.4), x = o.x + Math.cos(a) * dd, z = o.z + Math.sin(a) * dd, g2 = makeKarst(o.seed + 500 + q, R2, H2, Math.round(52 * D) + 12, Math.round(40 * D) + 8);
      geos.push(g2); const m2 = new THREE.Mesh(g2, mat); m2.position.set(x, 0, z); scene.add(m2); isl.push({ x, z, r: R2 * 1.15 }); } }
    if (o.near && tier >= 1) { const rg = new THREE.Mesh(shoreGeo, shoreMat); rg.position.set(o.x, 0.04, o.z); rg.scale.set(o.R * 2.4, 1, o.R * 2.0); rg.renderOrder = 2; scene.add(rg); }
  }
  const deep0 = water.uniforms.uDeep.value.clone(), shal0 = water.uniforms.uShallow.value.clone(), grey0 = new THREE.Color(0.035, 0.05, 0.055);
  const boats = createBoats(mat, tier); scene.add(boats.group);
  const wake = createWake(sky.lit.uClip), mine = new THREE.Mesh(makeJunk(1, 3), mat); scene.add(mine); scene.add(wake.mesh); let ctl = null; const mineGeo = mine.geometry;
  const world = {
    kind: 'halong', sim: true, scene, camera: cam, grade: 'halong', bed: 'water', stepKind: 'water', cfg: { g: 9.81 }, source: 'procedural',
    label: { vi: 'Vịnh Hạ Long · cảnh dựng, mô phỏng', en: 'Ha Long Bay · artistic simulation' },
    control() { ctl = createBoatCtl(world, mine, { speed: 7.5, limit: 1050, islands: isl, eye: [0, 3.15, -4.0] }); return ctl; },
    update(dt, t, s) { sky.sky.uTime.value = t; water.uniforms.uTime.value = t; boats.update(dt, t); if (ctl) wake.update(ctl.s, t); sky.dome.position.copy(cam.position); },
    preRender(renderer, camera, t) { water.pre(renderer, camera, scene, sky.lit); },
    setOvercast(o) { sky.setOvercast(o); const k = o * 0.7, u = water.uniforms; u.uDeep.value.copy(deep0).lerp(grey0, k); u.uShallow.value.copy(shal0).lerp(grey0.clone().multiplyScalar(1.6), k); },
    setTier() {},
    dispose() { sky.dispose(); water.dispose(); geos.forEach((g) => g.dispose()); mineGeo.dispose(); boats.dispose(); wake.dispose(); mat.dispose(); shoreMats.forEach((m) => m.dispose()); },
  };
  return world;
}
