// Phim từng loài Rừng Xanh: mỗi loài sống ở đâu (đất / cành / treo / bay / đàn), quay ở độ cao nào, ngày hay đêm, chuỗi cú máy.
// TUNE: chỉnh riêng từng loài (mô hình, dáng, clip, chỗ đứng) sau khi soi ảnh.
import { aliasOf, lengthM, range, stance } from '../rx-alias.js';
import { PERCHES } from '../env/perch.js';
import { OPTS } from '../rx-models.js';

export const TRUNK_X = -6;               // cổ thụ lùi sang trái làm hậu cảnh
export const TINY_M = 0.12;              // nhỏ hơn thì đậu trên một phiến lá, máy vào sát (macro)
const WALKERS = new Set(['walk4', 'crawl']);

const TUNE = {
  // mô hình dáng ĐẬU: cho đậu trên cành, không treo giữa trời
  'dai-bang-harpy': { hab: 'perch' }, 'cu-lon': { hab: 'perch' }, yeng: { hab: 'perch', tint: [2.6, 2.6, 2.9], rough: 0.75 },
  'gau-nau': { tint: [2.1, 1.5, 0.95] },   // ảnh da quá tối, gấu nâu nhìn thành gấu đen
  'tu-can-toco': { hab: 'fly' }, 'khuou-mao-trang': { hab: 'fly' }, 'vet-do-ara': { hab: 'fly' },   // không có dáng đậu cụp cánh đặt đúng cành: cho bay
  'vet-amazon': { hab: 'perch', clip: /Iddle$/ },   // đậu cụp cánh: dáng mập, đuôi ngắn mới ra vẹt Amazon
  // voọc đứng dọc cành (hơi chếch về máy) để đuôi vắt sang một bên rồi rủ xuống, không xuyên cành
  'voc-mong-trang': { spot: { yaw: 0.75 } }, 'voc-cha-va-chan-nau': { spot: { yaw: 0.75 } }, 'voc-cha-va-chan-xam': { spot: { yaw: 0.75 } }
};

const SEQ = {
  floor: ['explore', 'head', 'track', 'wide'],
  perch: ['explore', 'head', 'low', 'wide'],
  hang: ['explore', 'head', 'front', 'wide'],
  fly: ['explore', 'low', 'track', 'head', 'wide'],
  tiny: ['explore', 'head', 'top', 'wide'],
  swarm: ['explore', 'front', 'wide']
};

function habitat(sp) {
  if (sp.id === 'dom-dom') return 'swarm';
  if (sp.id === 'luoi-ba-ngon') return 'hang';
  const st = stance(sp, 0);
  return st === 'floor' ? 'floor' : st === 'fly' ? 'fly' : 'perch';
}
const nearest = (v) => PERCHES.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));

// night: cảnh đang là đêm (loài cả ngày lẫn đêm thì theo trang)
export function planOf(sp, night, meta) {
  const tune = TUNE[sp.id] || {}, hab = tune.hab || habitat(sp), r = range(sp), mid = (r.min + r.max) / 2;
  const model = aliasOf(sp).model, L = lengthM(sp, meta), tiny = hab !== 'swarm' && L < TINY_M;
  let spot;
  if (hab === 'floor') spot = { x: -0.3, y: tiny ? 0.45 : 0, z: 0.3, yaw: 0.12 };   // né các cụm nấm và đá của nền rừng
  else if (hab === 'perch') spot = { x: TRUNK_X + 4.9, y: nearest(mid), z: -0.05, yaw: -0.2 };
  else if (hab === 'hang') spot = { x: TRUNK_X + 4.9, y: nearest(mid), z: 0.42, yaw: -1.3 };
  else if (hab === 'swarm') spot = { x: 0.8, y: 1.3, z: 0, yaw: -0.3 };
  else spot = { x: 0.8, y: Math.min(50, Math.max(2.8, mid)), z: 2.2, yaw: -0.45 };   // trước dây leo (z < -0,9)
  if (tune.spot) spot = { ...spot, ...tune.spot };
  if (meta?.sink && hab !== 'fly') spot.y -= meta.sink;   // đuôi rủ dưới bàn chân: hạ để chân đặt đúng mặt cành
  return {
    hab, tiny, model, len: tune.len || 1, minDist: tiny ? Math.max(0.025, L * 3) : undefined, depth: spot.y, spot, night: sp.active === 'dem' ? true : sp.active === 'ngay' ? false : !!night,
    floor: hab !== 'fly' && hab !== 'swarm' && hab !== 'hang', wave: 'none', host: tiny ? 'leaf' : null, seq: tune.seq || (tiny ? SEQ.tiny : SEQ[hab]),
    walk: hab === 'floor' && !tiny && WALKERS.has(sp.move), clip: tune.clip || OPTS[model]?.clip,
    rot: tune.rot, pitch: tune.pitch, tint: tune.tint, rough: tune.rough, smooth: tune.smooth, light: tune.light,
    idle: tune.idle
  };
}
