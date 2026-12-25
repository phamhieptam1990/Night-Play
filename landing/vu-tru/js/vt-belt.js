// Vành đai tiểu hành tinh: đá nhỏ nhiều cỡ + ít tảng lớn (khối + bóng do đèn Mặt Trời) + lớp bụi mỏng bắt nắng khi nhìn ngược sáng.
import * as THREE from 'three';
import { BELT } from './vt-bodies3d.js';
import { isPhone } from './vt-quality.js';

const TAU = Math.PI * 2;
// khối đá lồi lõm ít mặt (icosahedron bị đẩy đỉnh theo vị trí nên các mặt vẫn khít)
function lump(detail, k, o) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
    const d = 1 + k * (Math.sin(v.x * 4.1 + o) * Math.cos(v.y * 3.3 + o * 2) + 0.6 * Math.sin(v.z * 7.7 + v.x * 5.3 + o)); p.setXYZ(i, v.x * d, v.y * d, v.z * d); }
  g.computeVertexNormals(); return g;
}
const DUST_VS = `attribute float aS; uniform float uPx; varying float vA;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vec4 mv = viewMatrix * w; vec3 toSun = normalize(-w.xyz), toCam = normalize(cameraPosition - w.xyz);
  float fwd = pow(clamp(-dot(toSun, toCam), 0.0, 1.0), 5.0); float d = length(mv.xyz);
  vA = (0.035 + 0.32 * fwd) * aS * smoothstep(3.0, 14.0, d) * clamp(70.0 / d, 0.35, 1.0);
  gl_PointSize = clamp(uPx * (14.0 + 40.0 * aS) / d, 1.0, 26.0 * uPx); gl_Position = projectionMatrix * mv; }`;
const DUST_FS = `varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float k = exp(-dot(d, d) * 18.0) - 0.011; if (k <= 0.0) discard;
  gl_FragColor = vec4(vec3(1.0, 0.78, 0.55) * k * vA, 1.0); }`;

export function makeBelt() {
  const group = new THREE.Group(), uNear = { value: 0 };
  let seed = 5; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rad = () => BELT.rIn + (BELT.rOut - BELT.rIn) * (0.15 + 0.7 * R() + 0.15 * R());
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true });
  mat.onBeforeCompile = (sh) => { sh.uniforms.uNear = uNear;
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vBw;\nvoid main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vBw = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform float uNear; varying vec3 vBw;\nvoid main() {\n if (distance(vBw, cameraPosition) < max(uNear, 13.0)) discard;')
      .replace('#include <opaque_fragment>', `{ vec3 toSun = normalize(-vBw), toCam = normalize(cameraPosition - vBw); float fwd = clamp(-dot(toSun, toCam), 0.0, 1.0);
        outgoingLight += vec3(0.5, 0.34, 0.2) * fwd * fwd * (0.05 + 0.5 * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.0)); }
      #include <opaque_fragment>`); };
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), v = new THREE.Vector3(), col = new THREE.Color();
  const scatter = (geo, count, size, spread) => {
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    for (let i = 0; i < count; i++) {
      const a = R() * TAU, r = rad(), k = size();
      e.set(R() * 6, R() * 6, R() * 6); q.setFromEuler(e); s.set(k * (0.8 + R() * 0.6), k * (0.55 + R() * 0.5), k);
      v.set(Math.cos(a) * r, (R() - 0.5) * spread, -Math.sin(a) * r); mesh.setMatrixAt(i, m.compose(v, q, s));
      mesh.setColorAt(i, col.setHSL(0.06 + R() * 0.04, 0.08 + R() * 0.14, 0.05 + 0.17 * Math.pow(R(), 2)));
    }
    mesh.instanceMatrix.needsUpdate = true; group.add(mesh); return mesh;
  };
  const small = BELT.count + (isPhone() ? 0 : 900);
  scatter(lump(0, 0.38, 1.7), small, () => 0.022 + 0.07 * Math.pow(R(), 3), 0.7);
  scatter(lump(2, 0.26, 4.2), 70, () => 0.11 + 0.17 * Math.pow(R(), 2), 0.9);
  const n = isPhone() ? 700 : 1800, pos = new Float32Array(n * 3), sz = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = R() * TAU, r = rad() + (R() - 0.5) * 2.2; pos.set([Math.cos(a) * r, (R() - 0.5) * (R() * 1.3), -Math.sin(a) * r], i * 3); sz[i] = 0.25 + 0.75 * R(); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); dg.setAttribute('aS', new THREE.BufferAttribute(sz, 1));
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ vertexShader: DUST_VS, fragmentShader: DUST_FS, uniforms: { uPx: { value: Math.min(devicePixelRatio || 1, 2) } },
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  dust.frustumCulled = false; group.add(dust);
  group.userData.uNear = uNear; return group;
}
