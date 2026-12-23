// Hình khối dự phòng cho loài chưa có .glb: thể tích mềm có đổ bóng (không tấm phẳng) từ hình mẫu của engine + thân giun dựng riêng; chuyển động bằng shader chung kp-motion.
// Hình học tạo một lần cho mỗi kiểu rồi dùng chung; màu theo loài/nhóm. Kích thước thật hiển thị bằng displayLen (ld-data).
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { makeMotionMaterial } from '../../kham-pha/engine/fauna/kp-motion.js';
import { modelGeometry } from '../../kham-pha/engine/fauna/kp-models.js';
import { displayLen, lenM } from './ld-data.js';

const COLOR = {
  'giun-que': 0xd9a09a,
  'kien-lua-nhiet-doi': 0xb5421f,
  'moi-macrotermes': 0xe8d9b0,
  'chuot-chui': 0x4a4a52,
  'cho-dong-co': 0xb08a5a,
  'tho-chau-au': 0x9a8a78,
  'dui-moc': 0x3b3128,
  'te-te-java': 0x6a5a48,
  'de-dui': 0x6a4a2a,
  'doi-nep-mui': 0x6b5a4c,
  'doi-canh-dai': 0x5a4a44,
  'doi-duoi-tu-do': 0x7a6858,
  'doi-stoliczka': 0x6a5848,
  'ca-mu-mexico': 0xf0d8d0,
  olm: 0xf2d6c8,
  'nhen-hang': 0xe6dccc,
  'bo-leptodirus': 0xc9a46a,
  'yen-hang': 0x5b5148,
  niphargus: 0xf4e8dc,
  'remipede-tulum': 0xf0e4d8,
  'kyong-mu-texas': 0xf2dcd0,
  proasellus: 0xece0d0,
  'ca-ham-sat': 0x6f7f6a
};
const GROUP = {
  giun: 0xd9a09a,
  'con-trung': 0x7a5a3a,
  thu: 0x8a7a68,
  doi: 0x62544a,
  ca: 0xe8d4cc,
  'luong-cu': 0xf0d8cc,
  nhen: 0xd8cfc0,
  chim: 0x5b5148,
  'giap-xac': 0xe8dccc,
  'ca-co': 0x6f7f6a
};
const lift = (c) => {
  const k = 0.82;
  return (Math.round(((c >> 16) & 255) * k + 38) << 16) | (Math.round(((c >> 8) & 255) * k + 38) << 8) | Math.round((c & 255) * k + 38);
};
export const colorOf = (sp) => lift(COLOR[sp.id] ?? GROUP[sp.group] ?? 0x9a8f80);
// thân giun/lươn: chuỗi elip thon dần dọc +x (dài 2 đơn vị, mũi +x); aM.x = 1 để shader 'swim' uốn thân
function wormGeo(len = 2, thick = 0.1) {
  const parts = [],
    n = 14;
  let P = [],
    N = [],
    M = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1),
      r = thick * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.05 + 0.05))),
      g = new THREE.SphereGeometry(1, 8, 6)
        .scale((len / n) * 0.85, r, r)
        .translate(-len / 2 + u * len, 0, 0)
        .toNonIndexed();
    parts.push(g);
  }
  for (const g of parts) {
    const p = g.attributes.position.array,
      nn = g.attributes.normal.array;
    for (let i = 0; i < p.length; i++) {
      P.push(p[i]);
      N.push(nn[i]);
    }
    for (let i = 0; i < p.length / 3; i++) M.push(1, 0, 0);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  out.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3));
  return out;
}
const cache = {},
  geo = (k) => (cache[k] ||= k === 'worm' ? wormGeo() : k === 'eel' ? wormGeo(2.2, 0.17) : modelGeometry(k));
// kiểu hình + kiểu chuyển động theo loài
const SHAPE = (sp) =>
  sp.move === 'worm'
    ? ['worm', 'swim']
    : sp.id === 'olm'
      ? ['eel', 'swim']
      : sp.move === 'swim'
        ? sp.group === 'giap-xac'
          ? ['crawl', 'crawl']
          : ['swim', 'swim']
        : sp.move === 'fly'
          ? ['fly', 'fly']
          : sp.move === 'hop'
            ? ['hop', 'hop']
            : sp.move === 'walk4' || sp.move === 'burrow'
              ? ['walk4', 'walk4']
              : sp.fossil
                ? ['swim', 'swim']
                : ['crawl', 'crawl'];
const FAC = { worm: 2, eel: 2.2, swim: 2.7, fly: 3.6, hop: 2.1, walk4: 2.6, crawl: 1.8 };
export function fallbackMesh(sp) {
  const [shape, kind] = SHAPE(sp),
    mat = makeMotionMaterial(kind, { color: colorOf(sp), phase: Math.random() * 6, freq: kind === 'fly' ? 3.2 : kind === 'crawl' ? 3 : undefined }),
    m = new THREE.Mesh(geo(shape), mat);
  m.frustumCulled = false;
  m.userData.k = displayLen(lenM(sp)) / FAC[shape];
  m.scale.setScalar(m.userData.k);
  return m;
}
