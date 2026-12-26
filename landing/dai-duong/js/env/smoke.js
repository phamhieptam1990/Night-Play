// Khói đen thuỷ nhiệt: cột cụm khói cuộn đặc ở miệng rồi loãng dần, mép phía đèn hơi sáng; sau miệng có quầng tán xạ mờ để khói đen nổi hình.
import { NOISE, WATER, LAMP } from '../look/glsl.js';

const VS = `attribute vec4 aP; uniform float uH; varying vec4 vP; varying vec3 vWp; varying float vLit;
${LAMP}
void main(){
  vec4 w = modelMatrix * vec4(position, 1.), mv = viewMatrix * w;
  vP = aP; vWp = w.xyz; vLit = uDdLamp > 0. ? ddLampAt(w.xyz) : 0.;
  gl_PointSize = min(aP.x * projectionMatrix[1][1] * uH * .5 / max(-mv.z, .5), 480.); gl_Position = projectionMatrix * mv;
}`;
const FS = `varying vec4 vP; varying vec3 vWp; varying float vLit;
${NOISE}${WATER}
void main(){
  vec2 c = gl_PointCoord * 2. - 1.; float s = vP.w * 17.;
  float n = ddNoise(c * 2.2 + s) * .55 + ddNoise(c * 5. - s + vP.z * 3.) * .3 + ddNoise(c * 11. + vP.z * 5.) * .15;
  float r = length(c) + (.5 - n) * 1.1;
  float a = smoothstep(1., .45, r) * smoothstep(1., .7, length(c)) * vP.y;
  if (a < .006) discard;
  float side = smoothstep(.1, .95, dot(c, normalize(vec2(.35, .9))) * .7 + r * .45) * smoothstep(.35, .8, n);
  vec3 col = mix(vec3(.0012, .0014, .0018), vec3(.075, .082, .094) * (.4 + vLit * 1.4), side * (.35 + vP.z * .65));
  gl_FragColor = vec4(ddThrough(col, vWp, cameraPosition), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const GLOW_FS = `varying vec4 vP; varying vec3 vWp; varying float vLit;
void main(){
  float r = length(gl_PointCoord * 2. - 1.), a = pow(max(1. - r, 0.), 2.);
  gl_FragColor = vec4(vec3(.02, .034, .05) * a * vP.y, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createSmoke(THREE, patch, vents, per) {
  const uH = { value: 800 }, U = patch.uniforms, size = new THREE.Vector2();
  const cloud = (n, fs, blending) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aP', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: { ...U, uH }, transparent: true, depthWrite: false, blending });
    const p = new THREE.Points(g, m); p.frustumCulled = false;
    p.onBeforeRender = (r) => { r.getDrawingBufferSize(size); const t = r.getRenderTarget(); uH.value = t ? t.height : size.y; };
    return p;
  };
  const smoke = cloud(vents.length * per, FS, THREE.NormalBlending), glow = cloud(vents.length, GLOW_FS, THREE.AdditiveBlending);
  vents.forEach((v, i) => { glow.geometry.attributes.position.setXYZ(i, v.x, v.y + 0.7, v.z - 0.9); glow.geometry.attributes.aP.setXYZW(i, 3.6 + v.s * 0.35, 1, 0, 0); });
  glow.renderOrder = 1; smoke.renderOrder = 2;
  const group = new THREE.Group(); group.add(glow, smoke);
  const pos = smoke.geometry.attributes.position, aP = smoke.geometry.attributes.aP;
  let t = 0;
  function update(dt) {
    t += dt;
    for (let i = 0; i < pos.count; i++) {
      const k = Math.floor(i / per), v = vents[k], a = ((i % per) / per + t * 0.055 + k * 0.37) % 1, seed = (i * 0.6180339) % 1;
      const rise = Math.pow(a, 0.82) * (3.2 + v.s * 0.8), w = 0.05 + a * 0.75;
      pos.setXYZ(i, v.x + Math.sin(seed * 40 + t * 0.6 + rise * 1.3) * w * 0.55 + a * a * 1.7, v.y + rise, v.z + Math.cos(seed * 23 + t * 0.45 + rise) * w * 0.4);
      aP.setXYZW(i, 0.42 + a * 2.3 + v.s * 0.035 + seed * 0.2, Math.min(1, a * 30 + 0.55) * Math.pow(1 - a, 1.5) * 0.93, a, seed);
    }
    pos.needsUpdate = true; aP.needsUpdate = true;
  }
  update(0);
  return { points: group, update };
}
