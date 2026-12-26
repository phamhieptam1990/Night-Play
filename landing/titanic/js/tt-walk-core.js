// Phần thuần của đi bộ (không DOM, không three): vùng đi được có ĐỘ CAO, va chạm, trượt mép, bám thang êm. tt-walk.js dùng; scripts/titanic/check-walk.js kiểm.
export const EYE = 1.65, RADIUS = 0.28, SPEED = 2.0;
export const STEP = 0.45;                                                          // chênh sàn tối đa bước qua được (bậc cao nhất trong các khu 0,32 m)
const BODY = 0.75;                                                                 // mép thân người được chênh hơn (thang dốc bậc hẹp: bề ngang thân phủ 2–3 bậc)
const GAP = 0.06;                                                                  // nở mỗi hình chữ nhật 6 cm để khe hở nhỏ giữa các khối kề nhau không chặn người đi
const CELL = 0.5, SUB = 0.08, HALF = 0.25, NS = 4;                                 // ô lưới tra cứu; bước con tối đa; nửa cửa sổ làm mượt thang

export function makeWorld(walk) {
  const rs = (walk || []).map((r) => ({ x0: Math.min(r.x0, r.x1) - GAP, x1: Math.max(r.x0, r.x1) + GAP, z0: Math.min(r.z0, r.z1) - GAP, z1: Math.max(r.z0, r.z1) + GAP, y: r.y || 0 }));
  if (!rs.length) return { empty: true, rs };
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const r of rs) { x0 = Math.min(x0, r.x0); x1 = Math.max(x1, r.x1); z0 = Math.min(z0, r.z0); z1 = Math.max(z1, r.z1); }
  const nx = Math.floor((x1 - x0) / CELL) + 1, nz = Math.floor((z1 - z0) / CELL) + 1, grid = new Array(nx * nz);
  for (const r of rs) {
    for (let j = Math.floor((r.z0 - z0) / CELL); j <= Math.floor((r.z1 - z0) / CELL); j++)
      for (let i = Math.floor((r.x0 - x0) / CELL); i <= Math.floor((r.x1 - x0) / CELL); i++) (grid[j * nx + i] ||= []).push(r);
  }
  return { empty: false, rs, x0, z0, x1, z1, nx, grid };
}
// độ cao sàn tại (x,z) gần `ref` nhất, chênh không quá `max`; NaN = không có
export function levelAt(W, x, z, ref, max = STEP) {
  if (W.empty || x < W.x0 || x > W.x1 || z < W.z0 || z > W.z1) return NaN;
  const c = W.grid[Math.floor((z - W.z0) / CELL) * W.nx + Math.floor((x - W.x0) / CELL)];
  let y = NaN, best = max + 1e-9;
  if (c) for (let k = 0; k < c.length; k++) { const r = c[k]; if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) { const d = Math.abs(r.y - ref); if (d <= best) { best = d; y = r.y; } } }
  return y;
}
// thân người (bán kính RADIUS) lấy 5 mẫu, mẫu nào cũng phải cùng tầng: trả độ cao sàn ở tâm, NaN = không đứng được
export function fitsAt(W, x, z, ref, max = STEP) {
  if (W.empty) return ref;
  const f = levelAt(W, x, z, ref, max);
  if (f !== f) return NaN;
  const none = (a, b) => Number.isNaN(levelAt(W, a, b, f, BODY));
  if (none(x + RADIUS, z) || none(x - RADIUS, z) || none(x, z + RADIUS) || none(x, z - RADIUS)) return NaN;
  return f;
}
// bỏ qua độ cao (đám đông rải người theo mặt bằng của từng tầng)
export function fitsFlat(W, x, z) {
  const any = (a, b) => { const y = levelAt(W, a, b, 0, Infinity); return y === y; };
  return W.empty || (any(x, z) && any(x + RADIUS, z) && any(x - RADIUS, z) && any(x, z + RADIUS) && any(x, z - RADIUS));
}
// đặt vào điểm xuất phát: bị vật chặn/ngoài vùng thì tìm điểm đi được gần nhất (vòng tròn mở rộng), ưu tiên tầng gần `ref`
export function place(W, S, x, z, ref) {
  S.x = x; S.z = z; S.floor = ref; S.side = 1;
  if (!W.empty) {
    let found = false;
    for (const max of [1.8, Infinity]) {                                           // trước hết đúng tầng của điểm vào
      for (let r = 0; r <= 8 && !found; r += 0.15) for (let a = 0; a < (r ? 24 : 1); a++) {
        const px = x + Math.cos((a / 24) * 6.2832) * r, pz = z + Math.sin((a / 24) * 6.2832) * r, f = fitsAt(W, px, pz, ref, max);
        if (f === f) { S.x = px; S.z = pz; S.floor = f; found = true; break; }
      }
      if (found) break;
    }
  }
  S.y = eyeFloor(W, S);
}
function tryMove(W, S, dx, dz) {
  const f = fitsAt(W, S.x + dx, S.z + dz, S.floor);
  if (f !== f) return false;
  S.x += dx; S.z += dz; S.floor = f; return true;
}
const TURNS = [0.35, 0.7, 1.05, 1.35];
function turned(W, S, dx, dz, a) {                                                 // thử lệch a rad hai bên (bên vừa dùng trước), quãng đi = hình chiếu
  const c = Math.cos(a), s = Math.sin(a) * S.side;
  if (tryMove(W, S, (dx * c - dz * s) * c, (dz * c + dx * s) * c)) return true;
  if (tryMove(W, S, (dx * c + dz * s) * c, (dz * c - dx * s) * c)) { S.side = -S.side; return true; }
  return false;
}
function axis(W, S, dx, dz) {                                                      // trượt dọc tường thẳng theo trục mạnh hơn trước
  const min = 0.15 * Math.hypot(dx, dz), xFirst = Math.abs(dx) >= Math.abs(dz);
  for (let k = 0; k < 2; k++) {
    const useX = (k === 0) === xFirst;
    if (Math.abs(useX ? dx : dz) >= min && tryMove(W, S, useX ? dx : 0, useX ? 0 : dz)) return true;
  }
  return false;
}
function nudge(W, S, dx, dz) {                                                     // gờ răng cưa/góc đồ đạc ngay trước mặt: lách ngang tối đa 16 cm nếu sau đó đi được
  const d = Math.hypot(dx, dz);
  if (d < 1e-6) return false;
  const ux = dx / d, uz = dz / d;
  for (let o = 0.08; o <= 0.17; o += 0.08) for (let k = 0; k < 2; k++) {
    const sd = k ? -S.side : S.side, px = -uz * sd, pz = ux * sd;
    if (!Number.isNaN(fitsAt(W, S.x + px * o + ux * 0.08, S.z + pz * o + uz * 0.08, S.floor)) && tryMove(W, S, px * d * 0.8, pz * d * 0.8)) { S.side = sd; return true; }
  }
  return false;
}
// một khung: vận tốc (S.vx,S.vz) tiến dần về (tx,tz) rồi đi theo bước con; trả quãng đường thật đã đi
export function stepWalk(W, S, dt, tx, tz) {
  const stop = !tx && !tz, k = 1 - Math.exp(-dt * (stop ? 28 : 16));             // nhạy kiểu game bắn súng: 90% tốc độ trong 0,15 s, thả cần là dừng
  S.vx += (tx - S.vx) * k; S.vz += (tz - S.vz) * k;
  if (stop && Math.hypot(S.vx, S.vz) < 0.25) S.vx = S.vz = 0;
  const n = Math.max(1, Math.ceil((Math.hypot(S.vx, S.vz) * dt) / SUB)), h = dt / n, x = S.x, z = S.z;
  for (let i = 0; i < n; i++) {
    const dx = S.vx * h, dz = S.vz * h;
    if (tryMove(W, S, dx, dz) || turned(W, S, dx, dz, TURNS[0]) || axis(W, S, dx, dz) || turned(W, S, dx, dz, TURNS[1]) || turned(W, S, dx, dz, TURNS[2]) || nudge(W, S, dx, dz)
      || turned(W, S, dx, dz, TURNS[3]) || tryMove(W, S, dx * 0.25, dz * 0.25)) continue;
    const damp = Math.exp(-h * 6); S.vx *= damp; S.vz *= damp;                     // bí hẳn: giảm dần, không phanh chết
  }
  return Math.hypot(S.x - x, S.z - z);
}
// độ cao sàn "dốc hoá": trung bình sàn trong cửa sổ ±HALF theo x và theo z, bậc thang thành mặt dốc liên tục
export function eyeFloor(W, S) {
  if (W.empty) return S.floor;
  let sum = 0;
  for (let i = 0; i < NS; i++) {
    const o = ((i + 0.5) / NS) * HALF;
    for (let s = -1; s <= 1; s += 2) {
      const a = levelAt(W, S.x + s * o, S.z, S.floor), b = levelAt(W, S.x, S.z + s * o, S.floor);
      sum += (a === a ? a - S.floor : 0) + (b === b ? b - S.floor : 0);
    }
  }
  return S.floor + sum / (NS * 2);
}
export function followY(W, S, dt, reduce) { S.y += (eyeFloor(W, S) - S.y) * (1 - Math.exp(-dt * (reduce ? 60 : 36))); }
