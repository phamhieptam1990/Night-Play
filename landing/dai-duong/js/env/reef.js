// Vùng rạn 0–40 m: nền cát gợn + gò/vách đá, san hô quét thật (instanced, 2 mức chi tiết theo khoảng cách), đá tảng, cỏ biển, hải quỳ, tiền cảnh hai góc.
import { rng } from './noise.js';
import { terrain, rockGeometry, instanced, blobs, inView, CAM } from './build.js';
import { groundMaterial, lifeMaterial, blobMaterial } from './materials.js';
import { grassGeometry } from './flora.js';
import { anemoneGeometry, anemoneMaterial } from './anemone.js';
import { layout, makeHeight, plant, TINTS, LUM } from './reef-layout.js';
import { foreground } from './reef-front.js';
import { cover } from './reef-cover.js';

export const REEF_KINDS = Object.keys(TINTS);
export const reefKeys = () => [...REEF_KINDS.map((k) => 'm:' + k), 't:cat', 't:da-ran'];

export async function buildReef({ THREE, quality, patch, assets, time }) {
  const [sand, rock, ...models] = await Promise.all([assets.textures('cat'), assets.textures('da-ran'), ...REEF_KINDS.map((k) => assets.model(k))]);
  const M = Object.fromEntries(REEF_KINDS.map((k, i) => [k, models[i]]));
  const mob = quality.mobile, thin = Math.max(0.45, 1 - 0.18 * quality.degrade), aspect = innerWidth / innerHeight;
  const group = new THREE.Group(), B = layout(), H = makeHeight(B), rnd = rng(5);
  // warm: sinh vật rạn nhiệt đới (san hô, hải quỳ, cỏ biển) — ẩn khi phim quay loài vùng biển lạnh
  const add = (o, tiny, warm) => { if (o) { o.userData.small = !!tiny; o.userData.movable = true; o.userData.warm = !!warm; group.add(o); } }, front = foreground(H, aspect);
  const gmat = groundMaterial(THREE, patch, { sand, rock, tintA: 0xe6ddc8, tintB: 0x928a7a, algae: 0x9aa478, crust: 0xd09a92, ripple: 0.42 });
  const land = terrain(THREE, gmat, { nx: mob ? 68 : 118, nz: mob ? 80 : 126, inner: mob ? 17 : 27, deep: mob ? 36 : 44, h: H.h, rock: H.rock });
  add(land);
  await new Promise((r) => setTimeout(r));

  // đá tảng quanh gò và rải trên nền
  const stones = [];
  for (const b of B) for (let i = 0; i < (b.z > -30 ? 7 : 2); i++) {
    const a = rnd() * 6.28, d = b.r * (0.55 + rnd() * 0.6), x = b.x + Math.cos(a) * d, z = b.z + Math.sin(a) * d, s = 0.25 + rnd() * rnd() * 1.1;
    if (Math.abs(x) < 6 && z > -8 && s > 0.5) continue;
    stones.push({ x, z, y: H.h(x, z) - s * 0.15, s, ry: rnd() * 6.28, sy: 0.6 + rnd() * 0.5, color: 0xffffff, lum: 0.8 + rnd() * 0.3 });
  }
  for (let i = 0; i < 90; i++) { const x = (rnd() - 0.5) * 30, z = 9 - rnd() * 32, s = 0.06 + rnd() * rnd() * 0.3; stones.push({ x, z, y: H.h(x, z), s, ry: rnd() * 6, sy: 0.6,
    color: 0xffffff, lum: 0.9 }); }
  const seen = (t) => t.z < 15 && inView(t.x, t.z, aspect, t.s);
  add(instanced(THREE, rockGeometry(THREE, 3, 2), gmat, stones.filter(seen).filter((_, i) => i % 10 < 10 * thin).slice(0, mob ? 30 : 70).concat(front.stones)));

  // san hô: gần dùng bản chi tiết trong ngân sách, còn lại bản nhẹ; vượt ngân sách thì bỏ cây xa nhất/nhỏ nhất
  const all = plant(B, H, (mob ? 0.85 : 1) * thin).filter(seen), dist = (t) => Math.hypot(t.x * 0.8, t.z - CAM.z) - t.s * 3;
  const score = (t) => (t.s + 0.3) ** 2 / (dist(t) + 14) ** 1.3;   // to và gần được giữ trước
  all.sort((a, b) => score(b) - score(a));
  let hiLeft = mob ? 0 : 24000, loLeft = mob ? 6500 * thin : 18000 * thin, fans = mob ? 6 : 18;
  const hi = {}, lo = {}, shade = [];
  for (const t of all) {
    if (t.kind === 'quat' && fans-- <= 0) continue;   // quạt là thẻ lá, không giảm tam giác được → giới hạn số lượng
    const m = M[t.kind], th = m.hi.index.count / 3, tl = m.lo.index.count / 3, useHi = hiLeft >= th && dist(t) < 34 && !mob && t.s > (mob ? 1.1 : 0.7);
    // san hô sừng hươu bản ít tam giác thành các tấm phẳng góc cạnh → bản nhẹ dùng san hô cành
    const low = t.kind === 'sung-huou' ? 'canh-hai-ly' : t.kind;
    if (useHi) { hiLeft -= th; (hi[t.kind] ||= []).push(t); } else if (loLeft >= tl) { loLeft -= tl; (lo[low] ||= []).push(t); } else continue;
    if (t.z > -26 && t.s > 0.45) shade.push({ x: t.x, z: t.z, r: t.s * 0.62 });
  }
  for (const t of front.corals) ((t.hi && !mob ? hi : lo)[t.kind] ||= []).push(t);
  for (const k of REEF_KINDS) {
    const m = M[k]; if (!hi[k] && !lo[k]) continue;
    const mat = lifeMaterial(THREE, patch, { map: m.map, alpha: m.alpha, foot: 0.5, sway: k === 'quat' ? 0.09 : 0, time });
    if (hi[k]) add(instanced(THREE, m.hi.clone(), mat, hi[k]), false, true);
    if (lo[k]) add(instanced(THREE, m.lo.clone(), mat, lo[k]), false, true);
    if (k === 'la' && (hi[k] || lo[k])) group.children.at(-1).userData.movable = false;   // phiến lá nhìn gần lộ cạnh: không kéo về chỗ quay phim
  }

  cover({ THREE, patch, time, B, H, seen, mob, thin, rockMat: gmat }).forEach((o, i) => add(o, true, i < 2));   // hai lớp đầu là san hô, lớp sau là đá

  // cỏ biển thành thảm trên cát, hải quỳ nép chân đá
  const grass = [], anem = [];
  for (let c = 0; c < 26; c++) {
    const cx = (rnd() - 0.5) * 32, cz = 9 - rnd() * 30, n = 4 + rnd() * 12;
    if (H.mound(cx, cz) > 0.3 || H.wall(cx, cz) > 0.1) continue;
    for (let i = 0; i < n; i++) {
      const x = cx + (rnd() - 0.5) * 3.2, z = cz + (rnd() - 0.5) * 2.4, s = 0.45 + rnd() * 0.55;
      grass.push({ x, z, y: H.h(x, z) - 0.04, s, ry: rnd() * 6.28, color: 0xffffff, lum: 0.85 + rnd() * 0.5 });
    }
  }
  const smat = lifeMaterial(THREE, patch, { vertexColors: true, sway: 0.22, time, foot: 0.45 });
  add(instanced(THREE, grassGeometry(THREE, rng(2), mob ? 10 : 16), smat, grass.filter(seen).slice(0, Math.floor((mob ? 42 : 90) * thin))), true, true);
  if (grass.length) group.children.at(-1).userData.movable = false;   // phim: lá cỏ sát máy quay thành vệt que
  for (const b of B.filter((b) => b.z > -24)) for (let i = 0; i < 4; i++) {
    const a = rnd() * 3.14, x = b.x + Math.cos(a) * b.r * (0.5 + rnd() * 0.45), z = b.z + Math.sin(a) * b.r * (0.5 + rnd() * 0.45), s = 0.3 + rnd() * 0.3;
    anem.push({ x, z, y: H.h(x, z) - 0.03, s, ry: rnd() * 6.28, color: [0xffffff, 0xf0ffe8, 0xffe4ee, 0xfff0d8][Math.floor(rnd() * 4)], lum: 1 });
  }
  const amat = patch(anemoneMaterial(THREE, time));
  add(instanced(THREE, anemoneGeometry(THREE, rng(9), mob ? 60 : 90, 4, mob ? 1.9 : 1.7), amat, anem.filter(seen).slice(0, Math.floor((mob ? 8 : 13) * thin))), true, true);
  if (anem.length) group.children.at(-1).userData.movable = false;   // phim: không kéo hải quỳ về sát máy

  const bmat = blobMaterial(THREE, patch);
  add(blobs(THREE, bmat, shade, H.h), true, true);
  group.children.at(-1).userData.movable = false;   // bóng không dời theo
  // rạn chìm: bỏ dần lớp nhỏ, rồi san hô/đá, cuối cùng chỉ còn sườn dốc mờ (đã tan trong nước thì tắt hẳn để khỏi tốn)
  const solid = group.children.filter((o) => o !== land), small = solid.filter((o) => o.userData.small);
  // biển ôn đới: bỏ sinh vật nhiệt đới, đá và cát ngả xám xanh
  const u = gmat.userData.u, warmTint = [u.uTintA, u.uTintB, u.uAlgae, u.uCrust].map((c) => c.value.clone());
  let cold = false;
  function biome(name) {
    cold = name === 'temperate';
    const set = cold ? [0xaab0a4, 0x767c70, 0x8c9a6c, 0xffffff] : null;
    [u.uTintA, u.uTintB, u.uAlgae, u.uCrust].forEach((c, i) => (set ? c.value.set(set[i]) : c.value.copy(warmTint[i])));
    for (const o of solid) if (o.userData.warm) o.visible = !cold;
  }
  return { group, heightAt: H.h, biome, update(dt, t, y = 0) {
    for (const o of solid) o.visible = y > -12 && !(cold && o.userData.warm); for (const o of small) o.visible = y > -7 && !(cold && o.userData.warm); } };
}
