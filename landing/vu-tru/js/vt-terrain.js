// Nạp địa hình đi bộ: ảnh độ cao 16-bit (R=byte cao, G=byte thấp) -> mảng Float32 (m, so với điểm thấp nhất) để đi bộ + texture nửa chính xác để vẽ,
// pháp tuyến nướng sẵn, ảnh màu ortho. Trả về heightAt(x, z) (m) dùng chung CPU/GPU. Toạ độ: x = đông, z = nam, gốc ở tâm vùng.
import * as THREE from 'three';

const KEY = { 'mat-trang': 'moon', 'sao-hoa': 'mars' };
export const hasTerrain = (id) => !!KEY[id];
async function decode(url) {
  const bl = await (await fetch(url)).blob(), bm = await createImageBitmap(bl, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bm, 0, 0);
  const n = bm.width, px = g.getImageData(0, 0, n, bm.height).data; bm.close(); return { px, n };
}
export async function loadTerrain(id) {
  const key = KEY[id], meta = await (await fetch(`img/terrain/${key}.json`)).json();
  const [{ px, n }, tc] = await Promise.all([decode(`img/terrain/${key}-h.webp`), new Promise((ok, no) => new THREE.TextureLoader().load(`img/terrain/${key}-c.webp`, ok, undefined, no))]);
  const N = n, H = new Float32Array(N * N), half = new Uint16Array(N * N), rng = meta.hmax - meta.hmin, cell = meta.size / N;
  for (let i = 0; i < N * N; i++) { const v = ((px[i * 4] << 8) | px[i * 4 + 1]) / 65535 * rng; H[i] = v; half[i] = THREE.DataUtils.toHalfFloat(v); }
  const nm = new Uint8Array(N * N * 4), at = (x, y) => H[Math.min(N - 1, Math.max(0, y)) * N + Math.min(N - 1, Math.max(0, x))];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const nx = (at(x - 1, y) - at(x + 1, y)) / (2 * cell), nz = (at(x, y - 1) - at(x, y + 1)) / (2 * cell), l = Math.hypot(nx, 1, nz), o = (y * N + x) * 4;
    nm[o] = (nx / l * 0.5 + 0.5) * 255; nm[o + 1] = (1 / l * 0.5 + 0.5) * 255; nm[o + 2] = (nz / l * 0.5 + 0.5) * 255; nm[o + 3] = 255;
  }
  const texH = new THREE.DataTexture(half, N, N, THREE.RedFormat, THREE.HalfFloatType); texH.minFilter = texH.magFilter = THREE.LinearFilter; texH.needsUpdate = true;
  const texN = new THREE.DataTexture(nm, N, N, THREE.RGBAFormat); texN.minFilter = texN.magFilter = THREE.LinearFilter; texN.needsUpdate = true;
  tc.colorSpace = THREE.SRGBColorSpace; tc.anisotropy = 8; tc.wrapS = tc.wrapT = THREE.ClampToEdgeWrapping;
  const size = meta.size;
  function heightAt(x, z) { // nội suy song tuyến; ngoài vùng thì kẹp mép
    const u = Math.min(N - 1.001, Math.max(0, (x / size + 0.5) * N - 0.5)), v = Math.min(N - 1.001, Math.max(0, (z / size + 0.5) * N - 0.5)), i = u | 0, j = v | 0, fu = u - i, fv = v - j;
    return (H[j * N + i] * (1 - fu) + H[j * N + i + 1] * fu) * (1 - fv) + (H[(j + 1) * N + i] * (1 - fu) + H[(j + 1) * N + i + 1] * fu) * fv;
  }
  return { id, meta, size, N, H, texH, texN, texC: tc, heightAt, spawn: meta.spawn, range: rng, dispose() { texH.dispose(); texN.dispose(); tc.dispose(); } };
}
