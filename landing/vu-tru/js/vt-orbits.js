// Quỹ đạo: dải mảnh khử răng cưa trên màn hình, sáng ngay sau hành tinh rồi tan hẳn; mờ theo khoảng cách; rõ cả vòng khi người dùng đang chạm.
import * as THREE from 'three';

export const ORBIT_U = { uRes: { value: new THREE.Vector2(1280, 720) }, uTouch: { value: 0 } };
const TINT = { 'sao-thuy': 0xb9b2a8, 'sao-kim': 0xffd58a, 'trai-dat': 0x6fb2ff, 'sao-hoa': 0xff8a5c, 'sao-moc': 0xe8c39a, 'sao-tho': 0xf0d9a0,
  'sao-thien-vuong': 0x8fe6e2, 'sao-hai-vuong': 0x6f8cff, 'sao-diem-vuong': 0xc9b4a0 };
const VS = `attribute float aAng; attribute float aSide; uniform float uR, uAng, uTouch, uW; uniform vec2 uRes; varying float vA, vS, vH;
void main(){
  vec3 p = vec3(cos(aAng) * uR, 0.0, -sin(aAng) * uR), tg = vec3(-sin(aAng), 0.0, -cos(aAng));
  vec4 mv = modelViewMatrix * vec4(p, 1.0); vec4 c = projectionMatrix * mv, n = projectionMatrix * modelViewMatrix * vec4(p + tg * 0.01, 1.0);
  float d = mod(uAng - aAng, 6.2831853), tail = d < 2.1 ? pow(1.0 - d / 2.1, 2.4) : 0.0;
  float dist = length(mv.xyz), fade = clamp(55.0 / dist, 0.3, 1.0) * smoothstep(2.0, 14.0, dist);
  vA = (tail * 0.55 + 0.012 + uTouch * 0.13) * fade; vH = tail * tail;
  float w = uW * (0.55 + 0.75 * tail + 0.3 * uTouch);
  if (c.w > 0.05 && n.w > 0.05) { vec2 dir = normalize((n.xy / n.w - c.xy / c.w) * uRes); c.xy += vec2(-dir.y, dir.x) * aSide * (w + 1.0) / uRes * c.w; }
  vS = aSide * (w + 1.0) / max(w, 0.4); gl_Position = c;
}`;
const FS = `uniform vec3 uCol; uniform float uVis; varying float vA, vS, vH;
void main(){ float edge = 1.0 - smoothstep(0.25, 1.15, abs(vS)); gl_FragColor = vec4(mix(uCol, vec3(1.0), vH * 0.45) * vA * edge * uVis, 1.0); }`;

let geo = null;
function ribbon(n = 360) {
  const ang = new Float32Array((n + 1) * 2), side = new Float32Array((n + 1) * 2), idx = [];
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; ang.set([a, a], i * 2); side.set([-1, 1], i * 2);
    if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3));
  g.setAttribute('aAng', new THREE.BufferAttribute(ang, 1)); g.setAttribute('aSide', new THREE.BufferAttribute(side, 1)); g.setIndex(idx); return g;
}
export function makeOrbit(r, id) {
  geo = geo || ribbon();
  const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { ...ORBIT_U, uR: { value: r }, uAng: { value: 0 }, uW: { value: 1.3 }, uVis: { value: 1 }, uCol: { value: new THREE.Color(TINT[id] || 0x9aa6c0) } } });
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; return mesh;
}
