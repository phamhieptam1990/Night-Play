// Nạp tài nguyên môi trường (env/, ảnh quét CC0): ảnh bề mặt đất/nền/đá vôi/đá phân tầng và đá quét (mỗi mesh là một biến thể, đế y = 0, cạnh dài nhất = 1).
import { GLTFLoader } from '../../../kham-pha/engine/lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../../../kham-pha/engine/lib/libs/meshopt_decoder.module.js';

const BASE = new URL('../../env/', import.meta.url).href;

export async function loadAssets(THREE, mobile) {
  const tl = new THREE.TextureLoader(), gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const tex = async (name, srgb) => {
    const t = await tl.loadAsync(BASE + name + '.webp').catch(() => null);
    if (!t) return null;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = mobile ? 2 : 6;
    return t;
  };
  const model = async (id) => {
    const g = await gl.loadAsync(BASE + id + '.glb').catch(() => null);
    if (!g) return [];
    g.scene.updateMatrixWorld(true);
    const out = [];
    g.scene.traverse((o) => {
      if (!o.isMesh) return;
      const geo = new THREE.BufferGeometry(), src = o.geometry;
      for (const [n, k] of [['position', 3], ['uv', 2]]) {
        const a = src.attributes[n];
        if (!a) continue;
        const f = new Float32Array(a.count * k);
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
      out.push({ geo, map: o.material.map, tris: (geo.index ? geo.index.count : geo.attributes.position.count) / 3 });
    });
    return out;
  };
  const names = ['dat', 'nen', 'voi', 'tang'];
  const sets = await Promise.all(names.map(async (n) => ({ map: await tex(n + '-diff', true), nor: await tex(n + '-nor', false) })));
  const [rocks, pebbles] = await Promise.all([model('da'), model('da-vun')]);
  return { ...Object.fromEntries(names.map((n, i) => [n, sets[i]])), rocks, pebbles };
}
