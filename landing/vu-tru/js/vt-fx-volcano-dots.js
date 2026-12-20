// Chấm đỏ phát sáng cho núi lửa trên địa cầu (Points cộng sáng, nhấp nháy nhẹ). Gắn vào nhóm earth nên xoay theo Trái Đất; chấm khuất sau Trái Đất tự bị che.
import { THREE, llToLocal } from './vt-fx-view.js';

const VS = `attribute float aSel; uniform float uPx, uT; varying float vSel, vP; void main(){ vSel = aSel; vP = 0.5 + 0.5 * sin(uT * 2.2 + position.x * 23.0 + position.z * 17.0);
  gl_PointSize = (11.0 + 7.0 * aSel + 3.0 * vP) * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FS = `varying float vSel, vP; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float core = smoothstep(0.42, 0.1, r), halo = exp(-r * r * 3.2);
  vec3 col = mix(vec3(1.0, 0.16, 0.05), vec3(1.0, 0.85, 0.55), core * (0.4 + 0.6 * vSel)); gl_FragColor = vec4(col * (core * 1.5 + halo * (0.7 + 0.4 * vP)), halo); }`;
export function createDots(earth, list) {
  const n = list.length, pos = new Float32Array(n * 3), sel = new Float32Array(n), dirs = list.map((v, i) => { const p = llToLocal(v.ll[0], v.ll[1], 1.006); pos.set([p.x, p.y, p.z], i * 3);
    return p.clone().normalize(); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSel', new THREE.BufferAttribute(sel, 1));
  const U = { uPx: { value: Math.min(devicePixelRatio || 1, 2) }, uT: { value: 0 } }, pts = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.frustumCulled = false; pts.renderOrder = 6; earth.add(pts);
  return {
    pts, tick(dt) { U.uT.value += dt; }, select(i) { sel.fill(0); if (i >= 0) sel[i] = 1; g.attributes.aSel.needsUpdate = true; },
    nearest(p, maxAng) { let b = -1, bd = Math.cos(maxAng); dirs.forEach((d, i) => { const c = d.dot(p); if (c > bd) { bd = c; b = i; } }); return b; },
    dispose() { g.dispose(); pts.material.dispose(); pts.removeFromParent(); }
  };
}
