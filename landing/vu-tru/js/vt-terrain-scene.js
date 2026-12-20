// Cảnh đi bộ trên địa hình thật: ghép lưới địa hình + đá + trời + ánh sáng cho Sao Hỏa (Jezero, HiRISE) hoặc Mặt Trăng (Apollo 11, LROC).
import * as THREE from 'three';
import { loadTerrain } from './vt-terrain.js';
import { createRings } from './vt-terrain-rings.js';
import { createRocks } from './vt-terrain-rocks.js';
import { createMarsSky, createMoonSky } from './vt-terrain-sky.js';
import { createDevil } from './vt-terrain-devil.js';

const D2R = Math.PI / 180, dirOf = (az, el) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
// g = trọng lực bề mặt (m/s²), eye = độ cao mắt (m), speed = tốc độ đi (m/s), jumpV = vận tốc nhảy (m/s)
const CFG = {
  'sao-hoa': { g: 3.73, eye: 1.7, speed: 2.6, jumpV: 3.6, sunEl: 27 * D2R, sunAz: 1.9, sunCol: [3.0, 2.55, 2.0], amb: [0.55, 0.38, 0.28], fog: [1.25, 0.9, 0.62], fogD: 0.0007, tint: [1, 0.96, 0.92], steps: [0, 10, 18, 26], det: 0.5, grade: 'sao-hoa', rock: 0x8a6448 },
  'mat-trang': { g: 1.62, eye: 1.7, speed: 3.0, jumpV: 3.4, sunEl: 13 * D2R, sunAz: 1.5, sunCol: [2.6, 2.5, 2.3], amb: [0.05, 0.052, 0.06], fog: [0, 0, 0], fogD: 0, tint: [0.62, 0.61, 0.6], steps: [0, 12, 20, 28], det: 0.3, grade: 'neutral', rock: 0x8a8782 },
};
export async function createTerrainScene(vt, id, tier) {
  const cfg = CFG[id], T = await loadTerrain(id), sun = dirOf(cfg.sunAz, cfg.sunEl), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, 0.1, 6000);
  const rgb = (a) => new THREE.Color(a[0], a[1], a[2]);
  const shade = { uSun: { value: sun }, uSunCol: { value: rgb(cfg.sunCol) }, uAmb: { value: rgb(cfg.amb) }, uFog: { value: rgb(cfg.fog) }, uTint: { value: rgb(cfg.tint) }, uFogD: { value: cfg.fogD }, uSteps: { value: cfg.steps[tier] }, uDet: { value: cfg.det }, uTime: { value: 0 } };
  const rings = createRings(T, shade, tier); scene.add(rings.group);
  const rocks = createRocks(T, new THREE.Color(cfg.rock), tier); scene.add(rocks.mesh);
  const light = new THREE.DirectionalLight(rgb(cfg.sunCol), 1); light.position.copy(sun).multiplyScalar(100); scene.add(light, light.target);
  light.color.copy(rgb(cfg.sunCol)).multiplyScalar(0.8); scene.add(new THREE.HemisphereLight(rgb(cfg.amb).multiplyScalar(id === 'sao-hoa' ? 1.4 : 1.6), rgb(cfg.amb).multiplyScalar(0.5), 1));
  const loadTex = (u) => new Promise((ok, no) => new THREE.TextureLoader().load(u, (t) => { t.colorSpace = THREE.SRGBColorSpace; ok(t); }, undefined, no));
  const mars = id === 'sao-hoa', sky = mars ? createMarsSky(sun, tier) : createMoonSky(vt, sun, loadTex); scene.add(sky.group);
  // Sao Hỏa: quỷ bụi trôi trên nền đất + hoàng hôn xanh (Mặt Trời hạ dần sau ~4 phút; ?hoanghon=1 vào thẳng hoàng hôn)
  const devil = mars ? createDevil(scene, T.heightAt, T.size, tier) : null, sunset0 = new URLSearchParams(location.search).has('hoanghon') ? 1 : 0, sunCol0 = rgb(cfg.sunCol), amb0 = rgb(cfg.amb); let age = 0;
  return {
    id, scene, camera: cam, cfg, size: T.size, heightAt: T.heightAt, spawn: T.spawn, grade: cfg.grade, limit: T.size / 2 - 120,
    label: { vi: mars ? 'Jezero, Sao Hỏa · HiRISE / NASA' : 'Biển Tĩnh Lặng, Mặt Trăng · LROC / NASA', en: mars ? 'Jezero Crater, Mars · HiRISE / NASA' : 'Mare Tranquillitatis, Moon · LROC / NASA' },
    update(dt, t, p) { shade.uTime.value = t;
      if (mars) { age += dt; const k = Math.max(sunset0, Math.min(1, age / 240)), el = cfg.sunEl + (4 * D2R - cfg.sunEl) * k; sun.copy(dirOf(cfg.sunAz, el)); sky.setSun(sun, k);
        shade.uSunCol.value.copy(sunCol0).multiplyScalar(1 - 0.5 * k); shade.uAmb.value.copy(amb0).multiplyScalar(1 - 0.45 * k).add(new THREE.Color(0, 0.02, 0.07).multiplyScalar(k)); light.color.copy(shade.uSunCol.value).multiplyScalar(0.8);
        devil.update(dt, t, p.x, p.z, p.yaw || 0); } rings.update(p.x, p.z); rocks.update(p.x, p.z); sky.update(cam, t, dt);
      light.position.copy(sun).multiplyScalar(100).add(cam.position); light.target.position.copy(cam.position); },
    setTier(n) { shade.uSteps.value = cfg.steps[n]; },
    dispose() { if (devil) devil.dispose(); rings.dispose(); rocks.dispose(); sky.dispose(); T.dispose(); scene.traverse((o) => { if (o.material && o.material.dispose && !o.isInstancedMesh) o.material.dispose(); }); },
  };
}
