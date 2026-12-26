// Phân vai theo khu và giờ: hạng nhất / nhì / ba mặc khác nhau, tối (từ 19h) hạng nhất mặc dạ tiệc, phòng ăn/khách có phục vụ;
// xếp người vào ghế của khu (lưới tên tt-seat) và chọn động tác ngồi.
import * as THREE from 'three';

const hash = (n) => { const s = Math.sin(n * 63.7 + 11.9) * 43758.5453; return s - Math.floor(s); };
export const isEvening = (hour) => hour >= 19 || hour < 5;
const INDOOR = new Set(['dining', 'lounge', 'smoke']);
const SHARE = { dining: 0.85, lounge: 0.68, smoke: 0.68, gather3: 0.5 };                     // phần khách ngồi

// khu thuỷ thủ đoàn: kiểu người lần lượt theo danh sách ('c' sĩ quan, 'sa' thuỷ thủ, 'm2' nhân viên bưu điện)
const CREW = { captain: ['c'], 'boat-deck-bridge': ['c', 'sa'], marconi: ['c'], engine: ['sa', 'c', 'sa'], 'dynamo-room': ['sa', 'c'], mail: ['m2'],
  cargo: ['sa'], forecastle: ['sa', 'sa', 'c'], 'crows-nest': ['sa'], galley: ['k'] };
const SECOND = new Set(['dining-2', 'smoking-2', 'library-2', 'stair-2', 'cabin-2', 'promenade-b']);
const dress = (plan, id, group, hour) => {
  const eve = group !== 'deck' && isEvening(hour) && !SECOND.has(id);
  return plan.kind === 'p' ? ['p3m', 'p3f'] : SECOND.has(id) ? ['m2', 'f2'] : eve ? ['me', 'fe'] : ['m', 'f'];
};
const variety = (people) => { const count = {}; people.forEach((p) => { p.v = (count[p.kind] = (count[p.kind] ?? -1) + 1) % 3; }); };

// đổi kiểu 'm'/'f'/'c' của lịch cũ thành kiểu người đúng hạng, đúng giờ; giữ nguyên số người và chỗ đứng
export function cast(people, plan, id, group, hour) {
  if (CREW[id] && plan.kind !== 's') { people.forEach((p, i) => (p.kind = CREW[id][i % CREW[id].length])); return variety(people); }
  const [man, woman] = dress(plan, id, group, hour);
  const indoor = INDOOR.has(group) && !/stair/.test(id), crew = { c: 'sa', k: 'k', s: 's' }[plan.kind];
  const gentlemen = /^smoking/.test(id);                                      // phòng hút thuốc 1912 chỉ dành cho nam
  let waiters = indoor ? Math.max(1, Math.round(people.length / 9)) : 0;
  people.forEach((p, i) => {
    if (crew) p.kind = crew;
    else if (p.kind === 'c' && indoor && waiters > 0) { p.kind = 'w'; waiters--; }
    else if (p.kind === 'c') p.kind = indoor || plan.kind === 'p' ? man : 'c';
    else p.kind = !gentlemen && (p.kind === 'f' || (plan.kind === 'p' && hash(i * 7) < plan.fem)) ? woman : man;
  });
  for (let i = 0; waiters > 0 && i < people.length; i++) if (people[i].kind === man) { people[i].kind = 'w'; waiters--; }
  if (!crew && !indoor && plan.kind !== 'p' && people.length > 1) people[1].kind = 'c';      // boong, cầu thang: luôn có một sĩ quan
  // trẻ em: chỉ trên boong và khu hạng ba, ban ngày
  if (!crew && (group === 'deck' || plan.kind === 'p') && hour >= 8 && hour < 19) {
    people.forEach((p, i) => { if (i % 6 === 2 && (p.kind === man || p.kind === woman)) p.kind = i % 12 === 2 ? 'bo' : 'gi'; });
  }
  variety(people);
}
// một chỗ đứng dựng sẵn trong khu (spot.kind 'm' | 'f' | 'c' | 'k' | 's' | 'p')
export function castSpot(spot, i, plan, id, group, hour) {
  const [man, woman] = dress(spot.kind === 'p' ? { kind: 'p' } : plan, id, group, hour);
  if (spot.kind === 'm') return man;
  if (spot.kind === 'f') return /^smoking/.test(id) ? man : woman;
  if (spot.kind === 'p') return hash(i * 7 + 3) < 0.45 ? woman : man;
  if (spot.kind === 'c' && (CREW[id]?.[0] === 'c' || group === 'deck')) return 'c';
  if (spot.kind === 's') return 'sa';                                        // thợ máy ngoài buồng nồi hơi: không cầm xẻng
  return spot.kind === 'c' ? (CREW[id]?.[0] || 'sa') : spot.kind;
}
// ghế trong khu (toạ độ thế giới): {x, y, z, ry, seat = cao mặt ngồi, dine = ghế bàn ăn}
export function seatsOf(group) {
  const out = [], m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  group.updateMatrixWorld(true);
  group.traverse((o) => {
    if (o.name !== 'tt-seat') return;
    for (let i = 0; i < (o.count || 1); i++) {
      if (o.isInstancedMesh) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); } else m.copy(o.matrixWorld);
      m.decompose(p, q, s);
      out.push({ x: p.x, y: p.y, z: p.z, ry: new THREE.Euler().setFromQuaternion(q, 'YXZ').y, ...o.userData });
    }
  });
  return out;
}
// khách ngồi: ghế trống gần chỗ theo lịch nhất; người thứ hai của cặp ngồi cùng bàn với người thứ nhất
export function seatGuests(people, seats, group, spawn) {
  const free = seats.filter((s) => Math.hypot(s.x - spawn.x, s.z - spawn.z) > 1.6), guests = people.filter((p) => !['w', 'c', 'bo', 'gi'].includes(p.kind));
  const n = Math.min(free.length, Math.round(guests.length * (SHARE[group] || 0)));
  let mate = null;
  for (let i = 0; i < n; i++) {
    const p = guests[i], at = mate || p;
    let best = -1, bd = 1e9;
    free.forEach((s, k) => { const d = Math.hypot(s.x - at.x, s.z - at.z); if (d < bd && d > 0.55) { bd = d; best = k; } });
    if (best < 0) break;
    const s = free.splice(best, 1)[0], pair = mate && bd < 2.6;
    Object.assign(p, { x: s.x, y: s.y, z: s.z, ry: s.ry, yaw: s.ry, seated: true, act: s.dine ? (hash(i * 3) < 0.6 ? 'sitdine' : 'sit') : 'sit', seat: s.seat });
    if (pair) { p.act = 'sittalk'; if (hash(i * 5) < 0.5) mate.act = 'sittalk'; }
    mate = mate ? null : p;
  }
}
