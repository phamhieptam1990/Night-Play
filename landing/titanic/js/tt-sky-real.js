// Sao thật + hành tinh đêm 14-15/4/1912 (xem tt-sky-calc.js) vẽ chồng lên vòm trời của tt-sky.js: ~55 sao sáng đặt đúng vị trí và xoay theo giờ, 4 hành tinh sáng.
// Chỉ hiện ở chế độ Đêm định mệnh; sao ngẫu nhiên nền của tt-sky.js vẫn còn (chỉ là nền, không phải chòm sao thật). Dải Ngân Hà dùng ảnh Vũ Trụ, KHÔNG khớp hướng thật.
import * as THREE from 'three';
import { STARS, PLANETS, utcOf, horizon, toShip, loadAstro, bodyHz } from './tt-sky-calc.js';

const R = 2750, v = [0, 0, 0];
export function createRealSky(scene) {
  const n = STARS.length + PLANETS.length, pos = new Float32Array(n * 3), mag = new Float32Array(n), g = new THREE.BufferGeometry();
  STARS.forEach((s, i) => { mag[i] = Math.min(1, Math.max(0.15, (3.2 - s[3]) / 4.4)); }); PLANETS.forEach((p, i) => { mag[STARS.length + i] = Math.min(1, (3.2 - p[1]) / 4.4) + 0.1; });
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aMag', new THREE.BufferAttribute(mag, 1));
  const u = { uOp: { value: 0 }, uPx: { value: 1 } };
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: 'attribute float aMag; uniform float uPx; varying float vB; '
      + 'void main(){ vB = 0.35 + 1.3 * aMag; gl_PointSize = (2.2 + 5.2 * aMag) * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uOp; varying float vB; '
      + 'void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); a *= a; gl_FragColor = vec4(vec3(0.9, 0.94, 1.0) * vB * uOp * a, 1.0); }' }));
  pts.frustumCulled = false; pts.renderOrder = -1; pts.visible = false; scene.add(pts);
  let A = null, lastT = -1e9, on = false; loadAstro().then((a) => { A = a; lastT = -1e9; });
  return {
    update(T, vis = 1) {                                                                  // vis: 0..1 độ đậm (mờ dần khi rạng sáng)
      u.uOp.value = vis; pts.visible = on && vis > 0.01; if (!pts.visible || Math.abs(T - lastT) < 0.4) return; lastT = T; const d = utcOf(T);
      STARS.forEach((s, i) => { const h = horizon(s[1], s[2], d); toShip(Math.max(h.alt, -2), h.az, v); pos.set([v[0] * R, v[1] * R, v[2] * R], i * 3); if (h.alt < -1) pos.set([0,
        -5000, 0], i * 3); });
      PLANETS.forEach(([nm], i) => { const k = (STARS.length + i) * 3; if (!A) { pos.set([0, -5000, 0], k); return; } const h = bodyHz(A, nm, d); if (h.alt < -1) { pos.set([0,
        -5000, 0], k); return; } toShip(h.alt, h.az, v); pos.set([v[0] * R, v[1] * R, v[2] * R], k); });
      g.attributes.position.needsUpdate = true;
    },
    show(f) { on = f; pts.visible = f; lastT = -1e9; }, setPx(k) { u.uPx.value = k; }, dispose() { scene.remove(pts); g.dispose(); }
  };
}
