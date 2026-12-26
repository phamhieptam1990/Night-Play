// Tài nguyên riêng cảnh "Dựng lại" (nạp lười khi mở lần đầu): bụi dương xỉ quét thật (mỗi mesh một biến thể, đế y = 0, cạnh dài nhất = 1) và vỏ cây. CC0, Poly Haven.
import { GLTFLoader } from '../../../kham-pha/engine/lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../../../kham-pha/engine/lib/libs/meshopt_decoder.module.js';

const BASE = new URL('../../env/', import.meta.url).href;
let cache = null;

async function load(THREE) {
  const tl = new THREE.TextureLoader(), gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const tex = async (name, srgb) => {
    const t = await tl.loadAsync(BASE + name + '.webp').catch(() => null);
    if (!t) return null;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const [g, bark, barkN] = await Promise.all([gl.loadAsync(BASE + 'duong-xi.glb').catch(() => null), tex('vo-diff', true), tex('vo-nor', false)]);
  const ferns = [];
  g?.scene.updateMatrixWorld(true);
  g?.scene.traverse((o) => {
    if (!o.isMesh) return;
    const geo = new THREE.BufferGeometry(), src = o.geometry;
    for (const [n, k] of [['position', 3], ['uv', 2]]) {
      const a = src.attributes[n], f = new Float32Array(a.count * k);
      for (let i = 0; i < a.count; i++) {
        f[i * k] = a.getX(i);
        f[i * k + 1] = a.getY(i);
        if (k > 2) f[i * k + 2] = a.getZ(i);
      }
      geo.setAttribute(n, new THREE.BufferAttribute(f, k));
    }
    if (src.index) geo.setIndex(src.index.clone());
    geo.applyMatrix4(o.matrixWorld);
    geo.computeBoundingBox();
    const box = geo.boundingBox, size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), k = 1 / Math.max(size.x, size.y, size.z);
    geo.translate(-c.x, -box.min.y, -c.z);
    geo.scale(k, k, k);
    geo.computeVertexNormals();
    ferns.push({ geo, map: o.material.map });
  });
  return { ferns, bark, barkN };
}
// giữ một lần cho cả trang (cảnh đóng không huỷ tài nguyên này)
export const eraAssets = (THREE) => (cache ||= load(THREE));
