// Lớp băng tuyết theo mùa phủ trên địa cầu: mặt nạ theo vĩ độ (đường tuyết lùi/tiến theo mùa của từng bán cầu, trễ ~1 tháng sau Mặt Trời), cao nguyên/núi cao quanh năm (Himalaya, Alps, Rockies, Andes…),
// băng vĩnh cửu Greenland + Nam Cực, băng biển ở vĩ độ rất cao. Là ước lượng khí hậu (mô phỏng), không phải ảnh vệ tinh theo ngày.
import { THREE, loadTex, llToLocal } from './vt-fx-view.js';

// [vĩ độ, kinh độ, bán kính độ]: núi cao / cao nguyên có tuyết quanh năm (xấp xỉ)
const PEAKS = [[31, 86, 4.5], [46.5, 10, 3], [46, -112, 5], [-14, -72, 6], [-35, -70, 4], [62, -150, 5], [43, 43, 3], [61.5, 9, 3.5], [49, 88, 4], [-43, 170.5, 2.5], [4, -75, 2], [-3, 37.3,
  1.5]];
const VS = `varying vec3 vL, vN; varying vec2 vUv; void main(){ vL = normalize(position); vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FS = `uniform sampler2D uDay; uniform vec3 uSun; uniform float uWN, uWS; uniform vec4 uPk[12]; varying vec3 vL, vN; varying vec2 vUv;
float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
  mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  float lat = degrees(asin(clamp(vL.y, -1.0, 1.0))), al = abs(lat), w = lat >= 0.0 ? uWN : uWS;
  float nz = vn(vL * 7.0) * 0.5 + vn(vL * 19.0) * 0.3 + vn(vL * 47.0) * 0.2, off = (nz - 0.5) * 18.0;
  vec3 dc = texture2D(uDay, vUv).rgb; float land = 1.0 - smoothstep(0.0, 0.12, dc.b - max(dc.r, dc.g) * 1.05);
  float thLand = mix(80.0, 38.0, (w + 1.0) * 0.5), thSea = mix(76.0, 58.0, (w + 1.0) * 0.5);
  float sn = land * smoothstep(-1.2, 1.2, al + off - thLand) + (1.0 - land) * smoothstep(-2.0, 2.0, al + off * 0.6 - thSea) * 0.85;
  float pk = 0.0; for (int i = 0; i < 12; i++) { float d = degrees(acos(clamp(dot(vL, uPk[i].xyz), -1.0, 1.0)));
    pk = max(pk, (1.0 - smoothstep(uPk[i].w * 0.55, uPk[i].w, d + off * 0.12)) * (0.45 + 0.4 * (w + 1.0) * 0.5) * (0.55 + 0.45 * vn(vL * 60.0))); }
  float gl = 1.0 - smoothstep(9.0, 15.0, degrees(acos(clamp(dot(vL, vec3(0.2316, 0.9511, 0.1975)), -1.0, 1.0))) + off * 0.2); float ant = smoothstep(66.0, 70.0, -lat);
  float a = clamp(max(max(sn, pk * land), max(gl * land, ant)), 0.0, 1.0);
  float ndl = dot(normalize(vN), uSun), lit = clamp(smoothstep(-0.08, 0.2, ndl) * (0.25 + 0.8 * max(ndl, 0.0)) + 0.025, 0.0, 1.0);
  gl_FragColor = vec4(vec3(0.92, 0.95, 1.0) * lit, a * 0.88); }`;

export async function createSnowCover(globe, radius = 1) {
  const day = await loadTex('img/earth.webp'), pk = PEAKS.map(([la, lo, r]) => { const v = llToLocal(la, lo); return new THREE.Vector4(v.x, v.y, v.z, r); });
  const gl = llToLocal(72, -40), U = { uDay: { value: day }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uWN: { value: 0 }, uWS: { value: 0 }, uPk: { value: pk } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.0025, 96, 64), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS.replace('vec3(0.2316, 0.9511, 0.1975)',
    `vec3(${gl.x.toFixed(4)}, ${gl.y.toFixed(4)}, ${gl.z.toFixed(4)})`), uniforms: U, transparent: true, depthWrite: false }));
  m.renderOrder = 2; globe.earth.add(m);
  return { mesh: m, U, set(wn, ws, sunDir) { U.uWN.value = wn; U.uWS.value = ws; U.uSun.value.copy(sunDir); }, dispose() { m.geometry.dispose(); m.material.dispose(); m.removeFromParent();
    } };
}
// mức "mùa đông" -1 (hè) .. +1 (đông) của bán cầu Bắc theo ngày trong năm, trễ ~30 ngày sau Mặt Trời
export const winterN = (date) => { const y = Date.UTC(date.getUTCFullYear(), 0, 0), doy = (date - y) / 86400000; return -Math.sin((2 * Math.PI * (doy - 80 - 30)) / 365.25); };
