// Ánh viền ngược nắng + chi tiết bề mặt khi lại gần, ghép thêm vào vật liệu PBR của thiên thể (giữ nguyên các vá sẵn có).
import * as THREE from 'three';
import { sunViewUniform, cineLook } from './vt-planet.js';

const RIM = { 'sao-thuy': [0.5, 0.46, 0.42], 'sao-kim': [1.0, 0.82, 0.5], 'trai-dat': [0.3, 0.55, 1.0], 'sao-hoa': [1.0, 0.5, 0.3],
  'sao-moc': [0.95, 0.75, 0.52], 'sao-tho': [1.0, 0.85, 0.55], 'sao-thien-vuong': [0.45, 0.85, 0.95], 'sao-hai-vuong': [0.35, 0.55, 1.0], titan: [1.0, 0.65, 0.25] };
// ánh nền rất nhẹ phía đêm ở màn Hệ Mặt Trời (vẫn rõ ngày/đêm) để còn thấy màu và bề mặt, không thành đĩa đen
const NIGHT = { 'sao-thuy': 0.14, 'sao-kim': 0.13, 'sao-hoa': 0.16, 'sao-moc': 0.07, 'sao-tho': 0.13, 'mat-trang': 0.1 };
const GAS = new Set(['sao-kim', 'sao-moc', 'sao-tho', 'sao-thien-vuong', 'sao-hai-vuong', 'titan']);
const NOISE = `float rh(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float rn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(rh(i), rh(i + vec3(1,0,0)), f.x), mix(rh(i + vec3(0,1,0)), rh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(rh(i + vec3(0,0,1)), rh(i + vec3(1,0,1)), f.x), mix(rh(i + vec3(0,1,1)), rh(i + vec3(1,1,1)), f.x), f.y), f.z); }`;

export function applyRim(mat, id, size) {
  const prev = mat.onBeforeCompile, key = id + '|' + mat.customProgramCacheKey.call(mat), gas = GAS.has(id);
  const U = { uSunR: sunViewUniform, uRim: { value: new THREE.Vector3(...(RIM[id] || [0.6, 0.58, 0.55])) }, uSize: { value: size },
    uHome: cineLook, uNight: { value: NIGHT[id] || 0 }, uDet: { value: id === 'trai-dat' ? 0.1 : gas ? 0.09 : 0.2 }, uStr: { value: new THREE.Vector3(1, gas ? 4 : 1, 1) } };
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'uniform float uSize; varying vec3 vOp;\nvoid main() {\n vOp = position / uSize;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform vec3 uRim, uSunR, uStr; uniform float uDet, uHome, uNight; varying vec3 vOp;\n${NOISE}\nvoid main() {`)
      .replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
      { vec3 q = vOp * uStr * 38.0; float fw = clamp(1.6 - length(fwidth(q)) * 1.4, 0.0, 1.0);
        if (fw > 0.0) diffuseColor.rgb *= 1.0 + uDet * fw * (rn(q) + 0.55 * rn(q * 2.7) - 0.775) * 1.6; }`)
      .replace('#include <opaque_fragment>', `
      { vec3 N = normalize(nonPerturbedNormal), V = normalize(vViewPosition), L = normalize(uSunR + vViewPosition);
        float ndv = clamp(dot(N, V), 0.0, 1.0), ndl = dot(N, L), fr = pow(1.0 - ndv, 3.2), fwd = pow(clamp(dot(L, -V), 0.0, 1.0), 3.0);
        outgoingLight += diffuseColor.rgb * uNight * uHome * (1.0 - smoothstep(-0.2, 0.25, ndl));
        outgoingLight += uRim * fr * (0.07 + 0.55 * smoothstep(-0.15, 0.55, ndl) + 1.5 * fwd * smoothstep(-0.55, 0.15, ndl)); }
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'rim|' + key; mat.userData.rim = true; mat.needsUpdate = true;
}
