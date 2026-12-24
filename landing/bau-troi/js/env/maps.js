// Ảnh cho núi và biển mây (img/env, dựng bằng scripts/bautroi/build-terrain.js): địa hình thật, vân đá/rêu/tuyết ảnh CC0, mặt biển mây.
const BASE = new URL('../../img/env/', import.meta.url).href;

export function loadMap(THREE, file, { srgb = false, data = false } = {}) {
  const t = new THREE.TextureLoader().load(BASE + file);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = data ? 1 : 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (data) t.flipY = false;
  return t;
}
export function landTextures(THREE) {
  const u = (value) => ({ value });
  return {
    uDemH: u(loadMap(THREE, 'dem-h.png', { data: true })), uDemV: u(loadMap(THREE, 'dem-v.png', { data: true })),
    uRock: u(loadMap(THREE, 'rock.jpg', { srgb: true })), uRockN: u(loadMap(THREE, 'rock-n.jpg')),
    uMoss: u(loadMap(THREE, 'moss.jpg', { srgb: true })), uSnowMap: u(loadMap(THREE, 'snow.jpg', { srgb: true })), uSeaMap: u(loadMap(THREE, 'sea.png', { data: true }))
  };
}
