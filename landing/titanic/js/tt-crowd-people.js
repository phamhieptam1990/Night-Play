// Tải người mẫu (glb nén, models/people) khi vào khu cần dùng; vẽ bằng InstancedMesh, xương đọc từ texture đã nướng (mỗi kiểu một lần vẽ).
// Nguồn: MakeHuman CC0 + mũ vải CC BY (xem docs/STATE-TITANIC-NGUOI.md). Dựng lại: node scripts/titanic/people/build.js
import * as THREE from 'three';
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/libs/meshopt_decoder.module.js';
import { rigOf, bake } from './tt-crowd-poses.js';
import { LOOKS, variants } from './tt-crowd-looks.js';

const cache = new Map(), bakes = new Map();

function load(kind) {
  if (!cache.has(kind)) cache.set(kind, new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL(`../models/people/${LOOKS[kind].file}.glb`, import.meta.url).href).then((g) => {
    const lods = [], sit = []; let map = null;
    g.scene.traverse((o) => { if (!o.isMesh) return; const n = /(lod|sit)([01])/.exec(o.name + ' ' + o.parent.name); (n[1] === 'sit' ? sit : lods)[+n[2]] = o.geometry; map = o.material.map; });
    map.anisotropy = 4;
    return { lods, sit: sit.length ? sit : null, map, rig: rigOf(g.scene.userData.bones) };
  }));
  return cache.get(kind);
}
// want = {kiểu: [tên động tác]}; trả {kiểu: mẫu}; kiểu tải lỗi thì vắng mặt (người kiểu đó bị ẩn, không dùng người cũ)
export async function loadPeople(want, seat = 0.5) {
  const out = {};
  await Promise.all(Object.keys(want).filter((k) => LOOKS[k]).map((k) => load(k).then((p) => {
    const key = k + seat + want[k].join();
    if (!bakes.has(key)) bakes.set(key, bake(p.rig, k, want[k], seat));
    out[k] = { ...p, kind: k, baked: bakes.get(key) };
  }).catch((e) => { cache.delete(k); console.warn('tt-people', k, e.message); })));
  return out;
}
// rời khu: trả bộ nhớ đồ hoạ (dữ liệu vẫn giữ, vào lại thì three tự nạp lên)
export const releasePeople = (types) => Object.values(types || {}).forEach((t) => { t.map.dispose(); t.baked.tex.dispose(); });
const SKIN_HEAD = `
attribute vec4 _bone; attribute vec4 _skinw; attribute float _blink; attribute vec4 iAnim; uniform highp sampler2D uBones;
attribute vec4 _tint; attribute float iVar; uniform vec3 uVar[9]; varying vec3 vTint; varying float vHair, vFade;
mat4 boneRow(int b, int row) {
  int x = b * 3;
  vec4 a = texelFetch(uBones, ivec2(x, row), 0), c = texelFetch(uBones, ivec2(x + 1, row), 0), d = texelFetch(uBones, ivec2(x + 2, row), 0);
  return transpose(mat4(a, c, d, vec4(0.0, 0.0, 0.0, 1.0)));
}
mat4 skinRow(int row) { mat4 m = mat4(0.0); for (int i = 0; i < 4; i++) if (_skinw[i] > 0.0) m += boneRow(int(_bone[i]), row) * _skinw[i]; return m; }
`;
// Ánh sáng riêng cho người (không đụng đèn của cảnh): nâng nhẹ phía khuất để mặt và nếp áo không bệt đen, nén mềm đỉnh sáng để da
// không cháy khi đứng sát đèn (đèn điểm của sảnh rất mạnh ở gần). FLOOR = độ rọi tối thiểu; KNEE/TOP = màu HDR bắt đầu nén / trần.
const LIGHT = `
{ float alb = max(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)), 0.012);
  float irr = max(dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)) / alb, 1e-4);
  outgoingLight *= sqrt(irr * irr + FLOOR * FLOOR) / irr;
  float peak = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
  float knee = KNEE * (1.0 - 0.72 * vHair), top = TOP * (1.0 - 0.64 * vHair);     // tóc nén sớm hơn da: đứng dưới đèn trần không hoá màu da
  if (peak > knee) outgoingLight *= (knee + (top - knee) * (1.0 - exp(-(peak - knee) / (top - knee)))) / peak;
  outgoingLight *= 1.0 - 0.55 * vHair * smoothstep(0.02, 0.12, peak); }   // đỉnh đầu dưới đèn: dìm thêm để còn ra tóc
#include <opaque_fragment>`.replace(/FLOOR/g, '0.46').replace(/KNEE/g, '0.27').replace(/TOP/g, '0.52');
// người đang rời đi tan dần theo lưới điểm (không cần trong suốt)
const DISSOLVE = 'if (vFade > 0.0 && fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) < vFade) discard;';
export function peopleMesh(person, lod, max, seated) {
  const geo = (seated && person.sit ? person.sit : person.lods)[lod].clone(), iVar = new THREE.InstancedBufferAttribute(new Float32Array(max), 1),
    anim = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);   // khung a, khung b, tỉ lệ trộn, độ khép mí
  anim.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('iAnim', anim); iVar.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('iVar', iVar);
  const mat = new THREE.MeshLambertMaterial({ map: person.map, color: '#dedede', emissive: '#ffffff', emissiveMap: person.map, emissiveIntensity: 0.16, alphaTest: 0.42, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uBones = { value: person.baked.tex }; sh.uniforms.uVar = { value: variants(person.kind) };
    sh.fragmentShader = 'varying vec3 vTint; varying float vHair, vFade;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', LIGHT)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + DISSOLVE)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ndiffuseColor.rgb *= vTint; totalEmissiveRadiance *= vTint;');
    sh.vertexShader = SKIN_HEAD + sh.vertexShader
      .replace('#include <beginnormal_vertex>', 'mat4 skinM = skinRow(int(iAnim.x)) * (1.0 - iAnim.z) + skinRow(int(iAnim.y)) * iAnim.z;\nvec3 objectNormal = mat3(skinM) * normal;'
        + '\nint v = int(iVar) * 3; vTint = mix(vec3(1.0), uVar[v], _tint.x) * mix(vec3(1.0), uVar[v + 1], _tint.y) * mix(vec3(1.0), uVar[v + 2], _tint.z); vHair = _tint.y; vFade = fract(iVar);')
      .replace('#include <begin_vertex>', 'float lid = _blink * 0.02 * iAnim.w;\nvec3 transformed = (skinM * vec4(position + vec3(0.0, -lid, lid * 0.4), 1.0)).xyz;');
  };
  mat.customProgramCacheKey = () => 'tt-people';
  const im = new THREE.InstancedMesh(geo, mat, max);
  im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.count = 0;
  return im;
}
