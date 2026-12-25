// Tải người mẫu (glb nén, models/people) khi vào khu cần dùng; vẽ bằng InstancedMesh, xương đọc từ texture đã nướng (mỗi kiểu một lần vẽ).
// Nguồn: MakeHuman CC0 + một số mũ/tóc CC BY (xem docs/STATE-TITANIC-NGUOI.md). Dựng lại: node scripts/titanic/people/build.js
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
attribute vec4 _bone; attribute vec4 _skinw; attribute vec3 iAnim; uniform highp sampler2D uBones;
mat4 boneRow(int b, int row) { int x = b * 3; return transpose(mat4(texelFetch(uBones, ivec2(x, row), 0), texelFetch(uBones, ivec2(x + 1, row), 0), texelFetch(uBones, ivec2(x + 2, row), 0), vec4(0.0, 0.0, 0.0, 1.0))); }
mat4 skinRow(int row) { mat4 m = mat4(0.0); for (int i = 0; i < 4; i++) if (_skinw[i] > 0.0) m += boneRow(int(_bone[i]), row) * _skinw[i]; return m; }
`;
export function peopleMesh(person, lod, max) {
  const geo = person.lods[lod].clone(), anim = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
  anim.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('iAnim', anim);
  const mat = new THREE.MeshLambertMaterial({ map: person.map, emissive: '#ffffff', emissiveMap: person.map, emissiveIntensity: 0.22, alphaTest: 0.42, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uBones = { value: person.baked.tex };
    sh.vertexShader = SKIN_HEAD + sh.vertexShader
      .replace('#include <beginnormal_vertex>', 'mat4 skinM = skinRow(int(iAnim.x)) * (1.0 - iAnim.z) + skinRow(int(iAnim.y)) * iAnim.z;\nvec3 objectNormal = mat3(skinM) * normal;')
      .replace('#include <begin_vertex>', 'vec3 transformed = (skinM * vec4(position, 1.0)).xyz;');
  };
  mat.customProgramCacheKey = () => 'tt-people';
  const im = new THREE.InstancedMesh(geo, mat, max);
  im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.count = 0;
  return im;
}
