// Nạp tài nguyên môi trường (env/): ảnh quét vỏ cây, đất, rêu, atlas cành lá, và vài mô hình quét (mỗi mesh là một biến thể, đế ở y = 0, cạnh dài nhất = 1).
import { GLTFLoader } from '../../../kham-pha/engine/lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../../../kham-pha/engine/lib/libs/meshopt_decoder.module.js';

const BASE = new URL('../../env/', import.meta.url).href;

export async function loadAssets(THREE) {
  const tl = new THREE.TextureLoader(), gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const tex = async (name, { srgb = true, rep = true } = {}) => {
    const t = await tl.loadAsync(BASE + name + '.webp').catch(() => null); if (!t) return null;
    if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const model = async (id) => {
    const g = await gl.loadAsync(BASE + id + '.glb').catch(() => null); if (!g) return [];
    g.scene.updateMatrixWorld(true);
    const out = [];
    g.scene.traverse((o) => {
      if (!o.isMesh) return;
      const geo = new THREE.BufferGeometry(), src = o.geometry;
      for (const [n, k] of [['position', 3], ['uv', 2]]) {
        const a = src.attributes[n]; if (!a) continue; const f = new Float32Array(a.count * k);
        for (let i = 0; i < a.count; i++) { f[i * k] = a.getX(i); f[i * k + 1] = a.getY(i); if (k > 2) f[i * k + 2] = a.getZ(i); }
        geo.setAttribute(n, new THREE.BufferAttribute(f, k));
      }
      if (src.index) geo.setIndex(src.index.clone());
      geo.applyMatrix4(o.matrixWorld); geo.computeBoundingBox();
      const box = geo.boundingBox, size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), k = 1 / Math.max(size.x, size.y, size.z);
      geo.translate(-c.x, -box.min.y, -c.z); geo.scale(k, k, k); geo.computeVertexNormals();
      out.push({ geo, map: o.material.map, alpha: o.material.alphaTest > 0 || o.material.transparent, tris: (geo.index ? geo.index.count : geo.attributes.position.count) / 3 });
    });
    return out;
  };
  const [bark, barkN, soil, soilN, moss, leaves, fern, broad, log, rocks] = await Promise.all([
    tex('vo-diff'), tex('vo-nor', { srgb: false }), tex('dat-diff'), tex('dat-nor', { srgb: false }), tex('reu-diff'), tex('la', { rep: false }),
    model('duong-xi'), model('la-to'), model('khuc-go'), model('da-reu')]);
  return { bark, barkN, soil, soilN, moss, leaves, models: { fern, broad, log, rocks } };
}
// bản mờ của atlas lá cho tiền cảnh ngoài tiêu cự: thu nhỏ rồi làm nhoè hộp 3 lượt (chạy được cả trên Safari), màu nhân sẵn alpha để không viền
export function blurred(THREE, texture) {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(texture.image, 0, 0, W, H);
  const img = x.getImageData(0, 0, W, H), d = img.data, a = Float32Array.from(d), b = new Float32Array(a.length), r = 4;
  for (let i = 0; i < a.length; i += 4) { const k = a[i + 3] / 255; a[i] *= k; a[i + 1] *= k; a[i + 2] *= k; }
  const pass = (src, dst, n, m, step, line) => {
    for (let j = 0; j < m; j++) for (let ch = 0; ch < 4; ch++) {
      const o = j * line + ch; let sum = 0;
      for (let i = -r; i <= r; i++) sum += src[o + Math.min(n - 1, Math.max(0, i)) * step];
      for (let i = 0; i < n; i++) { dst[o + i * step] = sum / (2 * r + 1); sum += src[o + Math.min(n - 1, i + r + 1) * step] - src[o + Math.max(0, i - r) * step]; }
    }
  };
  for (let k = 0; k < 3; k++) { pass(a, b, W, H, 4, W * 4); pass(b, a, H, W, W * 4, 4); }
  for (let i = 0; i < d.length; i += 4) { const k = a[i + 3] > 1 ? 255 / a[i + 3] : 0; d[i] = a[i] * k; d[i + 1] = a[i + 1] * k; d[i + 2] = a[i + 2] * k; d[i + 3] = a[i + 3]; }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
