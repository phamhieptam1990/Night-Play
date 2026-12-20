// Quỷ bụi (dust devil) Sao Hỏa: cột bụi xoáy hình phễu trôi chậm trên nền đất, thật trên Sao Hỏa (rover và vệ tinh đã chụp nhiều lần, cao tới vài km). Dựng bằng hạt, đặt lại khi đi xa.
import * as THREE from 'three';

const VS = `attribute vec4 aS; uniform vec3 uBase, uWind; uniform float uT, uH, uPx, uA; varying float vA;
void main(){ float h = aS.x, r = (0.5 + 11.0 * pow(h, 1.5)) * (0.55 + 0.9 * aS.y), ang = aS.z * 6.2832 + uT * (4.2 - 2.6 * h) * (0.8 + 0.4 * aS.w);
  vec3 p = uBase + vec3(cos(ang) * r, h * uH, sin(ang) * r) + uWind * (h * h * uH * 0.18); vec4 mv = viewMatrix * vec4(p, 1.0);
  vA = uA * (1.0 - smoothstep(0.55, 1.0, h)) * smoothstep(0.0, 0.04, h) * (0.35 + 0.65 * aS.w); gl_PointSize = min(90.0, uPx * (0.9 + 2.4 * aS.y + 3.5 * h) * 70.0 / max(1.0, -mv.z)); gl_Position = projectionMatrix * mv; }`;
const FS = 'varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float k = exp(-r * r * 1.8); if (k * vA < 0.01) discard; gl_FragColor = vec4(vec3(0.6, 0.4, 0.27), k * vA * 0.55); }';
export function createDevil(scene, heightAt, size, tier) {
  const n = tier >= 2 ? 2600 : tier >= 1 ? 1500 : 700, seed = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) seed[i] = Math.random();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aS', new THREE.BufferAttribute(seed, 4));
  const U = { uBase: { value: new THREE.Vector3() }, uWind: { value: new THREE.Vector3(1, 0, 0.3) }, uT: { value: 0 }, uH: { value: 70 }, uPx: { value: Math.min(devicePixelRatio || 1, 2) }, uA: { value: 1.7 } };
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U, transparent: true, depthWrite: false })); pts.frustumCulled = false; scene.add(pts);
  const pos = new THREE.Vector2(), vel = new THREE.Vector2(); let ready = false;
  const respawn = (px, pz, yaw) => { const a = yaw + (Math.random() - 0.5) * 1.6, d = 70 + Math.random() * 60; pos.set(px - Math.sin(a) * d, pz - Math.cos(a) * d); const w = Math.random() * 6.28; vel.set(Math.cos(w), Math.sin(w)).multiplyScalar(2.2 + Math.random() * 1.5); };
  return { points: pts, update(dt, t, px, pz, yaw) {
    const lim = size / 2 - 150; if (!ready) { respawn(px, pz, yaw || 0); ready = true; }
    pos.addScaledVector(vel, dt); vel.x += Math.sin(t * 0.3) * dt * 0.15; vel.y += Math.cos(t * 0.23) * dt * 0.15;
    if (Math.hypot(pos.x - px, pos.y - pz) > 260 || Math.abs(pos.x) > lim || Math.abs(pos.y) > lim) respawn(px, pz, yaw || 0);
    U.uBase.value.set(pos.x, heightAt(pos.x, pos.y) - 0.3, pos.y); U.uWind.value.set(vel.x, 0, vel.y).normalize().multiplyScalar(2); U.uT.value = t; },
  dispose() { g.dispose(); pts.material.dispose(); scene.remove(pts); } };
}
