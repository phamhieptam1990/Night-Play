// Hiệu ứng quanh tảng băng và đêm không trăng: vệt xanh phần chìm dưới nước, bọt chân băng, sương băng mỏng, dải sương chân trời.
import * as THREE from 'three';
import { NOISE } from './tt-glsl.js';

const FLAT = `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
function disc(T, rx, rz, frag, add) {
  const u = { uTime: { value: 0 }, uI: { value: 1 } };
  const m = new T.Mesh(new T.CircleGeometry(1, 56), new T.ShaderMaterial({
    uniforms: u, defines: { OCT: 3 }, transparent: true, depthWrite: false, fog: false, blending: add ? T.AdditiveBlending : T.NormalBlending,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: FLAT, fragmentShader: NOISE + frag
  }));
  m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.position.y = 0.09; m.renderOrder = 2; return { mesh: m, u };
}
// phần chìm: vệt xanh ngọc mờ rộng hơn phần nổi, sáng dần về tâm, nhiễu như băng dưới nước
export const waterGlow = (T, rx, rz) => disc(T, rx, rz, `uniform float uTime, uI; varying vec2 vP;
void main(){ float r = length(vP); float n = fbm(vP * 3.0 + vec2(uTime * 0.05, 0.0));
  float a = smoothstep(1.0, 0.1, r + 0.34 * (n - 0.45)); float core = smoothstep(0.7, 0.0, r + 0.2 * n);
  vec3 c = mix(vec3(0.05, 0.36, 0.5), vec3(0.3, 0.8, 0.88), core);
  gl_FragColor = vec4(c * (0.3 + 1.2 * a) * uI, a * 0.7 * uI);
  #include <colorspace_fragment>
}`, true);
// bọt trắng mỏng ở mép nước quanh chân băng
export const waterlineFoam = (T, rx, rz) => disc(T, rx, rz, `uniform float uTime, uI; varying vec2 vP;
void main(){ float r = length(vP); float n = fbm(vP * 6.0 + uTime * 0.08);
  float ring = smoothstep(0.62, 0.86, r + 0.2 * (n - 0.5)) * (1.0 - smoothstep(0.9, 1.0, r));
  gl_FragColor = vec4(vec3(0.75, 0.88, 0.95) * uI, ring * 0.5 * uI);
  #include <colorspace_fragment>
}`, false);

// sương băng mỏng sát mặt nước: các hạt mềm lớn (vẽ tròn bằng shader) trôi rất chậm
export function iceMist(T, n = 46, radius = 380) {
  const pos = new Float32Array(n * 3), sd = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * radius;
    pos.set([Math.cos(a) * r, 1.5 + Math.random() * 9, Math.sin(a) * r], i * 3); sd[i] = Math.random(); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new T.BufferAttribute(sd, 1));
  const u = { uScale: { value: 600 }, uCol: { value: new T.Color('#8fb0d4') }, uA: { value: 0.1 } };
  const m = new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, fog: false,
    vertexShader: ['attribute float aSeed; uniform float uScale; varying float vS;',
      'void main(){ vS = aSeed; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;',
      '  gl_PointSize = min(300.0, (70.0 + 90.0 * aSeed) * uScale / max(1.0, -mv.z)); }'].join('\n'),
    fragmentShader: ['uniform vec3 uCol; uniform float uA; varying float vS;',
      'void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); a *= a * uA * (0.6 + 0.4 * vS);',
      '  if (a < 0.002) discard; gl_FragColor = vec4(uCol, a);', '#include <colorspace_fragment>', '}'].join('\n')
  });
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 3;
  return { object: pts, setScale(h, fov) { u.uScale.value = h / (2 * Math.tan((fov * Math.PI) / 360)); }, tick(time) { pts.rotation.y = time * 0.004; } };
}
// dải sương ở chân trời: trong suốt dần theo độ cao, nối biển với trời thành một đường chân trời mềm
export function horizonHaze(T, color = '#1a2f58') {
  const u = { uCol: { value: new T.Color(color) }, uK: { value: 1 } };
  const m = new T.Mesh(new T.CylinderGeometry(2600, 2600, 170, 48, 1, true), new T.ShaderMaterial({
    uniforms: u, side: T.BackSide, transparent: true, depthWrite: false, fog: false,
    vertexShader: 'varying float vY; void main(){ vY = position.y / 85.0 * 0.5 + 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: ['uniform vec3 uCol; uniform float uK; varying float vY;',
      'void main(){ float a = pow(max(1.0 - vY, 0.0), 2.2) * 0.7 * uK + exp(-pow((vY - 0.02) * 40.0, 2.0)) * 0.15 * uK;',
      '  gl_FragColor = vec4(uCol, a);', '#include <colorspace_fragment>', '}'].join('\n')
  }));
  m.position.y = 85; m.renderOrder = -1; return { object: m, u };
}
