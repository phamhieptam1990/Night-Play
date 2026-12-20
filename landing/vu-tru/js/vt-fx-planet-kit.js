// Bộ dựng chung cho hiện tượng hành tinh (FX6c): sân khấu (cảnh + sao + xoay-zoom), cầu có ánh sáng + khối GLSL chèn thêm, hạt bắn đạn đạo (núi lửa Io / vòi Enceladus), quầng sáng.
import { THREE, createView, bindOrbit, orbitPlace, loadTex } from './vt-fx-view.js';
import { createStars } from './vt-fx-stars.js';
export { THREE, loadTex };

export const NOISE3 = `float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float f3(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n3(p); p *= 2.07; a *= 0.5; } return s; }`;

// sân khấu: cảnh riêng + máy quay quanh tâm + bầu sao thật; sun = hướng tới Mặt Trời (hệ cảnh)
export function createStage(ctx, o = {}) {
  const view = createView(ctx, o.fov || 40, o.near || 0.02, o.far || 4e5), stars = createStars({ milky: !!o.milky }); view.scene.add(stars.group); stars.setBright(1);
  const st = { yaw: o.yaw ?? 0.6, pitch: o.pitch ?? 0.25, dist: o.dist || 3.2, minD: o.minD || 1.4, maxD: o.maxD || 12, user: false }, off = bindOrbit(ctx.canvas, st);
  if (ctx.R.size.w / ctx.R.size.h < 0.9 && !o.fixed) { st.dist *= 1.5; st.maxD *= 1.5; } // màn dọc: lùi ra để vật thể vừa bề ngang
  const sun = new THREE.Vector3(...(o.sun || [1, 0.25, 0.45])).normalize(), center = new THREE.Vector3(...(o.center || [0, 0, 0]));
  return { view, st, sun, center, stars, scene: view.scene, camera: view.camera,
    place(dt, t) { if (!st.user && o.spin) st.yaw += dt * o.spin; stars.tick(t || 0); orbitPlace(view.camera, st, center); },
    render: () => view.render(), dispose() { off(); view.dispose(); } };
}

const VS = 'varying vec2 vUv; varying vec3 vN, vP, vL; void main(){ vUv = uv; vL = normalize(position); vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
// extra: đoạn GLSL sửa `col` (màu nền), `lam` (độ sáng khuếch tán), dùng vUv, vL (hướng cục bộ), N, uT; uniforms: khai báo thêm
export function litSphere(radius, tex, { extra = '', decl = '', uniforms = {}, rim = [0.4, 0.6, 1.0], rimK = 0.6, amb = 0.03, seg = 96, base = 'vec3(0.7)' } = {}) {
  const U = { uMap: { value: tex || null }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uT: { value: 0 }, ...uniforms };
  const fs = `uniform sampler2D uMap; uniform vec3 uSun; uniform float uT; ${decl}
varying vec2 vUv; varying vec3 vN, vP, vL; ${NOISE3}
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vP); float lam = max(dot(N, uSun), 0.0); vec3 col = ${tex ? 'texture2D(uMap, vUv).rgb' : base};
  ${extra}
  float lim = pow(1.0 - max(dot(N, V), 0.0), 3.0); col = col * (lam * 1.15 + ${amb.toFixed(3)}) + vec3(${rim.join(',')}) * lim * (0.08 + lam) * ${rimK.toFixed(2)}; gl_FragColor = vec4(col, 1.0); }`;
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, seg, seg * 2 / 3 | 0), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: U }));
  return { mesh: m, U, dispose() { m.geometry.dispose(); m.material.dispose(); } };
}
// quầng sáng mềm (billboard bằng Sprite): màu, kích thước, độ sáng
let glowTex = null;
export function glowSprite(color = 0xffffff, size = 1, op = 1) {
  if (!glowTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.45)'); r.addColorStop(0.6, 'rgba(255,255,255,.08)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); glowTex = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); return s;
}
// hạt bắn đạn đạo từ một miệng phun trên mặt cầu (toạ độ cục bộ của vật chủ): tất cả tính trong vertex shader theo thời gian => không tốn CPU.
// o: { vent: Vector3 (đơn vị cục bộ, trên mặt cầu bán kính 1), height: độ cao đỉnh theo bán kính, spread: góc mở (rad), ring: 0..1 dồn hạt ra rìa tán (ô), n, life (s), color, size, tail }
export function plume(o) {
  const n = o.n || 900, vent = o.vent.clone().normalize(), up = vent.clone(), t1 = new THREE.Vector3(0, 1, 0).cross(up); if (t1.lengthSq() < 1e-4) t1.set(1, 0, 0); t1.normalize(); const t2 = up.clone().cross(t1);
  const seed = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const r = Math.random(); seed.set([Math.random(), Math.random() * 6.2832, o.ring ? Math.pow(r, 0.45 - 0.3 * o.ring) : r, Math.random()], i * 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aS', new THREE.BufferAttribute(seed, 4));
  const U = { uT: { value: 0 }, uUp: { value: up }, uT1: { value: t1 }, uT2: { value: t2 }, uV: { value: vent.clone() }, uH: { value: o.height }, uSpread: { value: o.spread }, uLife: { value: o.life || 3 }, uCol: { value: new THREE.Color(o.color || 0xffffff) },
    uSize: { value: (o.size || 6) * Math.min(devicePixelRatio || 1, 2) }, uAmp: { value: o.amp == null ? 1 : o.amp }, uEsc: { value: o.escape || 0 } };
  const vs = `attribute vec4 aS; uniform float uT, uH, uSpread, uLife, uSize, uAmp, uEsc; uniform vec3 uUp, uT1, uT2, uV; varying float vA;
  void main(){ float ph = fract(uT / uLife + aS.x), tt = ph * uLife; float ang = aS.z * uSpread, sp = sin(ang), cs = cos(ang);
    float g = 1.0, v0 = sqrt(2.0 * g * uH) / max(cs, 0.35) * (0.82 + 0.18 * aS.w), tl = uLife * 0.5; float k = tt / tl;  // k=1 ở đỉnh
    float vv = v0 * cs * (1.0 + uEsc * 0.6), hh = v0 * sp * (1.0 + 0.2 * uEsc);
    float t = k * (v0 * cs) / g; float y = vv * t - 0.5 * g * t * t; float x = hh * t; y = mix(y, vv * t * 0.6, uEsc * smoothstep(0.5, 1.0, k));
    vec3 dir = cos(aS.y) * uT1 + sin(aS.y) * uT2; vec3 p = uV * 1.001 + uUp * max(y, 0.0) + dir * x; float alive = (y < -0.0005 && uEsc < 0.5) ? 0.0 : 1.0;
    vA = alive * uAmp * smoothstep(0.0, 0.04, ph) * (1.0 - smoothstep(0.75, 1.0, ph)) * (0.55 + 0.45 * aS.w);
    gl_PointSize = uSize * (0.5 + 0.8 * aS.w) * (0.6 + 0.6 * (1.0 - ph)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
  const fs = 'uniform vec3 uCol; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float k = exp(-r * r * 4.0); if (k * vA < 0.01) discard; gl_FragColor = vec4(uCol * k * vA, k * vA); }';
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: U, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); pts.frustumCulled = false;
  return { points: pts, U, update(t) { U.uT.value = t; }, dispose() { g.dispose(); pts.material.dispose(); } };
}
export const llv = (lat, lon, out = new THREE.Vector3()) => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return out.set(Math.cos(a) * Math.cos(b), Math.sin(a), -Math.cos(a) * Math.sin(b)); };
