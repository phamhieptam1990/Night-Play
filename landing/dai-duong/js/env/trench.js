// Rãnh sâu 6.000 m+: hai vách đá dựng đứng phân bậc, chân vách đầy tảng lở, đáy rãnh phủ trầm tích mịn.
import { rng, fbm, ridge, noise2, smooth } from './noise.js';
import { terrain, instanced, blobs } from './build.js';
import { groundMaterial, blobMaterial } from './materials.js';
import { FLOOR } from './reef-layout.js';
import { roughRock } from './rocks.js';

export async function buildTrench({ THREE, quality, patch, assets }) {
  const [sand, rock] = await Promise.all([assets.textures('cat'), assets.textures('da-vach')]);
  const mob = quality.mobile, thin = Math.max(0.45, 1 - 0.18 * quality.degrade), aspect = innerWidth / innerHeight, rnd = rng(61), group = new THREE.Group();
  const W = Math.max(5.5, Math.min(8.5, aspect * 7));   // màn dọc hẹp: rãnh hẹp lại để vẫn thấy hai vách
  const mid = (z) => Math.sin(z * 0.045) * 3 * smooth(-10, -40, z);
  const into = (x, z) => Math.abs(x - mid(z)) - W - fbm(x * 0.05 + 2, z * 0.11) * 7 - smooth(0, -90, z) * -2;
  const h = (x, z) => {
    const d = into(x, z), floor = FLOOR + fbm(x * 0.09, z * 0.09) * 0.8 + fbm(x * 0.6, z * 0.6, 2) * 0.08;
    if (d <= -1) return floor;
    const rise = Math.max(0, d + 1) * 2.1 + ridge(x * 0.2, z * 0.13, 4) * Math.min(6, Math.max(0, d + 1) * 1.6);
    const step = 3.1, t = rise / step + noise2(x * 0.08, z * 0.08), terr = (Math.floor(t) + smooth(0.45, 0.95, t - Math.floor(t))) * step;
    return floor + Math.min(38 + fbm(x * 0.2, z * 0.2) * 8, rise * 0.45 + terr * 0.55);
  };
  const stone = (x, z) => smooth(-2.5, 0.8, into(x, z));
  const gmat = groundMaterial(THREE, patch, { sand, rock, tintA: 0x928f88, tintB: 0x8e8a86, ripple: 0.05, sA: 0.3, sB: 0.2, deep: true, desat: 0.68, strata: 0.85 });
  const loosemat = groundMaterial(THREE, patch, { sand, rock, tintB: 0x7c7974, ripple: 0, sB: 0.9, deep: true, desat: 0.65 });
  group.add(terrain(THREE, gmat, { nx: mob ? 104 : 190, nz: mob ? 84 : 134, inner: 22, width: 75, far: -130, h, rock: stone }));
  await new Promise((r) => setTimeout(r));
  const big = [], small = [], shade = [];
  const add = (list, x, z, s, sy, sink) => list.push({ x, z, y: h(x, z) - s * sink, s, sy, ry: rnd() * 6.28, tx: (rnd() - 0.5) * 0.5, tz: (rnd() - 0.5) * 0.5,
    color: 0xffffff, lum: 0.75 + rnd() * 0.4 });
  for (let i = 0; i < (mob ? 90 : 190) * thin; i++) {   // tảng lở ở chân vách và bám trên vách
    const side = i % 2 ? 1 : -1, z = 10 - rnd() ** 1.4 * 60, up = rnd() < 0.4, x = mid(z) + side * (W + (up ? rnd() * 7 : -rnd() * 3.5));
    add(big, x, z, 0.2 + rnd() * rnd() * (up ? 2.4 : 1.3), 0.5 + rnd() * 0.6, up ? 0.35 : 0.1);
  }
  for (let i = 0; i < (mob ? 260 : 700) * thin; i++) { const z = 11 - rnd() * 36; add(small, mid(z) + (rnd() - 0.5) * W * 2, z, 0.025 + rnd() ** 3 * 0.16, 0.7, 0.12); }
  // tiền cảnh: vài tảng tối sát máy quay ở hai góc
  for (const [sx, z, s] of [[-1, 8.2, 0.75], [1, 6.8, 1], [1, 9.2, 0.4]]) { const x = sx * Math.min(W * 0.85, aspect * 4.2); add(big, x, z, s, 0.7, 0.15); }
  for (const b of big) if (into(b.x, b.z) < 0 && b.z > -20) shade.push({ x: b.x, z: b.z, r: b.s * 1.25 });
  group.add(instanced(THREE, roughRock(THREE, 13, mob ? 1 : 2), gmat, big));
  group.add(instanced(THREE, roughRock(THREE, 4, 0), loosemat, small));
  group.children.at(-1).userData.movable = true;
  group.add(blobs(THREE, blobMaterial(THREE, patch), shade, h));
  return { group, heightAt: h };
}
