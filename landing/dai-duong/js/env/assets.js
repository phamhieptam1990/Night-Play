// Nạp tài nguyên đáy biển (env/*.glb, *.webp): hình học đổi sang Float32, đế ở y = 0, tâm x/z = 0, cạnh dài nhất = 1; pháp tuyến tính lại cho mịn.
import { GLTFLoader } from '../../../kham-pha/engine/lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../../../kham-pha/engine/lib/libs/meshopt_decoder.module.js';

const BASE = new URL('../../env/', import.meta.url).href;
const ROT = { 'khoi-nao': [-Math.PI / 2, 0, 0] };   // bản quét đĩa não dựng đứng → đặt nằm

export function createAssets(THREE) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), texLoader = new THREE.TextureLoader(), cache = new Map();
  const meshOf = async (file) => {
    const g = await loader.loadAsync(BASE + file); g.scene.updateMatrixWorld(true);
    let m = null; g.scene.traverse((o) => { if (o.isMesh && !m) m = o; });
    return m;
  };
  function floats(mesh) {
    const src = mesh.geometry, g = new THREE.BufferGeometry();
    for (const [n, k] of [['position', 3], ['uv', 2]]) {
      const a = src.attributes[n]; if (!a) continue; const f = new Float32Array(a.count * k);
      for (let i = 0; i < a.count; i++) { f[i * k] = a.getX(i); f[i * k + 1] = a.getY(i); if (k > 2) f[i * k + 2] = a.getZ(i); }
      g.setAttribute(n, new THREE.BufferAttribute(f, k));
    }
    if (src.index) g.setIndex(src.index.clone());
    g.applyMatrix4(mesh.matrixWorld);
    return g;
  }
  async function loadModel(id) {
    const [a, b] = await Promise.all([meshOf(id + '.glb'), meshOf(id + '-lo.glb')]);
    const hi = floats(a), lo = floats(b), r = ROT[id];
    if (r) for (const g of [hi, lo]) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)));
    hi.computeBoundingBox();
    const box = hi.boundingBox, size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), k = 1 / Math.max(size.x, size.y, size.z);
    for (const g of [hi, lo]) { g.translate(-c.x, -box.min.y, -c.z); g.scale(k, k, k); smoothNormals(THREE, g); g.computeBoundingSphere(); }
    const map = a.material.map;
    if (map) { map.anisotropy = 4; }
    return { hi, lo, map, alpha: a.material.alphaTest > 0, size: size.multiplyScalar(k), dispose() { hi.dispose(); lo.dispose(); map?.dispose(); } };
  }
  async function loadPair(id) {
    const one = async (n, srgb) => {
      const t = await texLoader.loadAsync(`${BASE}${id}-${n}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
    };
    const [diff, nor] = await Promise.all([one('diff', true), one('nor', false)]);
    return { diff, nor, dispose() { diff.dispose(); nor.dispose(); } };
  }
  const get = (key, fn) => { if (!cache.has(key)) cache.set(key, fn().catch((e) => { cache.delete(key); throw e; })); return cache.get(key); };
  return {
    model: (id) => get('m:' + id, () => loadModel(id)),
    textures: (id) => get('t:' + id, () => loadPair(id)),
    // thả mọi tài nguyên không còn vùng nào cần
    async keep(keys) { for (const [k, p] of [...cache]) if (!keys.has(k)) { cache.delete(k); (await p.catch(() => null))?.dispose(); } }
  };
}
// pháp tuyến mịn: gộp theo vị trí (vết nối UV tách đỉnh nhưng không được tách mặt sáng)
export function smoothNormals(THREE, g) {
  g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, acc = new Map(), keys = [];
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; keys.push(key);
    const v = acc.get(key) || [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); acc.set(key, v);
  }
  for (let i = 0; i < p.count; i++) {
    let v = acc.get(keys[i]), l = Math.hypot(...v);
    if (!(l > 0.3)) { v = [n.getX(i), n.getY(i), n.getZ(i)]; l = Math.hypot(...v); }   // hai mặt úp lưng triệt tiêu: giữ pháp tuyến riêng
    if (l > 1e-6) n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); else n.setXYZ(i, 0, 1, 0);
  }
}
