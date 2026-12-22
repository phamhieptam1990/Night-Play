// Đèn của tàu ban đêm: chuỗi đèn boong (hạt sáng cộng dồn), đèn đỉnh cột, đèn mạn đỏ/xanh, đèn đuôi, vài PointLight ấm ~2400K nhấp nháy nhẹ.
import * as THREE from 'three';
import { halfBeam } from './tt-hull.js';
import { Y_BOAT, Y_B } from './tt-decks.js';
import { glowTexture } from './tt-tex.js';

const WARM = '#ff9a40';                                                          // ~2400K
export function buildLights(lit, q, pts) {
  const g = new THREE.Group(), glow = glowTexture(), pos = [];
  const row = (x0, x1, step, y, inset) => { for (let x = x0; x <= x1; x += step) [1, -1].forEach((sg) => pos.push(x, y, sg * (halfBeam(x) - inset))); };
  row(-52, 63, 3.2, Y_BOAT + 1.25, 0.95); row(-83, -52, 3.4, Y_B + 3.5, 0.6); row(66, 80, 3.4, Y_B + 3.5, 0.9);
  for (let z = -11; z <= 11; z += 2.2) pos.push(63.2, Y_BOAT + 1.2, z, -52.2, Y_BOAT + 1.2, z);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const pm = new THREE.PointsMaterial({ map: glow, color: WARM, size: q.mobile ? 2.6 : 2.2, sizeAttenuation: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  g.add(new THREE.Points(pg, pm)); lit.push({ fn: (w, f) => { pm.opacity = Math.min(1, w) * 0.95 * f; pm.visible = w > 0.01; } });
  const spr = (p, color, size, k) => {                                           // quầng sáng đơn lẻ (đèn cột, đèn mạn)
    const m = new THREE.SpriteMaterial({ map: glow, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false });
    const s = new THREE.Sprite(m); s.position.copy(p); s.scale.setScalar(size); g.add(s); lit.push({ fn: (w) => { m.opacity = Math.min(1, w * k); s.visible = w > 0.01; } });
  };
  spr(pts.fore.clone().setY(pts.fore.y - 0.6), '#fff4d8', 7, 1); spr(pts.nest.clone().setY(pts.nest.y + 0.9), '#fff4d8', 5, 0.9);
  spr(pts.main.clone().setY(pts.main.y - 0.4), '#fff4d8', 6, 1); spr(pts.flag, '#fff4d8', 5, 1);
  spr(new THREE.Vector3(66, Y_BOAT + 1.6, -14.4), '#ff3b2f', 5, 1); spr(new THREE.Vector3(66, Y_BOAT + 1.6, 14.4), '#3dff7a', 5, 1);
  const pl = [];
  [[38, 1], [38, -1], [-30, 1], [-30, -1]].slice(0, q.plights).forEach(([x, sg]) => {
    const p = new THREE.PointLight(WARM, 0, 85, 1.6); p.position.set(x, Y_BOAT + 3, sg * 19); g.add(p); pl.push(p);
  });
  lit.push({ fn: (w, f) => pl.forEach((p) => { p.intensity = w * f * 900; }) });
  // đèn cho mặt biển phản chiếu: dãy cửa sổ hai mạn
  const lamps = []; for (let x = -118; x <= 112; x += 10) [1, -1].forEach((sg) => lamps.push([x, 14, sg * (halfBeam(x) - 0.5), 1]));
  g.userData.lamps = lamps; return g;
}
