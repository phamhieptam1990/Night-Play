// Lái bằng một ngón (thuần, không DOM): đẩy cần lệch bên nào thì góc nhìn quay êm sang đó và người đi theo cung; đâm tường thì tự xoay về phía thoáng.
// Đầu vào `inp`: sx, sy = cần ảo (phải+, tới+, có độ lớn); turn = phím quay; fwd, side = phím tiến lùi/đi ngang; drag = đang kéo nhìn.
import { fitsAt, stepWalk, followY, eyeFloor } from './tt-walk-core.js';
export const LEVELS = [2.5, 4.5, 7.0], RUN = 1.4, TOP = 8.5;                       // m/s: Chậm, Vừa, Nhanh; Shift = chạy, có trần
export const STAIR = 4.5, CLIMB = 2.4, NEAR = 1.5, CREEP = 1.5;                     // trần trên thang; tốc độ lên xuống tối đa; bắt đầu hãm khi còn NEAR m; không hãm dưới CREEP m/s
const TURNS = [1.8, 2.4, 2.4], TURN_REDUCED = 1.1, DEAD = 0.18, QUIET = 0.8;        // rad/s; vùng chết quanh hướng thẳng; giây nghỉ tự xoay sau khi vuốt nhìn
const BACK = -0.35, HELP = 1.6, clamp = (v) => Math.max(-1, Math.min(1, v));

function clear(W, S, yaw) {                                                        // đi thẳng theo yaw được bao xa (tối đa 3 m)
  let f = S.floor, d = 0;
  while (d < 3) { f = fitsAt(W, S.x + Math.cos(yaw) * (d + 0.15), S.z + Math.sin(yaw) * (d + 0.15), f); if (Number.isNaN(f)) break; d += 0.15; }
  return d;
}
let slope = 0;                                                                    // kết quả phụ của probe: độ dốc thang trong tầm (không cấp phát mỗi khung)
function probe(W, S, c, s) {                                                       // hướng đang đi: còn thoáng bao xa (tối đa NEAR) và có bậc thang trong tầm không
  let f = S.floor, d = 0;
  slope = Math.abs(eyeFloor(W, S) - S.floor) > 0.03 ? 0.5 : 0;
  while (d < NEAR) {
    const g = fitsAt(W, S.x + c * (d + 0.15), S.z + s * (d + 0.15), f);
    if (Number.isNaN(g)) break;
    f = g; d += 0.15;
    if (Math.abs(g - S.floor) > 0.05) slope = Math.max(slope, Math.abs(g - S.floor) / Math.max(d, 0.5));
  }
  return d;
}
function openSide(W, S) {                                                          // bên nào thoáng hơn: 1 = phải, -1 = trái
  let l = 0, r = 0;
  for (let a = 0.4; a < 2.5; a += 0.4) { const w = 1 - a * 0.25; r = Math.max(r, clear(W, S, S.yaw + a) * w); l = Math.max(l, clear(W, S, S.yaw - a) * w); }
  return l > r + 0.05 ? -1 : 1;
}
export function steer(W, S, inp, dt, reduce, level = 1, run = false) {
  const rate = reduce ? TURN_REDUCED : TURNS[level], ax = Math.abs(inp.sx), back = inp.sy < BACK;
  const u = ax < DEAD ? 0 : Math.sign(inp.sx) * Math.min(1, (ax - DEAD) / (1 - DEAD));
  const stickFwd = back ? inp.sy : Math.max(inp.sy, 0.35 * Math.abs(u));           // đẩy ngang hẳn: vừa quay vừa tiến chậm
  const fwd = clamp(inp.fwd + stickFwd), side = inp.side, len = Math.max(1, Math.hypot(fwd, side));
  S.quiet = inp.drag ? QUIET : Math.max(0, (S.quiet || 0) - dt);
  let want = Math.max(-rate, Math.min(rate, (inp.drag ? 0 : u * rate * (back ? 0.35 : 1)) + inp.turn * rate));
  // tự giúp khi đâm tường: đang đẩy tới mà gần như không tiến được; giữ nguyên bên đã chọn để không lắc
  const manual = u !== 0 || inp.turn !== 0, auto = !reduce && !manual && S.quiet <= 0 && fwd > 0.3;
  if (auto && S.stall > 0.15) { S.help ||= openSide(W, S); want = S.help * HELP; }
  if (!auto || S.free > 0.6) S.help = 0;
  if (S.quiet > 0) S.wz = inp.turn * rate;                                         // vuốt nhìn được ưu tiên: bỏ đà quay
  else S.wz = (S.wz || 0) + (want - (S.wz || 0)) * (1 - Math.exp(-dt * 10));
  S.yaw += S.wz * dt;
  const c = Math.cos(S.yaw), s = Math.sin(S.yaw), x = S.x, z = S.z;
  let top = Math.min(TOP, LEVELS[level] * (run ? RUN : 1));
  if (fwd || side) {                                                               // gần tường thì hãm dần; trên thang giữ mức mắt chịu được
    const free = probe(W, S, (c * fwd - s * side) / Math.hypot(fwd, side), (s * fwd + c * side) / Math.hypot(fwd, side));
    top = Math.max(Math.min(top, CREEP), top * Math.min(1, free / NEAR));
    if (slope) top = Math.min(top, STAIR, CLIMB / slope);       // thang dốc đi chậm hơn nữa
  }
  const sp = top / len;
  const moved = stepWalk(W, S, dt, (c * fwd - s * side) * sp, (s * fwd + c * side) * sp);
  const gain = (S.x - x) * c + (S.z - z) * s;                                      // quãng tiến đúng hướng nhìn
  if (fwd > 0.3 && gain < 0.35 * fwd * sp * dt) { S.stall = (S.stall || 0) + dt; S.free = 0; } else { S.stall = 0; S.free = (S.free || 0) + dt; }
  followY(W, S, dt, reduce);
  if (S.quiet <= 0 && Math.abs(fwd) > 0.2) S.pitch -= S.pitch * (1 - Math.exp(-dt * 1.2));   // đang đi: đưa mắt về ngang
  return moved;
}
