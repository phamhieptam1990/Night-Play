/* Chất liệu đêm: ánh trăng xanh + tối đa 3 đèn ấm mỗi tầng, ánh sáng LAN dần từ bóng đèn ra phòng. */
import * as THREE from "/vu-tru/lib/three.module.min.js";

const vert = `
attribute float glow; attribute vec3 color;
uniform vec3 uOrigin;
varying vec3 vC; varying vec3 vN; varying vec3 vP; varying float vG;
void main(){
  vec3 p = position, n = normal; vec3 c = color;
  #ifdef USE_INSTANCING
    p = (instanceMatrix * vec4(p, 1.0)).xyz; n = mat3(instanceMatrix) * n;
  #endif
  #ifdef USE_INSTANCING_COLOR
    c *= instanceColor;
  #endif
  vec4 w = modelMatrix * vec4(p, 1.0);
  vC = c; vG = glow; vP = w.xyz - uOrigin; vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const frag = `
precision mediump float;
uniform vec3 uAmb; uniform vec3 uSun; uniform vec3 uPos[3]; uniform vec3 uCol[3]; uniform float uPow[3]; uniform float uRad[3];
uniform float uDim;
varying vec3 vC; varying vec3 vN; varying vec3 vP; varying float vG;
void main(){
  vec3 n = normalize(vN);
  vec3 light = uAmb * (0.82 + 0.3 * n.y) + uSun * max(dot(n, vec3(0.42,0.55,0.72)), 0.0);
  float lit = 0.0;
  for (int i = 0; i < 3; i++) {
    vec3 d = uPos[i] - vP; float L = length(d);
    float a = uPow[i] * (1.0 - smoothstep(uRad[i] - 1.4, uRad[i], L)) / (1.0 + L * L * 0.11);
    light += uCol[i] * a * max(dot(n, d / max(L, 0.001)) * 0.62 + 0.38, 0.0);
    lit += a;
  }
  vec3 c = vC * light;
  c = mix(c, vC * 1.15, vG);
  c = c / (1.0 + c * 0.22) * 1.18;
  c += vec3(0.012,0.018,0.045) * (1.0 - min(lit, 1.0));
  gl_FragColor = vec4(c * uDim, 1.0);
}`;

export function nightMaterial() {
  const v = () => [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  return new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    uniforms: {
      uOrigin: { value: new THREE.Vector3() },
      uAmb: { value: new THREE.Color(0.25, 0.29, 0.52) },
      uSun: { value: new THREE.Color(0.13, 0.19, 0.36) },
      uPos: { value: v() },
      uCol: { value: v() },
      uPow: { value: [0, 0, 0] },
      uRad: { value: [0, 0, 0] },
      uDim: { value: 1 },
    },
  });
}

/* Bộ đèn của một tầng: set(i, bật) thì sáng lan dần, tắt thì tàn nhanh. */
export class Lamps {
  constructor(material) { this.m = material; this.on = [0, 0, 0]; this.max = [1.5, 1.5, 1.5]; }
  place(i, x, y, z, color, max = 1.6) {
    const u = this.m.uniforms;
    u.uPos.value[i].set(x, y, z);
    const c = new THREE.Color(color);
    u.uCol.value[i].set(c.r, c.g, c.b);
    this.max[i] = max;
  }
  set(i, on) { this.on[i] = on ? 1 : 0; }
  tick(dt) {
    const u = this.m.uniforms;
    for (let i = 0; i < 3; i++) {
      const pow = u.uPow.value, rad = u.uRad.value, t = this.on[i] * this.max[i];
      pow[i] += (t - pow[i]) * Math.min(1, dt * (t ? 7 : 11));
      if (this.on[i]) rad[i] = Math.min(12, rad[i] + dt * 11);
      else if (pow[i] < 0.02) rad[i] = 0.3;
    }
  }
}
