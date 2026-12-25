// Tải người mẫu (glb nén, models/people) khi vào khu cần dùng; vẽ bằng InstancedMesh, xương đọc từ texture đã nướng (mỗi kiểu một lần vẽ).
// Nguồn: MakeHuman CC0 + mũ vải CC BY (xem docs/STATE-TITANIC-NGUOI.md). Dựng lại: node scripts/titanic/people/build.js
import * as THREE from 'three';
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/libs/meshopt_decoder.module.js';
import { rigOf, bake } from './tt-crowd-poses.js';

export const PEOPLE = { m: 'quy-ong', f: 'quy-ba', s: 'tho-lo', c: 'si-quan' };
const cache = new Map();

function load(kind) {
  if (!cache.has(kind)) cache.set(kind, new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL(`../models/people/${PEOPLE[kind]}.glb`, import.meta.url).href).then((g) => {
    const lods = []; let map = null;
    g.scene.traverse((o) => { if (o.isMesh) { lods[/1/.test(o.name) ? 1 : 0] = o.geometry; map = o.material.map; } });
    map.anisotropy = 4;
    const R = rigOf(g.scene.userData.bones), baked = bake(R, kind);
    return { lods, map, baked, bones: R.bones.length };
  }));
  return cache.get(kind);
}
// trả {kiểu: mẫu}; kiểu tải lỗi thì vắng mặt (người kiểu đó bị ẩn, không dùng người cũ)
export async function loadPeople(kinds) {
  const out = {};
  await Promise.all(kinds.filter((k) => PEOPLE[k]).map((k) => load(k).then((p) => (out[k] = p)).catch((e) => { cache.delete(k); console.warn('tt-people', k, e.message); })));
  return out;
}
const SKIN_HEAD = `
attribute vec4 _bone; attribute vec4 _skinw; attribute float _blink; attribute vec4 iAnim; uniform highp sampler2D uBones;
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
  if (peak > KNEE) outgoingLight *= (KNEE + (TOP - KNEE) * (1.0 - exp(-(peak - KNEE) / (TOP - KNEE)))) / peak; }
#include <opaque_fragment>`.replace(/FLOOR/g, '0.46').replace(/KNEE/g, '0.27').replace(/TOP/g, '0.52');
export function peopleMesh(person, lod, max) {
  const geo = person.lods[lod].clone(), anim = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);   // khung a, khung b, tỉ lệ trộn, độ khép mí
  anim.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('iAnim', anim);
  const mat = new THREE.MeshLambertMaterial({ map: person.map, color: '#dedede', emissive: '#ffffff', emissiveMap: person.map, emissiveIntensity: 0.16, alphaTest: 0.42, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uBones = { value: person.baked.tex };
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', LIGHT);
    sh.vertexShader = SKIN_HEAD + sh.vertexShader
      .replace('#include <beginnormal_vertex>', 'mat4 skinM = skinRow(int(iAnim.x)) * (1.0 - iAnim.z) + skinRow(int(iAnim.y)) * iAnim.z;\nvec3 objectNormal = mat3(skinM) * normal;')
      .replace('#include <begin_vertex>', 'float lid = _blink * 0.02 * iAnim.w;\nvec3 transformed = (skinM * vec4(position + vec3(0.0, -lid, lid * 0.4), 1.0)).xyz;');
  };
  mat.customProgramCacheKey = () => 'tt-people';
  const im = new THREE.InstancedMesh(geo, mat, max);
  im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.count = 0;
  return im;
}
