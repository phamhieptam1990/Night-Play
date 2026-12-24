// Bố cục một cảnh: chủ thể chính chiếm khoảng một phần ba khung, loài nhỏ ở gần máy quay, loài phụ lùi/tiến theo lớp chiều sâu
// (mỗi con một khoảng z riêng nên không bao giờ xuyên nhau). Đơn vị cảnh = mét, đúng chiều dài thật.
export const CAM_Z = 16, FOV = 55;
const TV = Math.tan((FOV * Math.PI) / 360), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const halfW = (dist, aspect) => TV * aspect * dist;
export const halfH = (dist) => TV * dist;

// khoảng cách để con dài L chiếm phần f bề ngang
const distFor = (L, f, aspect) => L / (f * 2 * TV * aspect);

// items: [{ len, mode, half:{x,y,z} }] — phần tử đầu là chủ thể. Trả về { eye, target, paths[], far, floor }
// vary 0..1 (theo độ sâu): đổi cỡ, chỗ đứng và góc nhìn để chủ thể không lúc nào cũng giữa khung cùng một cỡ
export function compose(THREE, items, { aspect, floorAt, needFloor, anemone, side, vary = 0.5 }) {
  const tall = aspect < 0.9, hero = items[0], big = hero.len >= 2.5, near_ = 0.78 + vary * 0.55, lat = 0.5 + (1 - vary) * 1.6;
  const frac = (hero.len >= 10 ? (tall ? 0.95 : 0.46) : big ? (tall ? 0.68 : 0.34) : tall ? 0.5 : hero.len < 0.6 ? 0.3 : 0.25) * near_;
  const onFloor = needFloor && (anemone || ['still', 'crawl'].includes(hero.mode) || floorAt(0, 9) != null);
  let D = clamp(Math.max(distFor(hero.len, frac, aspect), (hero.half.y * 2) / (0.62 * TV)) * (hero.trait?.far || 1), 0.85, 25);
  if (hero.calm) D = Math.min(28, D * 1.8);
  if (anemone) D = tall ? 0.95 : 0.8;   // ghé sát: cá hề chỉ dài 11 cm
  if (hero.swarm) D = tall ? 2.4 : 1.9;
  const low = onFloor && (anemone || hero.swarm || ['still', 'crawl'].includes(hero.mode) || D < 7);
  const eye = new THREE.Vector3(0, 0, CAM_Z), target = new THREE.Vector3(0, 0, CAM_Z - D), S = new THREE.Vector3();
  if (low) {
    const sz = CAM_Z - 6, f = floorAt(0, sz) ?? -3.6, lift = anemone ? 0.17 : hero.swarm ? 0.45 : Math.max(hero.half.y * 1.1, D * 0.06);
    S.set(side * halfW(D, aspect) * 0.12 * lat, f + lift, sz);
    // máy đặt thấp, nhìn gần như ngang: chân trời quanh giữa khung để còn thấy vách rãnh, ống khói phía xa
    const under = floorAt(0, sz + D);   // con lơ lửng được nâng theo nền dưới máy quay, khỏi tụt xuống mép dưới khung
    if (under != null && !['still', 'crawl'].includes(hero.mode) && !anemone && !hero.swarm) S.y = Math.max(S.y, under + 0.45 - D * 0.1);
    eye.set(0, S.y + D * (anemone ? 0.24 : 0.17), sz + D);
    if (under != null) eye.y = Math.max(eye.y, under + 0.22);
    target.set(S.x * 0.4, anemone ? S.y + D * 0.08 : eye.y + D * 0.035, sz);
  } else {
    S.set(side * halfW(D, aspect) * (big ? 0.08 : 0.16) * (tall ? 1 : lat), -halfH(D) * (vary - 0.3) * 0.34, CAM_Z - D);
    if (needFloor) { const f = floorAt(S.x, S.z); if (f != null) S.y = Math.max(S.y, f + hero.half.y + 0.4); }
    target.set(S.x * 0.35, Math.max(0, S.y * 0.5), S.z);
  }
  const depthOf = (z) => eye.z - z, camY = (dist) => eye.y + (target.y - eye.y) * (dist / Math.max(0.5, eye.z - target.z));
  const paths = [pathFor(THREE, hero, S, D, aspect, side, true)];
  if (hero.calm) { paths[0].az *= 0.2; paths[0].w *= 0.6; }
  let near = depthOf(S.z) - paths[0].zr, far = depthOf(S.z) + paths[0].zr, n = 0;
  for (const it of items.slice(1)) {
    const zr = it.len * 0.6 + 0.12, want = distFor(it.len, (tall ? 0.24 : 0.13) * (it.sp.decor ? 0.6 : 1) * (it.calm ? 0.55 : 1), aspect);
    let d2 = want, gap = 0.2 + D * 0.04;
    if (want < D && near - zr - gap > 0.8) { d2 = Math.min(want, near - zr - gap); near = d2 - zr; } else { d2 = clamp(Math.max(want, far + zr + gap), 0.8, 30); far = d2 + zr; }
    const sx = (n % 2 ? side : -side) * (it.sp.decor ? 0.7 : 1), sy = n % 2 ? -0.26 : 0.24, C = new THREE.Vector3(sx * halfW(d2, aspect) * 0.4, camY(d2) + halfH(d2) * sy, eye.z - d2);
    if (it.mode === 'crawl' || it.mode === 'still' || (low && it.mode === 'hover')) C.y = (floorAt(C.x, C.z) ?? -3.6) + it.half.y + (it.mode === 'hover' ? 0.12 : 0);
    const path = pathFor(THREE, it, C, d2, aspect, -side, false);
    if (it.calm) { path.az *= 0.2; path.w *= 0.6; }
    paths.push(path); n++;
  }
  return { eye, target, paths, far, hero: S, dist: D, floor: low };
}
function pathFor(THREE, it, C, D, aspect, side, hero) {
  const W = halfW(D, aspect), L = it.len, mode = it.mode || (L >= 2.5 ? 'pass' : 'loop');
  const p = { mode, C: C.clone(), dir: side < 0 ? 1 : -1, yaw: side < 0 ? -0.45 : Math.PI + 0.45, halfW: W, len: L, tilt: it.trait?.tilt || 0,
    dive: it.trait?.dive || 0, u: 0, ax: 0, ay: 0, az: 0, w: 0, zr: L * 0.55 + 0.1 };
  if (mode === 'pass') {   // đi trọn bề ngang trong khoảng 40 giây; vòng lại ngoài khung
    p.az = Math.min(D * 0.14, L * 0.5); p.ay = Math.min(halfH(D) * 0.08, L * 0.15); p.end = W + L * 0.7;
    p.w = Math.min(1.6, Math.max(0.25, W * 1.5 / 40)); p.u = -W * (hero ? (aspect < 0.9 ? 0.75 : 0.42) : 0.7); p.slope = 0.26; p.zr = p.az + L * 0.4 + p.end * p.slope * 0.6;
  } else if (mode === 'loop') {
    p.ax = clamp(W * (hero ? (aspect < 0.9 ? 0.3 : 0.42) : 0.24), Math.min(L * 1.4, W * 0.4), W * 0.6); p.az = Math.min(p.ax * 0.8, D * 0.3); p.ay = Math.min(halfH(D) * 0.1, L * 0.4);
    p.w = clamp((0.18 + L * 0.18) / Math.max(p.ax, 0.1), 0.1, 0.7); p.u = hero ? -1.9 : Math.random() * 6.28; p.zr = p.az + L * 0.5;
  } else if (mode === 'hover') {
    p.ax = Math.min(W * 0.14, L); p.ay = Math.min(halfH(D) * 0.05, L * 0.15); p.az = Math.min(D * 0.06, L * 0.4); p.zr = p.az + L * 0.55;
  } else { p.ax = mode === 'crawl' ? L * 0.5 : 0; p.zr = L * 0.6; }
  return p;
}
