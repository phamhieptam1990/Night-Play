/* Hiệu ứng khi giải xong: đèn nháy (2 nhịp sáng) + pháo giấy nhẹ bằng Points (≤160 hạt, ~2.2 s, rơi theo trọng lực, mờ dần).
 * Giảm chuyển động: không có hạt, chỉ một nhịp sáng rất nhẹ. API: RB.fx = { confetti(), flash() }. Tôn trọng RB.set 'fx' (mặc định bật). */
import * as THREE from 'three';
import { get } from './rb-set.js';

const COUNT = 160, LIFE = 2.2, PALETTE = ['#ff3b5c', '#ffd60a', '#30d158', '#0a84ff', '#ff9f0a', '#bf5af2', '#ffffff'];

export function createFx(scene) {
  let pts = null, vel = null, age = 0, off = null, flashT = -1;
  let base = 1;
  function flash() {
    if (flashT < 0) base = scene.renderer.toneMappingExposure;
    flashT = 0; scene.hold(900);
    if (!off) off = scene.addTicker((dt) => {
      if (flashT < 0) { off(); off = null; return false; }
      flashT += dt; const k = flashT / 0.9;
      if (k >= 1) { scene.renderer.toneMappingExposure = base; flashT = -1; return false; }
      const amp = scene.reduce ? 0.12 : 0.5, pulse = Math.max(0, Math.sin(k * Math.PI * 2)) * (1 - k);
      scene.renderer.toneMappingExposure = base + amp * pulse; return true;
    });
  }
  function confetti() {
    if (get('fx', true) === false) return; flash();
    if (scene.reduce) return;
    clear();
    const pos = new Float32Array(COUNT * 3), col = new Float32Array(COUNT * 3), c = new THREE.Color(); vel = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random();
      pos.set([Math.cos(a) * 0.4, 1.2, Math.sin(a) * 0.4], i * 3);
      vel.set([Math.cos(a) * (1 + r * 2.6), 3 + Math.random() * 3.6, Math.sin(a) * (1 + r * 2.6)], i * 3);
      c.set(PALETTE[i % PALETTE.length]); col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true });
    pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.scene.add(pts); age = 0;
    const off2 = scene.addTicker((dt) => {
      if (!pts) { off2(); return false; }
      age += dt; const p = pts.geometry.attributes.position.array;
      for (let i = 0; i < COUNT; i++) { const j = i * 3; vel[j + 1] -= 9 * dt; vel[j] *= 0.985; vel[j + 2] *= 0.985; p[j] += vel[j] * dt; p[j + 1] += vel[j + 1] * dt;
        p[j + 2] += vel[j + 2] * dt; }
      pts.geometry.attributes.position.needsUpdate = true; pts.material.opacity = Math.max(0, 1 - Math.pow(age / LIFE, 2));
      if (age >= LIFE) { clear(); off2(); return false; }
      return true;
    });
  }
  function clear() { if (pts) { scene.scene.remove(pts); pts.geometry.dispose(); pts.material.dispose(); pts = null; } }
  const api = { confetti, flash, clear };
  window.RB.fx = api; return api;
}
