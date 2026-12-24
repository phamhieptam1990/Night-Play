// Vật liệu môi trường (Lambert): nền đá/cát chiếu ảnh theo ba trục + gợn sóng; san hô/thực vật instanced có bóng chân và đung đưa.
// Mỗi vật liệu qua patch() đúng một lần.
import { lookOf } from '../look/patch.js';

const NOISE = `
float envHash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float envNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(envHash(i), envHash(i + vec2(1, 0)), f.x), mix(envHash(i + vec2(0, 1)), envHash(i + vec2(1, 1)), f.x), f.y); }
`;
// phim: vật đáy đứng sát máy quay tan dần (lưới hạt) thay vì thành mảng đen; 0 = tắt
export const envCut = { value: 0 };
function nearFade(sh) {
  sh.uniforms.uEnvCut = envCut;
  sh.vertexShader = 'varying float vEnvD;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
#ifdef USE_INSTANCING
vEnvD = length(mvPosition.xyz);
#else
vEnvD = 1e4;
#endif`);
  sh.fragmentShader = 'varying float vEnvD;\nuniform float uEnvCut;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
if (uEnvCut > 0.0 && smoothstep(uEnvCut * 0.7, uEnvCut, vEnvD) <= fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584))))) discard;`);
}
const VS = `#include <begin_vertex>
{ vec4 eP = vec4(transformed, 1.0); vec3 eN = objectNormal;
#ifdef USE_INSTANCING
eP = instanceMatrix * eP; eN = normalize(mat3(instanceMatrix) * eN);
#endif
vEnvP = eP.xyz; vEnvN = eN; }
vRock = aRock;`;
const MAP_FS = `{
  vec3 n = normalize(vEnvN), w = pow(abs(n), vec3(4.0)); w /= (w.x + w.y + w.z);
  vec3 rock = texture2D(tB, vEnvP.zy * uSB).rgb * w.x + texture2D(tB, vEnvP.xz * uSB).rgb * w.y + texture2D(tB, vEnvP.xy * uSB).rgb * w.z;
  vec3 sand = texture2D(tA, vEnvP.xz * uSA).rgb * 0.65 + texture2D(tA, vEnvP.zx * uSA * 0.23 + 0.37).rgb * 0.35;
  float patchy = envNoise(vEnvP.xz * 0.42) * 0.6 + envNoise(vEnvP.xz * 1.7) * 0.4;
  float r = smoothstep(0.34, 0.66, vRock + (1.0 - abs(n.y)) * 1.6 + (patchy - 0.5) * 0.7);
  gEnvRock = r;
  vec3 alg = mix(vec3(1.0), uAlgae, smoothstep(0.52, 0.75, envNoise(vEnvP.xz * 0.8 + vEnvP.y)) * r);
  alg = mix(alg, uCrust * 1.25, smoothstep(0.56, 0.68, envNoise(vEnvP.xz * 1.35 + vEnvP.y * 0.9 + 7.3)) * r);
  alg = mix(alg, vec3(1.45, 1.3, 0.85), smoothstep(0.62, 0.72, envNoise(vEnvP.zx * 2.1 - vEnvP.y + 3.1)) * r * step(uCrust.g, 0.99));
  diffuseColor.rgb *= mix(sand * uTintA, rock * uTintB * alg, r) * (0.82 + 0.36 * envNoise(vEnvP.xz * 0.11));
  if (uStrata > 0.0) {   // vách: lớp đá nằm ngang lượn sóng, khe nứt tối, lên cao chìm vào đen
    float yy = vEnvP.y * 1.6 + envNoise(vEnvP.xz * 0.23) * 3.5;
    float band = envNoise(vec2(yy, vEnvP.x * 0.09));
    float crack = 1.0 - smoothstep(0.0, 0.06, abs(envNoise(vec2(vEnvP.z * 0.75 + yy * 0.25, vEnvP.x * 0.8 - yy * 0.3)) - 0.5));
    float torn = smoothstep(0.42, 0.68, envNoise(vec2(vEnvP.z * 2.3 - vEnvP.x, vEnvP.y * 1.9)));   // khe đứt đoạn, không thành đường đồng mức
    diffuseColor.rgb *= 1.0 - uStrata * r * (0.6 * smoothstep(0.55, 0.3, band) + 0.38 * crack * torn);
    diffuseColor.rgb *= 1.0 - uStrata * 0.85 * smoothstep(-1.0, 11.0, vEnvP.y);
  }
}`;
const NOR_FS = `#include <normal_fragment_maps>
{
  float k = (1.0 - smoothstep(18.0, 55.0, length(vViewPosition))), r = gEnvRock;
  vec2 a = texture2D(tAn, vEnvP.xz * uSA).xy * 2.0 - 1.0, b = texture2D(tBn, (vEnvP.xz + vEnvP.y * 0.7) * uSB).xy * 2.0 - 1.0;
  vec2 d = mix(a * 0.7, b * 1.2, r);
  vec2 dir = vec2(0.34, 0.94); float ph = dot(vEnvP.xz, dir) * 9.0 + envNoise(vEnvP.xz * 0.55) * 7.0;
  float aa = 1.0 - smoothstep(0.5, 1.5, fwidth(ph));
  d += dir * cos(ph) * uRipple * aa * (1.0 - r) * (0.4 + 0.6 * envNoise(vEnvP.xz * 0.3 + 5.0));
  normal = normalize(normal + (viewMatrix * vec4(d.x, 0.0, -d.y, 0.0)).xyz * k);
  if (uStrata > 0.0) {
    float yy = vEnvP.y * 1.6 + envNoise(vEnvP.xz * 0.23) * 3.5;
    float lift = (envNoise(vec2(yy + 0.12, vEnvP.x * 0.09)) - envNoise(vec2(yy - 0.12, vEnvP.x * 0.09))) * 4.0;
    normal = normalize(normal + (viewMatrix * vec4(0.0, lift * r * uStrata, 0.0, 0.0)).xyz);
  }
}`;

export function groundMaterial(THREE, patch, o) {
  const { sand, rock, tintA = 0xffffff, tintB = 0xffffff, algae = 0xffffff, crust = 0xffffff, ripple = 0.35, sA = 0.22, sB = 0.2, desat = 0, strata = 0, deep = false } = o;
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const u = { uStrata: { value: strata }, tA: { value: sand.diff }, tAn: { value: sand.nor }, tB: { value: rock.diff }, tBn: { value: rock.nor },
    uSA: { value: sA }, uSB: { value: sB }, uRipple: { value: ripple },
    uTintA: { value: new THREE.Color(tintA) }, uTintB: { value: new THREE.Color(tintB) }, uAlgae: { value: new THREE.Color(algae) }, uCrust: { value: new THREE.Color(crust) } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute float aRock;\nvarying float vRock;\nvarying vec3 vEnvP, vEnvN;\n' + sh.vertexShader.replace('#include <begin_vertex>', VS);
    const decl = 'varying float vRock;\nvarying vec3 vEnvP, vEnvN;\nuniform sampler2D tA, tAn, tB, tBn;\nuniform float uSA, uSB, uRipple, uStrata;\n'
      + 'uniform vec3 uTintA, uTintB, uAlgae, uCrust;\nfloat gEnvRock;\n';
    sh.fragmentShader = decl + NOISE + sh.fragmentShader.replace('#include <map_fragment>', MAP_FS).replace('#include <normal_fragment_maps>', NOR_FS);
    nearFade(sh);
  };
  mat.userData.u = u;
  mat.customProgramCacheKey = () => 'env-ground';
  if (deep) { const L = lookOf(THREE, mat); L.fx.set(desat, 0, 1, 0); }   // đáy sâu: khử màu nâu, không bóng, không viền
  return patch(mat);
}
// san hô, cỏ, hải quỳ: tối dần về chân (che khuất), sway > 0 thì ngọn đung đưa theo sóng
export function lifeMaterial(THREE, patch, { map = null, alpha = false, sway = 0, time, foot = 0.4, vertexColors = false, double = true }) {
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, map, vertexColors, side: double ? THREE.DoubleSide : THREE.FrontSide, alphaTest: alpha ? 0.4 : 0 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uEnvT = time;
    let v = 'varying float vEnvH;\nvarying vec3 vEnvQ;\nuniform float uEnvT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvEnvH = position.y; vEnvQ = position;`);
    if (sway) v = v.replace('vEnvQ = position;', `vEnvQ = position;
{ float ph = 0.0;
#ifdef USE_INSTANCING
ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.9;
#endif
float h = max(position.y, 0.0), a = ${sway.toFixed(3)} * h * h;
transformed.x += (sin(uEnvT * 1.1 + ph + h * 1.7) + 0.35 * sin(uEnvT * 2.3 + ph * 1.7 + position.x * 9.0)) * a;
transformed.z += sin(uEnvT * 0.8 + ph * 1.3 + position.z * 9.0) * a * 0.6; }`);
    sh.vertexShader = v;
    sh.fragmentShader = 'varying float vEnvH;\nvarying vec3 vEnvQ;\n' + NOISE + sh.fragmentShader.replace('#include <map_fragment>',
      `#include <map_fragment>\ndiffuseColor.rgb *= ${(1 - foot).toFixed(2)} + ${foot.toFixed(2)} * smoothstep(0.0, 0.45, vEnvH);`
      // mặt nhám lỗ chỗ như san hô thật (bản quét giảm tam giác trông nhẵn như nhựa)
      + `\n{ vec2 q = vEnvQ.xz * 38.0 + vEnvQ.y * 23.0; diffuseColor.rgb *= 0.62 + 0.5 * envNoise(q) + 0.26 * envNoise(q * 3.1 + 7.0); }`
      // bản quét có mảng gần đen: nâng đáy tối để không thành lỗ đen trong khung hình
      + `\ndiffuseColor.rgb += vec3(0.05, 0.047, 0.04) * (1.0 - smoothstep(0.0, 0.09, dot(diffuseColor.rgb, vec3(.3, .59, .11))));`);
    nearFade(sh);
  };
  mat.customProgramCacheKey = () => 'env-life' + sway + ':' + foot;
  return patch(mat);
}
// bóng tiếp xúc: đĩa tối mềm dưới vật đáy
export function blobMaterial(THREE, patch) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({ color: 0x000000, map: tex, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  mat.userData.tex = tex;
  return patch(mat);
}
