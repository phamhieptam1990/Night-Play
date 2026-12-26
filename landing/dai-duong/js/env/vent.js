// Đáy thuỷ nhiệt ~2.500 m: bazan gối, ống khói sunfua (bản quét thật) nhả khói đen, thảm vi khuẩn nhạt và cụm giun ống ở chân ống.
import { rng, fbm, ridge } from './noise.js';
import { terrain, rockGeometry, instanced, blobs, inView } from './build.js';
import { groundMaterial, lifeMaterial, blobMaterial } from './materials.js';
import { createSmoke } from './smoke.js';
import { chimneyGeometry } from './chimney.js';
import { wormGeometry } from './worms.js';
import { FLOOR } from './reef-layout.js';

// [x, z, cao (m), khói]
const CHIMNEYS = [[-4.4, 0, 3.3, 1], [-6.8, -6, 4.8, 1], [5.5, -9, 5.6, 1], [8.5, -7, 2.4, 0], [-11, -15, 6.4, 1], [-8.5, -3, 1.8, 0], [1.5, -22, 5, 1], [13, -20, 8, 1], [-3, -32, 6, 0]];

export async function buildVent({ THREE, quality, patch, assets, time }) {
  const [sand, rock] = await Promise.all([assets.textures('cat'), assets.textures('da-vach')]);
  const mob = quality.mobile, thin = Math.max(0.45, 1 - 0.18 * quality.degrade), aspect = innerWidth / innerHeight, rnd = rng(23), group = new THREE.Group();
  const spots = CHIMNEYS.map(([x, z, s, smoke]) => ({ x: aspect < 0.9 ? x * 0.62 : x, z, s, smoke }));
  const rise = (x, z) => spots.reduce((m, c) => { const d = Math.hypot(x - c.x, z - c.z) / (c.s * 0.55); return d < 1 ? Math.max(m, (1 - d * d) * c.s * 0.16) : m; }, 0);
  const h = (x, z) => FLOOR + fbm(x * 0.1, z * 0.1) * 1.2 + (ridge(x * 0.45, z * 0.45, 3) - 0.6) * 0.45 + rise(x, z);
  const floor = groundMaterial(THREE, patch, { sand, rock, tintA: 0x8a8884, tintB: 0x4c4a4a, algae: 0xa09878, ripple: 0, sB: 0.3, deep: true, desat: 0.65 });
  group.add(terrain(THREE, floor, { nx: mob ? 66 : 110, nz: mob ? 72 : 120, near: 60, far: -130, h, rock: () => 1 }));
  const pillows = [];
  for (let i = 0; pillows.length < (mob ? 70 : 230) * thin && i < 900; i++) {
    const x = (rnd() - 0.5) * 44, z = 11 - rnd() ** 1.2 * 44, s = 0.18 + rnd() * rnd() * 0.9;
    if (inView(x, z, aspect, s)) pillows.push({ x, z, y: h(x, z) - s * 0.1, s, sx: 1 + rnd() * 0.6, sy: 0.45 + rnd() * 0.3, ry: rnd() * 6.28, color: 0xffffff, lum: 0.8 + rnd() * 0.5 });
  }
  group.add(instanced(THREE, rockGeometry(THREE, 21, mob ? 1 : 2), floor, pillows));   // bazan gối: tròn, sần
  group.children.at(-1).userData.movable = true;
  // ống khói: ba dáng dựng bằng mã (nhiều ngọn đặc, sần), vỏ khoáng sẫm lốm đốm vàng đất và trắng đục
  const cmat = groundMaterial(THREE, patch, { sand, rock, tintB: 0x665446, algae: 0xc47a34, crust: 0xc8bc98, ripple: 0, sB: 1.1, deep: true, desat: 0.2 });
  const forms = [1, 2, 3].map((k) => chimneyGeometry(THREE, k, mob)), mouths = [];
  forms.forEach((form, f) => {
    const list = spots.filter((_, i) => i % 3 === f).map((c) => {
      const y = h(c.x, c.z) - c.s * 0.04, ry = c.x * 1.7, cs = Math.cos(ry), sn = Math.sin(ry);
      // khói ra ở miệng ngọn chính và một ngọn phụ
      if (c.smoke) for (const [k, m] of form.mouths.slice(0, c.s > 4 ? 2 : 1).entries()) {
        mouths.push({ x: c.x + (m[0] * cs + m[2] * sn) * c.s, y: y + m[1] * c.s, z: c.z + (m[2] * cs - m[0] * sn) * c.s, s: c.s * (k ? 0.45 : 1) });
      }
      return { x: c.x, z: c.z, y, s: c.s, ry, color: 0xffffff, lum: 0.95 };
    });
    const mesh = instanced(THREE, form.geometry, cmat, list); if (mesh) group.add(mesh);
  });
  // giun ống quanh chân ống khói (chỉ phía nhìn thấy)
  const worms = [], mats = [], shade = [];
  spots.forEach((c, i) => {
    for (let k = 0; k < (i < 3 ? (mob ? 4 : 7) : mob ? 1 : 3); k++) {
      const a = 0.35 + rnd() * 2.4, d = c.s * (0.15 + rnd() * 0.12), x = c.x + Math.cos(a) * d, z = c.z + Math.sin(a) * d, s = 0.55 + rnd() * 0.75;
      worms.push({ x, z, y: h(x, z) - s * 0.08, s, ry: rnd() * 6.28, color: 0xffffff, lum: 0.9 + rnd() * 0.25 });
      shade.push({ x, z, r: s * 0.55 });
    }
    for (let k = 0; k < 4; k++) mats.push({ x: c.x + (rnd() - 0.5) * c.s * 0.6, z: c.z + rnd() * c.s * 0.35, r: 0.15 + rnd() * 0.45 });
  });
  const wmat = lifeMaterial(THREE, patch, { vertexColors: true, time, sway: 0.05, foot: 0.3 });
  group.add(instanced(THREE, wormGeometry(THREE, 11, mob ? 16 : 26), wmat, worms));
  group.add(blobs(THREE, blobMaterial(THREE, patch), shade, h));
  const white = blobMaterial(THREE, patch); white.color.set(0x8c8a74); white.opacity = 0.26;
  group.add(blobs(THREE, white, mats, h));
  const smoke = createSmoke(THREE, patch, mouths, mob ? 30 : 56);
  group.add(smoke.points);
  return { group, heightAt: h, update: (dt) => smoke.update(dt) };
}
