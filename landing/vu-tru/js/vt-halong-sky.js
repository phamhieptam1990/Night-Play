// Giờ + bầu trời Hạ Long: tính độ cao Mặt Trời theo giờ Việt Nam (?gio=17.5 để ép), bảng màu theo độ cao, vòm trời có mây nhuộm nắng. Trả về uniform dùng chung cho trời/nước/đá.
import * as THREE from 'three';
import { DOME_VS, HL_SKY_FS } from './shaders/vt-halong-glsl.js';

export const vnHour = () => { const q = new URLSearchParams(location.search).get('gio'); if (q != null && q !== '' && !isNaN(+q)) return +q; const d = new Date(); return ((d.getUTCHours() + 7) % 24) + d.getUTCMinutes() / 60; };
export const sunElevation = (h) => (h >= 5.8 && h <= 18.2 ? 64 * Math.sin(Math.PI * (h - 5.8) / 12.4) : -2); // đêm: giữ khung "chạng vạng" để vẫn thấy cảnh
const C = (r, g, b) => new THREE.Color(r, g, b).convertSRGBToLinear();
// độ cao (độ) -> màu chân trời, thiên đỉnh, quầng Mặt Trời, sương, ánh nắng, môi trường trời/dưới
const KEYS = [
  { el: -2, hor: C(0.78, 0.42, 0.46), zen: C(0.13, 0.17, 0.36), glow: C(0.62, 0.28, 0.2), fog: C(0.5, 0.34, 0.42), sun: C(0.9, 0.42, 0.3), amb: 0.22, fogD: 0.0006 },
  { el: 3, hor: C(1, 0.55, 0.3), zen: C(0.2, 0.3, 0.55), glow: C(1, 0.5, 0.2), fog: C(0.95, 0.6, 0.44), sun: C(1, 0.55, 0.28), amb: 0.38, fogD: 0.00062 },
  { el: 12, hor: C(1, 0.74, 0.5), zen: C(0.22, 0.4, 0.68), glow: C(1, 0.66, 0.34), fog: C(0.96, 0.78, 0.62), sun: C(1, 0.74, 0.46), amb: 0.5, fogD: 0.0006 },
  { el: 30, hor: C(0.82, 0.9, 0.96), zen: C(0.16, 0.42, 0.78), glow: C(1, 0.9, 0.7), fog: C(0.78, 0.88, 0.94), sun: C(1, 0.93, 0.8), amb: 0.65, fogD: 0.00055 },
  { el: 64, hor: C(0.76, 0.88, 0.96), zen: C(0.1, 0.38, 0.82), glow: C(1, 0.96, 0.85), fog: C(0.74, 0.86, 0.94), sun: C(1, 0.97, 0.9), amb: 0.75, fogD: 0.0005 },
];
export function palette(el) {
  let i = 0; while (i < KEYS.length - 2 && el > KEYS[i + 1].el) i++; const a = KEYS[i], b = KEYS[i + 1], k = Math.min(1, Math.max(0, (el - a.el) / (b.el - a.el))), L = (x, y) => x.clone().lerp(y, k);
  return { hor: L(a.hor, b.hor), zen: L(a.zen, b.zen), glow: L(a.glow, b.glow), fog: L(a.fog, b.fog), sun: L(a.sun, b.sun), amb: a.amb + (b.amb - a.amb) * k, fogD: a.fogD + (b.fogD - a.fogD) * k };
}
export function createHalongSky(hour, azimuth) {
  const el = sunElevation(hour), P = palette(el), e = el * Math.PI / 180, sun = new THREE.Vector3(Math.sin(azimuth) * Math.cos(e), Math.sin(Math.max(e, 0.012)), -Math.cos(azimuth) * Math.cos(e)).normalize();
  const u = { uSun: { value: sun }, uHor: { value: P.hor }, uZen: { value: P.zen }, uGlow: { value: P.glow }, uTime: { value: 0 }, uOver: { value: 0 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), new THREE.ShaderMaterial({ vertexShader: DOME_VS, fragmentShader: HL_SKY_FS, uniforms: u, side: THREE.BackSide, depthWrite: false, depthTest: false })); dome.renderOrder = -50; dome.frustumCulled = false;
  const lit = { uSun: u.uSun, uHor: u.uHor, uSunCol: { value: P.sun.clone().lerp(new THREE.Color(1, 0.88, 0.74), 0.35).multiplyScalar(3.0 * Math.min(1, 0.35 + el / 14)) }, uAmbSky: { value: P.zen.clone().lerp(P.hor, 0.35).multiplyScalar(P.amb * 4.2) }, uAmbGnd: { value: P.hor.clone().multiplyScalar(P.amb * 2.2).add(new THREE.Color(0.02, 0.07, 0.06)) }, uFog: { value: P.fog }, uFogD: { value: P.fogD }, uClip: { value: 0 } };
  // thời tiết thật u ám/mưa/sương (0..1): mây phủ xám, tắt đĩa Mặt Trời, giảm nắng, sương xám — gọi lại mỗi khung với giá trị làm mượt
  const B = { hor: P.hor.clone(), zen: P.zen.clone(), glow: P.glow.clone(), fog: P.fog.clone(), sun: lit.uSunCol.value.clone(), as: lit.uAmbSky.value.clone(), ag: lit.uAmbGnd.value.clone() }, grey = (c, k) => { const l = (c.r * 0.3 + c.g * 0.59 + c.b * 0.11) * k; return new THREE.Color(l, l * 1.02, l * 1.06); };
  function setOvercast(o) {
    if (Math.abs(o - u.uOver.value) < 0.002) return; u.uOver.value = o;
    P.hor.copy(B.hor).lerp(grey(B.hor, 0.8), o * 0.85); P.zen.copy(B.zen).lerp(grey(B.zen, 1.5), o * 0.8); P.glow.copy(B.glow).multiplyScalar(1 - o * 0.92);
    P.fog.copy(B.fog).lerp(grey(B.fog, 0.85), o * 0.8); lit.uSunCol.value.copy(B.sun).multiplyScalar(1 - o * 0.78); lit.uAmbSky.value.copy(B.as).lerp(grey(B.as, 1), o * 0.7); lit.uAmbGnd.value.copy(B.ag).lerp(grey(B.ag, 1), o * 0.4);
  }
  return { dome, sunDir: sun, el, hour, palette: P, sky: u, lit, setOvercast, dispose() { dome.geometry.dispose(); dome.material.dispose(); } };
}
