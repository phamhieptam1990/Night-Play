// Tô màu đúng loài lên mô hình họ hàng gần: mỗi đỉnh mang nhãn vị trí chuẩn hoá aCan (x đuôi → đầu = -1..1, y theo nửa chiều dài, z theo nửa sải), shader tô theo vùng.
// ngỗng Canada → ngỗng đầu sọc; sẻ hót → sẻ cây; mòng biển → nhạn biển Bắc Cực; quạ → chốc núi mỏ vàng chân đỏ.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';

const C = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
const PAINT = {
  'ngong-dau-soc': `
  float wing = smoothstep(.11, .16, az);
  float det = clamp(.82 + dot(col, vec3(.333)) * 1.6, .82, 1.14);
  c = ${C('#a9acb2')};
  c = mix(c, ${C('#cfd0d2')}, (1. - smoothstep(-.06, .02, p.y)) * (1. - wing));
  c = mix(c, mix(${C('#9ea2aa')}, ${C('#2b2e35')}, smoothstep(.5, .68, az)), wing);
  c = mix(c, ${C('#e6e6e4')}, step(p.x, -.72) * (1. - wing));
  c = mix(c, ${C('#4b4440')}, smoothstep(.36, .44, p.x) * (1. - wing));
  c = mix(c, ${C('#f2efe8')}, step(.4, p.x) * step(p.x, .76) * step(.016, az) * step(p.y, .1) * (1. - wing));
  c = mix(c, ${C('#f4f2ec')}, step(.72, p.x));
  c = mix(c, ${C('#1d1b1c')}, step(.085, p.y) * (step(.755, p.x) * step(p.x, .792) + step(.825, p.x) * step(p.x, .858)));
  c = mix(c, ${C('#e79b1e')}, step(.905, p.x));
  c = mix(c, ${C('#231d18')}, step(.975, p.x));
  c = mix(c, ${C('#e08a20')}, step(p.y, -.19) * step(p.x, -.17) * step(-.27, p.x) * (1. - wing));
  c *= det;`,
  'chim-se': `
  float wing = smoothstep(.13, .2, az);
  float det = clamp(.6 + dot(col, vec3(.333)) * 4.5, .65, 1.35);
  c = ${C('#8a6a48')};
  c = mix(c, ${C('#cbbfac')}, (1. - smoothstep(-.04, .03, p.y)) * (1. - wing));
  float head = step(.66, p.x) * (1. - wing);
  c = mix(c, ${C('#eae6dc')}, head);
  c = mix(c, ${C('#86391c')}, head * step(.045, p.y));
  c = mix(c, ${C('#17120f')}, head * step(.76, p.x) * step(p.x, .85) * step(-.02, p.y) * step(p.y, .025));
  c = mix(c, ${C('#1a1512')}, step(.8, p.x) * step(p.y, -.035) * (1. - wing));
  c = mix(c, ${C('#2a2420')}, step(.92, p.x));
  c *= det;`,
  'nhan-bien-bac-cuc': `
  c = col;
  c = mix(c, ${C('#14161a')}, step(.66, p.x) * step(p.x, .91) * step(-.025, p.y) * step(az, .1));
  c = mix(c, ${C('#cf2a1c')}, step(.89, p.x) * step(az, .1));`,
  'choc-nui-alpine': `
  c = col * .55 + ${C('#08080a')};
  c = mix(c, ${C('#e8c024')}, step(.87, p.x) * step(az, .08));
  c = mix(c, ${C('#c23a22')}, step(p.y, -.36) * step(az, .16));`
};
export const painted = (spId) => !!PAINT[spId];
// nhãn vị trí cho một loạt điểm [x,y,z] (mũi +x, sải dọc z): x, y chuẩn hoá theo THÂN (bỏ cánh, để tư thế vỗ không làm lệch vùng tô), z theo nửa sải
export function labels(P) {
  let z0 = 1e9, z1 = -1e9;
  for (let i = 2; i < P.length; i += 3) { z0 = Math.min(z0, P[i]); z1 = Math.max(z1, P[i]); }
  const cz = (z0 + z1) / 2, hz = (z1 - z0) / 2 || 1, mn = [1e9, 1e9], mx = [-1e9, -1e9];
  for (let i = 0; i < P.length; i += 3) { if (Math.abs(P[i + 2] - cz) > hz * 0.07) continue; for (let j = 0; j < 2; j++) { mn[j] = Math.min(mn[j], P[i + j]); mx[j] = Math.max(mx[j], P[i + j]); } }
  const cx = (mn[0] + mx[0]) / 2, cy = (mn[1] + mx[1]) / 2, hx = (mx[0] - mn[0]) / 2 || 1, out = new Float32Array(P.length);
  for (let i = 0; i < P.length; i += 3) { out[i] = (P[i] - cx) / hx; out[i + 1] = (P[i + 1] - cy) / hx; out[i + 2] = (P[i + 2] - cz) / hz; }
  return out;
}
export function paintMaterial(mat, spId) {
  const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey.bind(mat);
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aCan; varying vec3 vCan;').replace('#include <begin_vertex>',
      '#include <begin_vertex>\n  vCan = aCan;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCan;').replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 p = vCan, col = diffuseColor.rgb, c = col; float az = abs(p.z); ${PAINT[spId]} diffuseColor.rgb = c; }`);
  };
  mat.customProgramCacheKey = () => key() + '|paint-' + spId; mat.needsUpdate = true;
  return mat;
}
export function labelGeometry(g) { g.setAttribute('aCan', new THREE.BufferAttribute(labels(g.attributes.position.array), 3)); }
const ROT = { '+x': 0, '-x': Math.PI, '+z': Math.PI / 2, '-z': -Math.PI / 2 };
// gắn nhãn cho tệp có xương, ở một tư thế CỐ ĐỊNH (giữa nhịp vỗ), trước khi makeModel bọc nó lại
export function labelGltf(gltf, forward, at = 0.1) {
  if (gltf.userData.labelled) return;
  gltf.userData.labelled = true;
  const clip = gltf.animations[0], mixer = clip && new THREE.AnimationMixer(gltf.scene);
  if (mixer) { mixer.clipAction(clip).play(); mixer.setTime(at); }
  gltf.scene.updateMatrixWorld(true);
  const meshes = [], P = [], v = new THREE.Vector3(), rot = new THREE.Matrix4().makeRotationY(ROT[forward] ?? 0);
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return; meshes.push([o, P.length]); o.skeleton?.update();
    for (let i = 0; i < o.geometry.attributes.position.count; i++) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(rot); P.push(v.x, v.y, v.z); }
  });
  const L = labels(P);
  for (const [o, from] of meshes) o.geometry.setAttribute('aCan', new THREE.BufferAttribute(L.slice(from, from + o.geometry.attributes.position.count * 3), 3));
  if (mixer) { mixer.stopAllAction(); mixer.uncacheRoot(gltf.scene); }
}
// mô hình có xương (một bản mỗi tệp): đổi sang vật liệu tô màu, một lần
export function paintModel(model, spId) {
  if (model.paintedAs || !PAINT[spId]) return;
  model.paintedAs = spId;
  model.holder.traverse((o) => { if (o.isMesh && o.geometry.attributes.aCan) o.material = paintMaterial(o.material.clone(), spId); });
}
