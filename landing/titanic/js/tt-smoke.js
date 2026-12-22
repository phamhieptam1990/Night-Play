// Khói ống khói (ống 1-3; ống 4 giả): hạt vẽ hoàn toàn trên GPU, bay ra sau (-x) và lên, nở dần, mờ dần.
import * as THREE from 'three';
import { funnelTop } from './tt-rig.js';

export function buildSmoke(q) {
  const per = q.smoke, pos = [], seed = [];
  [0, 1, 2].forEach((i) => { const t = funnelTop(i); for (let k = 0; k < per; k++) { pos.push(t[0], t[1], t[2]); seed.push(k / per + Math.random() * 0.02); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
  const u = { uTime: { value: 0 }, uScale: { value: 600 }, uLife: { value: 9 }, uCol: { value: new THREE.Color('#2a2a2e') }, uGlow: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, fog: false,
    vertexShader: `attribute float aSeed; uniform float uTime, uScale, uLife; varying float vA; varying float vS;
void main(){ float t = fract(uTime / uLife + aSeed); float r = fract(aSeed * 91.7) - 0.5;
  vec3 p = position + vec3(-t * 70.0, 12.0 * (1.0 - exp(-t * 3.5)) + t * 3.0, sin(t * 7.0 + aSeed * 60.0) * (1.0 + t * 7.0) + r * 3.0 * t);
  vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
  float size = mix(4.0, 22.0, sqrt(t)); gl_PointSize = size * uScale / max(1.0, -mv.z);
  vA = pow(1.0 - t, 1.6) * smoothstep(0.0, 0.06, t) * 0.5; vS = t; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uGlow; varying float vA; varying float vS;
// ánh lửa lò hắt lên gốc khói ban đêm
void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c) * 2.0; float a = smoothstep(1.0, 0.25, d) * vA; if (a < 0.003) discard;
  vec3 col = uCol * (0.8 + 0.4 * vS) + vec3(1.0, 0.34, 0.1) * pow(1.0 - vS, 4.0) * uGlow * 0.9;
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false;
  return {
    object: pts, u,
    setLight(hemi, hI, sun, sI) {
      u.uCol.value.copy(hemi).multiplyScalar(0.28 * Math.min(1, hI)).add(sun.clone().multiplyScalar(0.12 * Math.min(1, sI / 2.6)));
      const c = u.uCol.value, l = (c.r + c.g + c.b) / 3; c.setRGB(l * 0.9 + c.r * 0.1, l * 0.9 + c.g * 0.1, l * 0.9 + c.b * 0.1).addScalar(0.012);
    },
    setSources(tops) {                                                           // đặt lại gốc khói theo đỉnh ống khói của mô hình thật
      const a = g.getAttribute('position'); [0, 1, 2].forEach((i) => { const t = tops[i]; for (let k = 0; k < per; k++) a.setXYZ(i * per + k, t[0], t[1] + 0.5, t[2]); }); a.needsUpdate = true;
    },
    setScale(h, fov) { u.uScale.value = h / (2 * Math.tan((fov * Math.PI) / 360)); }
  };
}
