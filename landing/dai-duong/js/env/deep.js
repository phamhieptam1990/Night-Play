// Đồng bằng vực thẳm 4.000–6.000 m: bùn phẳng tới mất hút, củ mangan rải thành mảng, vết bò và ụ hang của sinh vật đáy.
import { rng, fbm, noise2 } from './noise.js';
import { terrain, rockGeometry, instanced, blobs, inView } from './build.js';
import { groundMaterial, blobMaterial } from './materials.js';
import { createTracks } from './tracks.js';
import { roughRock } from './rocks.js';
import { FLOOR } from './reef-layout.js';

export async function buildAbyss({ THREE, quality, patch, assets }) {
  const [sand, rock] = await Promise.all([assets.textures('cat'), assets.textures('da-vach')]);
  const mob = quality.mobile, thin = Math.max(0.45, 1 - 0.18 * quality.degrade), aspect = innerWidth / innerHeight, rnd = rng(41), group = new THREE.Group();
  const h = (x, z) => FLOOR + fbm(x * 0.06, z * 0.06) * 0.7 + fbm(x * 0.7, z * 0.7, 2) * 0.07;
  const mud = groundMaterial(THREE, patch, { sand, rock, tintA: 0x96948e, tintB: 0x6a6864, ripple: 0.06, sA: 0.3, deep: true, desat: 0.72 });
  group.add(terrain(THREE, mud, { nx: mob ? 70 : 110, nz: mob ? 80 : 120, near: 64, far: -160, h }));   // near xa: xoay máy quanh loài không lộ mép sàn
  // củ mangan: củ sẫm cỡ vài cm tới ~20 cm, vùi một phần trong bùn, gom mảng, càng xa càng dày
  const nod = [], shade = [], want = Math.floor((mob ? 620 : 2100) * thin);
  for (let i = 0; nod.length < want && i < want * 8; i++) {
    const near = rnd() < 0.42, x = (rnd() - 0.5) * (near ? 26 : 70), z = near ? 11 - rnd() * 22 : -5 - rnd() ** 0.8 * 34;
    if ((noise2(x * 0.22, z * 0.22) < -0.02 && rnd() < 0.85) || !inView(x, z, aspect)) continue;
    const s = 0.028 + rnd() * rnd() * 0.075;
    nod.push({ x, z, y: h(x, z) - s * 0.42, s, sx: 0.8 + rnd() * 0.5, sy: 0.6 + rnd() * 0.3, ry: rnd() * 6.28, tx: rnd() * 0.5 - 0.25, tz: rnd() * 0.5 - 0.25,
      color: 0x8c857b, lum: 0.8 + rnd() * 0.4 });
    if (z > -6 && s > 0.06) shade.push({ x, z, r: s * 1.9 });
  }
  const nmat = groundMaterial(THREE, patch, { sand, rock, tintB: 0x938d85, ripple: 0, sB: 2.2, deep: true, desat: 0.6 });
  const loose = (m) => { m.userData.movable = true; group.add(m); };
  loose(instanced(THREE, roughRock(THREE, 8, mob ? 0 : 1), nmat, nod));
  group.children.at(-1).userData.pebble = true;   // phim: thưa bớt quanh con vật
  // ụ hang (bùn đùn) và vài tảng đá rơi xa
  const hg = rockGeometry(THREE, 2, 2); hg.attributes.aRock.array.fill(0);
  const mounds = [];
  for (let i = 0; i < 34; i++) {
    const x = (rnd() - 0.5) * 36, z = 6 - rnd() * 34, s = 0.18 + rnd() * 0.5;
    mounds.push({ x, z, y: h(x, z) - s * 0.12, s, sy: 0.38, ry: rnd() * 6, color: 0xffffff, lum: 1.05 });
  }
  loose(instanced(THREE, hg, mud, mounds));
  const far = [[-17, -22, 2.2], [21, -34, 3.4], [-9, -46, 1.8], [13, -12, 0.9]].map(([x, z, s]) => ({ x, z, y: h(x, z), s, sy: 0.6, ry: x, color: 0x9a9088 }));
  const boulder = groundMaterial(THREE, patch, { sand, rock, tintB: 0x76726c, ripple: 0, sB: 0.7, deep: true, desat: 0.65 });
  // tảng tối ở tiền cảnh hai góc cho khung hình có lớp
  for (const [x, z, s] of [[-5.2, 8.6, 0.8], [6.3, 7.2, 1.1], [-6.4, 6.4, 0.5]]) far.push({ x: aspect < 0.9 ? x * 0.45 : x, z, y: h(x, z) - s * 0.3, s, sy: 0.55, ry: z * 3, color: 0x8b857d });
  group.add(instanced(THREE, roughRock(THREE, 6, mob ? 2 : 3), boulder, far));
  group.children.at(-1).userData.hideInFilm = true;   // nhìn gần dưới đèn phim chỉ còn là mảng đen
  group.add(createTracks(THREE, patch, h, rng(17)));
  group.add(blobs(THREE, blobMaterial(THREE, patch), shade, h));
  return { group, heightAt: h };
}
