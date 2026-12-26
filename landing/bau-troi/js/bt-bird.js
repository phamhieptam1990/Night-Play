// "Một con chim" để đặt vào cảnh hoặc bay cùng: mô hình có hoạt ảnh thì dùng luôn; mô hình tĩnh thì vỗ cánh bằng shader; loài tô lại màu thì gắn lớp tô.
// makeBird(sp, store) → { obj, size(L), update(dt, t), tris } | null (chưa nạp xong). makeFlock(sp, store, n) → InstancedMesh cùng hình.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { modelId, wingM } from './bt-data.js';
import { painted, paintModel, paintMaterial, labelGeometry } from './bt-paint.js';

const TIME = { value: 0 };
export const setFlapTime = (t) => { TIME.value = t; };
// nhịp vỗ (Hz) và biên độ theo loài (mô hình tĩnh và đàn). Quá 4-5 nhịp/giây ở 60 khung/giây là nhìn như run; lượn thì cánh gần như giữ yên
const flapOf = (sp) => {
  if (sp.group === 'con-trung') return sp.id.startsWith('buom') ? [3, 0.55] : [4.5, 0.14];
  if (sp.flight === 'luot') return [0.4, 0.01];
  if (sp.flight === 'lo-lung') return [3.5, 0.35];
  if (sp.flight === 'bo-nhao') return [1.4, 0.1];
  if (sp.flight === 'luon') return [0.35, 0.04];
  // chim vỗ: con càng to vỗ càng chậm và nông
  const w = wingM(sp);
  return sp.id === 'chim-se' ? [3, 0.35] : [Math.max(0.9, 2 - w * 0.45), w > 1.5 ? 0.25 : 0.38];
};
function flapMaterial(sp, { map, alpha }) {
  const [freq, amp] = flapOf(sp);
  const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, side: THREE.DoubleSide, transparent: alpha, alphaTest: alpha ? 0.08 : 0 });
  const uni = { uTime: TIME, uFreq: { value: freq }, uAmp: { value: amp } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = 'attribute vec3 aM; uniform float uTime, uFreq, uAmp;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  #ifdef USE_INSTANCING
    float ph = float(gl_InstanceID) * 1.37;
  #else
    float ph = 0.;
  #endif
  float az = abs(position.z);
  transformed.y += aM.x * sin(uTime * uFreq * 6.2831853 + ph - az * .7) * uAmp * az;`);
  };
  mat.customProgramCacheKey = () => 'bt-flap';
  return mat;
}
const geoCache = new Map();
function shape(sp, store) {
  const id = modelId(sp), key = id + '|' + sp.id, m = store.get(id);
  if (!m) return null;
  let g = geoCache.get(key);
  if (!g || g.model !== m) { g = store.flockGeo(id); if (!g) return null; if (painted(sp.id)) labelGeometry(g.geometry); g.model = m; geoCache.set(key, g); }
  const mat = g.surfaces.map((s) => { const m = flapMaterial(sp, s); if (painted(sp.id)) paintMaterial(m, sp.id); return m; });
  return { g, mat };
}
// vật liệu "trong suốt" của .glb không ghi độ sâu thì mây vẽ sau sẽ đè lên con vật: thân đặc thì cho đặc hẳn, cánh mỏng thì vẫn ghi độ sâu
function solid(obj) {
  obj.traverse((o) => { for (const m of o.isMesh ? [].concat(o.material) : []) { if (!m.transparent) continue; m.depthWrite = true; if (m.opacity > 0.98) { m.transparent = false;
    m.alphaTest = m.alphaTest || 0.4; } m.needsUpdate = true; } });
}
export function makeBird(sp, store) {
  const m = store.get(modelId(sp)); if (!m) return null;
  // đại bàng gồm hàng chục mảnh chuyển động (mỗi mảnh một lệnh vẽ): vì loài này chủ yếu lượn nên vẽ gộp và vỗ cánh bằng shader
  if (m.animated) {
    paintModel(m, sp.id); solid(m.holder); m.holder.position.set(0, 0, 0);
    return { obj: m.holder, tris: m.tris, shared: true, size: (L) => m.holder.scale.setScalar(L), update: (dt, t) => m.update(dt, t) };
  }
  const s = shape(sp, store); if (!s) return null;
  const mesh = new THREE.Mesh(s.g.geometry, s.mat), holder = new THREE.Group(); mesh.frustumCulled = false; mesh.scale.setScalar(1 / 3.6); holder.add(mesh);
  return { obj: holder, tris: s.g.tris, size: (L) => holder.scale.setScalar(L), update() {} };
}
export function makeFlock(sp, store, n) {
  const s = shape(sp, store); if (!s) return null;
  const mesh = new THREE.InstancedMesh(s.g.geometry, s.mat, n); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false;
  mesh.userData.tris = s.g.tris * n; return mesh;
}
