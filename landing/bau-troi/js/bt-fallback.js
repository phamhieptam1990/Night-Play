// Hình khối dự phòng cho loài chưa có .glb: thân mềm có đổ bóng (Lambert flat) từ kp-motion 'fly', chọn dáng theo nhóm (chim / dơi / côn trùng / lượn) và màu theo loài.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
import { makeMotionMaterial, makeInstanced } from '../../kham-pha/engine/fauna/kp-motion.js';
import { birdGeometry } from './bt-birdgeo.js';
import { displayLen, wingM } from './bt-data.js';

const COLOR = { 'buom-phuong-polytes': 0x1b1b2a, 'buom-phuong-agamemnon': 0x6fd05a, 'chuon-chuon-ngo': 0xd98a2b, 'boi-ca-thuong': 0x1fa6c9, 'ca-chuon': 0x5f8fb8,
  'ran-bay': 0x3f7f4a, 'en-nha': 0x1c2f66, 'yen-hang': 0x5b5148, 'yen-himalaya': 0x4a4540, 'yen-thuong': 0x4a4238, 'hai-au-lon': 0xf1f1ee, 'nhan-bien-bac-cuc': 0xeaeaea,
  'soc-bay-lon': 0x8a5a3a, 'co-trang': 0xf4f4f0, 'sau-dau-do': 0x9aa3ad, 'co-thia-mat-den': 0xf0f0ec, 'choat-moi-thang-duoi-van': 0xb87a4a, 'choat-lon-mo-vang': 0x8a6a4a,
  're-mo-thia': 0x9a7a5a, 'seu-co-dau': 0x9aa0ac, 'thien-nga-hu': 0xf2f2ef, 'ken-ken-rau': 0xb86a3a, 'choc-nui-alpine': 0x1c1c22, 'dai-bang-bien-bung-trang': 0xe8e8e2 };
const GROUP = { chim: 0x6b5a4a, 'con-trung': 0xd0902a, doi: 0x3c2f2a, luon: 0x7a6a4a };
const lift = (c) => { const k = 0.8; return (Math.round(((c >> 16) & 255) * k + 46) << 16) | (Math.round(((c >> 8) & 255) * k + 46) << 8) | Math.round((c & 255) * k + 46); };
export const colorOf = (sp) => lift(COLOR[sp.id] ?? GROUP[sp.group] ?? 0x888888);
// nhóm → tần số/biên độ vỗ cánh + tỉ lệ thân (dài, cao, sải)
function style(sp) {
  if (sp.flight === 'luot') return { freq: 0.001, amp: 0, k: [1, 1, 1.2] };
  if (sp.group === 'doi') return { freq: 3.2, amp: 0.75, k: [0.85, 1, 1.25] };
  if (sp.group === 'con-trung') return { freq: sp.id.startsWith('ong') || sp.id.startsWith('chuon') ? 14 : 5, amp: 0.95, k: [0.8, 1, 1.1] };
  if (sp.flight === 'luon') return { freq: 0.8, amp: 0.25, k: [1, 1, 1.15] };
  if (sp.flight === 'lo-lung') return { freq: 11, amp: 0.7, k: [1, 1, 0.9] };
  return { freq: 2.4, amp: 0.55, k: [1, 1, 1] };
}
const BASE = 3.6;   // sải cánh của khối chim chuẩn (đơn vị)
export function fallbackMesh(sp, geo) {   // geo: hình học chim thật (từ .glb) thay cho khối tấm phẳng
  const s = style(sp), m = new THREE.Mesh(geo || birdGeometry(), makeMotionMaterial('fly', { color: colorOf(sp), freq: s.freq, amp: s.amp, phase: Math.random() * 6 })), L = displayLen(wingM(sp)) / BASE;
  m.frustumCulled = false; m.userData.kind = 'fly'; m.userData.k = s.k.map((v) => v * L); m.scale.set(...m.userData.k); return m;
}
// đàn: một InstancedMesh (hình học riêng nếu truyền vào, ví dụ hình tĩnh của .glb)
export function fallbackFlock(sp, n, opts = {}) {
  const s = style(sp), m = makeInstanced('fly', n, { color: opts.color ?? colorOf(sp), freq: s.freq, amp: s.amp, geometry: opts.geometry || birdGeometry(), map: opts.map });
  m.userData.unit = displayLen(wingM(sp)) / BASE; return m;
}
