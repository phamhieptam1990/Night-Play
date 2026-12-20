// Sao chổi bay qua Hệ Mặt Trời (mô phỏng): nhân + quầng hơi + đuôi bụi cong (vàng) + đuôi ion thẳng (xanh) luôn hướng ngược Mặt Trời; càng gần Mặt Trời đuôi càng dài và sáng.
// Quỹ đạo elip kiểu sao chổi chu kỳ dài (giải phương trình Kepler), đơn vị 1 = 1 AU. Không phải sao chổi cụ thể.
import { fx } from './vt-fx.js';
import { THREE, createStage, glowSprite } from './vt-fx-planet-kit.js';

const A = 5.2, E = 0.905, INC = 0.38, node = new THREE.Euler(INC, 0.6, 0);
const kepler = (M) => { let x = M + E * Math.sin(M); for (let i = 0; i < 7; i++) x -= (x - E * Math.sin(x) - M) / (1 - E * Math.cos(x)); return x; };
function orbitAt(M, out, vel) {
  const x = kepler(M), px = A * (Math.cos(x) - E), py = A * Math.sqrt(1 - E * E) * Math.sin(x), r = A * (1 - E * Math.cos(x)), dx = -A * Math.sin(x), dy = A * Math.sqrt(1 - E * E) * Math.cos(x);
  out.set(px, 0, py).applyEuler(node); vel.set(dx, 0, dy).applyEuler(node).normalize(); return r;
}
const TAIL_VS = `attribute vec4 aS; uniform vec3 uC, uAnti, uVel; uniform float uT, uL, uAct, uPx, uMode; varying float vA; varying float vH;
void main(){ float a = fract(aS.x + uT * (0.05 + 0.05 * aS.w)), s = a * a * 0.4 + a * 0.6; vec3 perp = normalize(cross(uAnti, uVel)); vec3 perp2 = normalize(cross(uAnti, perp));
  vec3 p; float spread;
  if (uMode < 0.5) { p = uC + uAnti * (s * uL * 1.7); spread = 0.015 + 0.05 * s * uL * 0.3; p += perp * (aS.y - 0.5) * spread * 1.0 + perp2 * (aS.z - 0.5) * spread; p += perp * sin(a * 9.0 + aS.w * 6.0 + uT) * 0.012 * s * uL; }
  else { float cur = a * a; p = uC + uAnti * (s * uL * 0.95) - uVel * (cur * uL * 0.55); spread = 0.04 + 0.5 * s * uL * 0.25; p += perp * (aS.y - 0.5) * spread * 1.8 + perp2 * (aS.z - 0.5) * spread * 0.9; }
  vA = uAct * (1.0 - a) * (0.35 + 0.65 * aS.w) * (uMode < 0.5 ? 1.0 : 0.8); vH = a; gl_PointSize = uPx * (0.8 + 1.6 * aS.w) * (1.0 + 0.6 * a); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const TAIL_FS = 'uniform vec3 uCol; varying float vA; varying float vH; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float k = exp(-r * r * 3.6); gl_FragColor = vec4(uCol * k * vA, k * vA); }';
let S = null;
function tail(mode, n, col, px) {
  const seed = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) seed[i] = Math.random(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aS', new THREE.BufferAttribute(seed, 4));
  const U = { uC: { value: new THREE.Vector3() }, uAnti: { value: new THREE.Vector3(1, 0, 0) }, uVel: { value: new THREE.Vector3(0, 0, 1) }, uT: { value: 0 }, uL: { value: 1 }, uAct: { value: 1 }, uPx: { value: px * Math.min(devicePixelRatio || 1, 2) }, uMode: { value: mode }, uCol: { value: new THREE.Color(col) } };
  const p = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: TAIL_VS, fragmentShader: TAIL_FS, uniforms: U, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); p.frustumCulled = false; return { p, U, g };
}
fx.register('sao-choi', {
  group: 'planet', real: false, title: { vi: 'Sao chổi bay qua', en: 'Comet flyby' },
  blurb: { vi: 'Khi lại gần Mặt Trời, băng trên nhân sao chổi bốc hơi thành quầng và hai đuôi: đuôi bụi cong màu vàng, đuôi ion thẳng màu xanh bị gió Mặt Trời thổi, luôn chỉ ngược hướng Mặt Trời. Đây là mô phỏng một sao chổi chu kỳ dài tiêu biểu, không phải sao chổi cụ thể.', en: 'Approaching the Sun, ice on a comet\'s nucleus boils off into a coma and two tails: a curved yellow dust tail and a straight blue ion tail blown by the solar wind, always pointing away from the Sun. A simulation of a typical long-period comet, not a specific one.' },
  async enter(ctx) {
    const stage = createStage(ctx, { fov: 42, dist: 3.4, minD: 0.4, maxD: 30, yaw: 0.9, pitch: 0.3, sun: [1, 0, 0], far: 1e4 });
    const sun = glowSprite(0xffe6a0, 1.3, 1), sun2 = glowSprite(0xffb050, 4.5, 0.35); stage.scene.add(sun, sun2);
    const pts = []; for (let i = 0; i <= 900; i++) { const M = i / 900 * 6.2832, v = new THREE.Vector3(), q = new THREE.Vector3(); orbitAt(M, v, q); pts.push(v.clone()); }
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x4a6a9a, transparent: true, opacity: 0.45 })); stage.scene.add(line);
    const earth = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 65 }, (_, i) => new THREE.Vector3(Math.cos(i / 64 * 6.2832), 0, Math.sin(i / 64 * 6.2832)))), new THREE.LineBasicMaterial({ color: 0x3f7fd0, transparent: true, opacity: 0.5 })); stage.scene.add(earth);
    const nuc = new THREE.Mesh(new THREE.IcosahedronGeometry(0.012, 1), new THREE.MeshBasicMaterial({ color: 0x8a8378 })), coma = glowSprite(0xaee0ff, 0.3, 0.8), ion = tail(0, 3200, 0x6fb4ff, 2.6), dust = tail(1, 3200, 0xffe0a0, 3.2);
    stage.scene.add(nuc, coma, ion.p, dust.p); S = { stage, nuc, coma, ion, dust, pos: new THREE.Vector3(), vel: new THREE.Vector3(), r: 1, geos: [line.geometry, earth.geometry, nuc.geometry] };
  },
  update(dt, t) {
    if (!S) return; if (S.t0 == null) S.t0 = t; const ph = (((t - S.t0) * 0.045) + 0.2) % 1, M = -1.5 + ph * 3.0, fade = Math.min(1, ph * 10, (1 - ph) * 10), r = orbitAt(M, S.pos, S.vel); S.r = r; const anti = S.pos.clone().normalize(), L = Math.min(5, 2.0 / (r * r + 0.22)), act = Math.min(1.3, 1.15 / (r * r + 0.5));
    for (const tl of [S.ion, S.dust]) { const U = tl.U; U.uC.value.copy(S.pos); U.uAnti.value.copy(anti); U.uVel.value.copy(S.vel); U.uT.value = t; U.uL.value = L; U.uAct.value = act * fade * (tl === S.ion ? 0.9 : 1.25); }
    S.nuc.position.copy(S.pos); S.coma.position.copy(S.pos); const cs = 0.1 + 0.35 * act; S.coma.scale.set(cs, cs, 1); S.coma.material.opacity = (0.25 + 0.6 * Math.min(1, act)) * fade;
    S.stage.center.copy(S.pos); S.stage.place(dt, t);
  },
  render() { return S ? S.stage.render() : false; },
  status() { if (!S) return ''; const r = S.r.toFixed(2), en = document.documentElement.lang === 'en'; return en ? 'Distance to the Sun ' + r + ' AU · tails always point away from the Sun · simulation' : 'Cách Mặt Trời ' + r + ' AU · đuôi luôn hướng ngược Mặt Trời · mô phỏng'; },
  exit() { if (!S) return; S.geos.forEach((g) => g.dispose()); S.ion.g.dispose(); S.dust.g.dispose(); S.stage.dispose(); S = null; }
});
