// Vật liệu hành tinh: PBR (MeshStandard + bump/normal/specular), Trái Đất (đèn thành phố phía đêm, mây trôi + bóng mây, ranh ngày/đêm ấm, biển loá),
// khí quyển 2 vỏ, Sao Thổ (vành + bóng 2 chiều), Sao Mộc (dải mây trôi). Mặt Trời ở gốc toạ độ; ánh sáng = PointLight decay 0.
import * as THREE from 'three';
import { ATM_VS, ATM_FS, RING_VS, RING_FS } from './shaders/vt-atmos-glsl.js';

export const SUN_I = 3.4;
export const cineLook = { value: 0 }; // 1 ở màn Hệ Mặt Trời: phía đêm chỉ giữ đèn thành phố (bỏ nền đất tím của ảnh Black Marble)
export const earthFill = { value: 0 }; // 0..1: ánh sáng phụ rất nhẹ phía đêm để thấy lục địa (cảnh địa cầu)
const sunV = { value: new THREE.Vector3() }, tU = { value: 0 }; // dùng chung: Mặt Trời trong toạ độ nhìn; thời gian
export const sunViewUniform = sunV;
export function updatePlanetUniforms(camera, t) { sunV.value.set(0, 0, 0).applyMatrix4(camera.matrixWorldInverse); tU.value = t; }

function patch(mat, uniforms, edits) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms);
    for (const [k, v] of Object.entries(edits)) sh[k === 'vs' ? 'vertexShader' : 'fragmentShader'] = v(sh[k === 'vs' ? 'vertexShader' : 'fragmentShader']);
  };
  return mat;
}
const rep = (a, b) => s => s.replace(a, b);

export function pbrMaterial(map, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: o.rough ?? 0.92, metalness: 0, color: o.color ?? 0xffffff });
  if (o.bump && map) { m.bumpMap = map; m.bumpScale = o.bump; }
  return m;
}

export function earthMaterial(t) { // t: {day, normal, spec, lights, clouds}
  const m = pbrMaterial(t.day, { rough: 0.9 }); if (t.normal) { m.normalMap = t.normal; m.normalScale.set(0.7, 0.7); }
  const U = { uSpec: { value: t.spec }, uLights: { value: t.lights }, uClouds: { value: t.clouds }, uSunV: sunV, uT: tU, uFill: earthFill, uCine: cineLook };
  return patch(m, U, { fs: s => {
    s = s.replace('void main() {', 'uniform sampler2D uSpec, uLights, uClouds; uniform vec3 uSunV; uniform float uT, uFill, uCine;\nvoid main() {');
    s = s.replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 so = vec2(0.0022, -0.0016); float sh = texture2D(uClouds, vMapUv + so + vec2(uT * 0.0004, 0.0)).a; diffuseColor.rgb *= 1.0 - 0.42 * sh; }`);
    s = s.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { float nd = dot(nonPerturbedNormal, normalize(uSunV + vViewPosition)); float nt = 1.0 - smoothstep(-0.25, 0.1, nd);
        reflectedLight.indirectDiffuse *= (1.0 - 0.9 * nt) * (1.0 - uCine * nt);
        reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.5, 0.62, 0.9) * 0.11 * uFill * nt; }`);
    s = s.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.95, 0.44, texture2D(uSpec, vMapUv).r);');
    s = s.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 Ls = normalize(uSunV + vViewPosition); float ndl = dot(nonPerturbedNormal, Ls);
        float night = 1.0 - smoothstep(-0.16, 0.06, ndl);
        float cl = 1.0 - 0.75 * texture2D(uClouds, vMapUv + vec2(uT * 0.0004, 0.0)).a;
        vec3 lt = texture2D(uLights, vMapUv).rgb; lt *= mix(1.0, smoothstep(-0.03, 0.09, lt.r - lt.b * 0.5), uCine);
        totalEmissiveRadiance += lt * vec3(1.0, 0.8, 0.5) * night * 2.6 * cl;
        float tw = smoothstep(-0.12, 0.0, ndl) * (1.0 - smoothstep(0.0, 0.3, ndl));
        totalEmissiveRadiance += vec3(1.0, 0.42, 0.12) * tw * 0.07 * (diffuseColor.r + diffuseColor.g); }`);
    return s; } });
}
export function cloudMaterial(map) {
  const m = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 1, metalness: 0, opacity: 0.92 });
  m.userData.uT = tU; // phía đêm: bỏ ánh môi trường xanh tím để mây không thành mảng tím
  return patch(m, { uSunV: sunV }, { fs: s => s.replace('void main() {', 'uniform vec3 uSunV;\nvoid main() {').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { float nd = dot(nonPerturbedNormal, normalize(uSunV + vViewPosition)); reflectedLight.indirectDiffuse *= 0.08 + 0.92 * smoothstep(-0.25, 0.12, nd); }`) });
}

export function atmosphere(size, a) { // a: {color:[r,g,b], set:[r,g,b], pow, int, sunset, amb, thick}
  const make = (r, mode, pw, hmax) => new THREE.Mesh(new THREE.SphereGeometry(size * r, 64, 48), new THREE.ShaderMaterial({ vertexShader: ATM_VS, fragmentShader: ATM_FS,
    uniforms: { uCol: { value: new THREE.Vector3(...a.color) }, uSet: { value: new THREE.Vector3(...(a.set || a.color)) }, uPow: { value: pw }, uInt: { value: a.int }, uHmax: { value: hmax },
      uMode: { value: mode }, uAmb: { value: a.amb ?? 0.05 }, uSunset: { value: a.sunset ?? 0 } },
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: mode ? THREE.BackSide : THREE.FrontSide, toneMapped: false }));
  const th = 1 + (a.thick ?? 0.07), g = new THREE.Group();
  const inner = make(1.012, 0, a.pow, 1), outer = make(th, 1, a.pow * 0.8 + 0.8, Math.sqrt(1 - 1 / (th * th)));
  g.add(inner, outer); return g;
}
export const ATM = {
  'trai-dat': { color: [0.1, 0.44, 1.0], set: [1.0, 0.55, 0.25], pow: 5.0, int: 0.6, sunset: 0.32, amb: 0.008, thick: 0.06 },
  'sao-hoa': { color: [0.95, 0.55, 0.4], set: [0.5, 0.65, 1.0], pow: 3.6, int: 0.7, sunset: 0.4, amb: 0.02, thick: 0.03 },
  'sao-kim': { color: [1.0, 0.8, 0.38], set: [1.0, 0.6, 0.25], pow: 3.0, int: 0.7, sunset: 0.3, amb: 0.03, thick: 0.06 },
  'sao-moc': { color: [0.9, 0.78, 0.62], pow: 3.2, int: 0.5, amb: 0.02, thick: 0.045 },
  'sao-tho': { color: [0.95, 0.85, 0.62], pow: 3.2, int: 0.5, amb: 0.02, thick: 0.045 },
  'sao-thien-vuong': { color: [0.45, 0.9, 0.95], pow: 2.6, int: 0.9, amb: 0.05, thick: 0.07 },
  'sao-hai-vuong': { color: [0.25, 0.45, 1.0], pow: 2.6, int: 1.0, amb: 0.05, thick: 0.07 },
  titan: { color: [1.0, 0.62, 0.2], pow: 2.6, int: 0.55, amb: 0.08, thick: 0.08 },
};

// ---- Sao Thổ: vành mịn hàng nghìn dải + bóng 2 chiều
function ringTexture() {
  const W = 1024, c = document.createElement('canvas'); c.width = W; c.height = 2; const g = c.getContext('2d'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const band = new Float32Array(W); let v = 0.5; for (let x = 0; x < W; x++) { v += (r() - 0.5) * 0.16; v = Math.max(0.1, Math.min(1, v)); band[x] = v; }
  for (let x = 0; x < W; x++) {
    const u = x / (W - 1); let a, b;
    if (u < 0.1) { a = 0.1 + u * 3; b = 0.45; }                       // vành C mờ
    else if (u < 0.43) { a = 0.55 + 0.4 * band[x]; b = 0.8; }          // vành B đặc
    else if (u < 0.47) { a = 0.04; b = 0.5; }                          // khe Cassini
    else if (u < 0.93) { a = 0.45 + 0.4 * band[x]; b = 0.75; }         // vành A
    else if (u < 0.945) { a = 0.02; b = 0.5; } else { a = 0.5 * band[x]; b = 0.6; } // khe Encke + vành F
    if (u > 0.985) a *= (1 - u) / 0.015;
    const rr = 190 + 40 * band[x] * b | 0, gg = 168 + 36 * band[x] * b | 0, bb = 132 + 28 * band[x] * b | 0;
    g.fillStyle = `rgba(${rr},${gg},${bb},${Math.min(1, a)})`; g.fillRect(x, 0, 1, 2);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.ClampToEdgeWrapping; return t;
}
export function makeRing(inner, outer, size, centerRef) {
  const geo = new THREE.RingGeometry(inner, outer, 128, 1), pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - inner) / (outer - inner), 0.5);
  const tex = ringTexture(), m = new THREE.ShaderMaterial({ vertexShader: RING_VS, fragmentShader: RING_FS, side: THREE.DoubleSide, transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { uMap: { value: tex }, uC: { value: new THREE.Vector3() }, uR: { value: size } } });
  const mesh = new THREE.Mesh(geo, m); mesh.rotation.x = Math.PI / 2; mesh.userData = { tex, inner, outer, centerRef };
  mesh.onBeforeRender = () => { centerRef.getWorldPosition(m.uniforms.uC.value); }; return mesh;
}
// bóng vành đổ lên quả cầu Sao Thổ
export function ringShadowOnPlanet(mat, ring, tilt) {
  const inv = { value: new THREE.Matrix4() }, U = { uRingInv: inv, uRingTex: { value: ring.userData.tex }, uR0: { value: ring.userData.inner }, uR1: { value: ring.userData.outer } };
  mat.userData.ringInv = inv; mat.userData.tilt = tilt;
  return patch(mat, U, {
    vs: s => s.replace('void main() {', 'varying vec3 vWp;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;'),
    fs: s => s.replace('void main() {', 'uniform mat4 uRingInv; uniform sampler2D uRingTex; uniform float uR0, uR1; varying vec3 vWp;\nvoid main() {')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 Lw = normalize(-vWp); vec3 p = (uRingInv * vec4(vWp, 1.0)).xyz; vec3 l = (uRingInv * vec4(Lw, 0.0)).xyz; float sh = 1.0;
        if (abs(l.y) > 1e-4) { float tt = -p.y / l.y; if (tt > 0.0) { vec3 q = p + l * tt; float rr = length(q.xz);
          if (rr > uR0 && rr < uR1) sh = 1.0 - 0.9 * texture2D(uRingTex, vec2((rr - uR0) / (uR1 - uR0), 0.5)).a; } }
        reflectedLight.directDiffuse *= sh; reflectedLight.directSpecular *= sh; }`) });
}
// Sao Mộc: dải mây trôi nhẹ (dịch u theo vĩ độ, biên độ nhỏ nên không méo)
export function jupiterFlow(mat) {
  return patch(mat, { uT: tU }, { fs: s => s.replace('void main() {', 'uniform float uT;\nvoid main() {').replace('#include <map_fragment>', `
      { float lat = vMapUv.y * 3.14159; vec2 uvj = vMapUv + vec2(0.007 * sin(uT * 0.07 + lat * 9.0) + 0.004 * sin(uT * 0.11 + lat * 23.0), 0.0);
        vec4 sampledDiffuseColor = texture2D(map, uvj); diffuseColor *= sampledDiffuseColor; }`) });
}
export function updateRingInv(mat, ringMesh) { if (mat.userData.ringInv) mat.userData.ringInv.value.copy(ringMesh.matrixWorld).invert(); }
