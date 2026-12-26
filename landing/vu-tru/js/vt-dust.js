// Bụi mịn quanh máy quay (chỉ ở màn Hệ Mặt Trời): hạt đứng yên trong không gian, máy trôi thì hạt gần trượt nhanh hơn sao -> thấy chiều sâu.
import * as THREE from 'three';

const BOX = 36;
const VS = `uniform vec3 uCam; uniform float uPx; attribute float aS; varying float vA;
void main(){ vec3 rel = mod(position - uCam + ${BOX / 2}.0, ${BOX}.0) - ${BOX / 2}.0; vec4 mv = viewMatrix * vec4(uCam + rel, 1.0); float d = length(mv.xyz);
  vA = aS * 0.3 * smoothstep(1.5, 5.0, d) * (1.0 - smoothstep(${(BOX * 0.3).toFixed(1)}, ${BOX / 2}.0, d)); gl_PointSize = clamp(uPx * (9.0 + 14.0 * aS) / d, 1.0, 4.0 * uPx);
  gl_Position = projectionMatrix * mv; }`;
const FS = `varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float k = exp(-dot(d, d) * 14.0) - 0.03; if (k <= 0.0) discard;
  gl_FragColor = vec4(vec3(0.75, 0.82, 1.0) * k * vA, 1.0); }`;

export function createDust(n = 650) {
  let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pos = new Float32Array(n * 3), sz = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos.set([R() * BOX, R() * BOX, R() * BOX], i * 3); sz[i] = 0.25 + 0.75 * R() * R(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sz, 1));
  const uCam = { value: new THREE.Vector3() };
  const points = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { uCam, uPx: { value: Math.min(devicePixelRatio || 1, 2) } },
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  points.frustumCulled = false; points.visible = false; points.matrixAutoUpdate = false;
  return { points, update(camera) { uCam.value.copy(camera.position); } };
}
