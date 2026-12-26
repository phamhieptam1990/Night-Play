// Ráp cổ + ngực áo cho từng người theo spec.yoke: vỏ ngực (sơ mi, gi-lê, ve, thân áo), cổ cứng / cổ ren, cổ bẻ áo khoác, cà vạt, cúc.
const P = require('./props'), N = require('./neckwear'), { table, step, clamp } = require('./util');
function chest({ spec, parts, bi, L, head, J, torso }) {
  const Y = spec.yoke, main = parts.filter((p) => p.slot === 'main'), neckZ = J('neck_01')[2] + 0.16;
  const ring = N.neckRing(head, L, neckZ, ...spec.neckline, Y.height, Y.snug);
  const env = N.envelope(torso, main, L, neckZ, ring);
  const skinAt = N.weightField(env, ring, neckZ, torso, main);   // phải trước trim: lấy trọng số từ áo còn nguyên
  N.trim(env, main);
  // áo mua sẵn dưới vỏ cử động cùng trọng số với vỏ: khác trọng số thì khi buông tay vai áo trồi lên, xé vỏ thành vạt rời
  for (const p of main) p.vw = p.v.map((v, i) => (N.under(env, v) ? skinAt(v) : p.vw[i]));
  const push = (m, color, extra = {}) => {
    m.vw = m.v.map((v) => skinAt(v, extra.neck));
    Object.assign(m, { slot: 'solid', color, paint: { color, grain: extra.grain ?? 0.07 }, keepFar: true, noOcclude: true, ...extra }); parts.push(m); return m;
  };
  const yAt = (t) => env.point(0, t)[1];
  // nửa rộng theo độ cao: sơ mi (b1), gi-lê (b2), ve (b3)
  const top = L.neckY - 0.33, brk = L.shY + Y.brk, bottom = yAt(1);
  const shirtW = (y) => Y.v * Math.pow(clamp((y - (L.shY + (Y.shirtBrk ?? Y.brk))) / (top - L.shY - (Y.shirtBrk ?? Y.brk))), 0.8);
  const vestW = (y) => (Y.vest ? Math.max(shirtW(y), table(Y.open(L), y)) : shirtW(y));
  const lapW = (y) => Y.lapel * step(bottom - 0.45, brk + 0.75, y) * (1 - 0.45 * Math.exp(-(((y - (top - 0.34)) / 0.07) ** 2)));
  const line = (f) => { const tab = Array.from({ length: 41 }, (_, j) => { const t = j / 40; return [t, N.angleFor(env, t, f(yAt(t)))]; }); return (t) => table(tab, t); };
  const a1 = line(shirtW), a2 = line(vestW), a3 = line((y) => vestW(y) + lapW(y)), neg = (f) => (t) => -f(t);
  if (Y.v) push(N.panel(env, neg(a1), a1, 14, 28, 0), Y.shirt, { grain: 0.05 });
  if (Y.vest) for (const [p, q] of [[a1, a2], [neg(a2), neg(a1)]]) push(N.panel(env, p, q, 5, 28, 0.012), Y.vest, { grain: 0.3 });
  if (Y.lapel) for (const s of [1, -1]) {
    const inner = s > 0 ? a2 : neg(a3), outer = s > 0 ? a3 : neg(a2);
    push(N.panel(env, inner, outer, 6, 30, (u) => 0.055 + 0.02 * Math.sin(u * Math.PI)), Y.lapelColor);
    // mép ve sẫm: tách ve khỏi thân áo khi nhìn xa
    const rim = s > 0 ? a3 : neg(a3); push(N.panel(env, (t) => rim(t) - 0.016, (t) => rim(t) + 0.016, 1, 30, 0.062), Y.seam);
  }
  // thân áo lấn vào dưới ve: hai tấm chia hàng khác nhau, khít mép thì hở khe nhìn thấy áo trong
  const under = (t) => (Y.lapel || Y.v ? Math.max(0.05, a3(t) - 0.14) : 0), coat = N.panel(env, under, (t) => N.TAU - under(t), 72, 20, 0.022);
  coat.vw = coat.v.map((v) => skinAt(v));
  Object.assign(coat, { slot: 'yoke', paint: { color: Y.coat, grain: 0.14 }, keepFar: true }); parts.push(coat);
  // cổ bẻ áo khoác: dải nằm sát trên vỏ, từ khe ve vòng ra gáy
  const g0 = a2(0.02) + 0.05, fall = (t0, t1, lift) => N.panel(env, () => g0, () => N.TAU - g0, 64, 3, lift, t0, t1);
  if (Y.lapel) { push(fall(0.0, Y.fall, (u, t) => 0.085 - 0.02 * (t / Y.fall)), Y.lapelColor); push(fall(Y.fall - 0.008, Y.fall + 0.022, 0.062), Y.seam); }
  // cổ cứng / cổ ren
  if (!Y.noCollar) push(N.stand(ring, neckZ, Y.gap), Y.collar, { neck: true, grain: Y.lace ? 0.16 : 0.03 });
  const band = (k0, k1, color, off = 0.008) => push(N.stand({ r: (a) => ring.r(a) + off + 0.02 * (1 - k0), yb: (a) => ring.yb(a) + ring.h * k0, h: ring.h * (k1 - k0) },
    neckZ, 0, [[0, 0], [0.5, 0], [1, 0]]), color, { neck: true, grain: 0.05, keepFar: false });
  if (Y.lace) { band(0.12, 0.17, '#c9bfa6', 0.012); band(0.45, 0.5, '#c9bfa6', 0.008); band(0.9, 0.97, '#f4eede', 0.006); }
  // lót trong khe cổ (cùng màu sơ mi): nhìn vào khe trước không thấy rỗng
  if (Y.gap) push(N.stand({ r: (q) => ring.r(q) - 0.01, yb: (q) => ring.yb(q) - 0.14, h: ring.h * 0.75 + 0.14 }, neckZ, 0, [[0, 0.02], [0.5, 0], [1, 0]]), Y.collarShade, { neck: true, grain: 0.02 });
  // cánh cổ gập nhỏ hai bên khe trước
  if (Y.wings) for (const s of [-1, 1]) {
    const at = (a, k, out) => { const r = ring.r(a) + out; return [s * Math.sin(a) * r, ring.yb(a) + ring.h * k, neckZ + Math.cos(a) * r]; };
    const m = P.mesh(); P.fan([at(Y.gap, 0.95, 0.014), at(Y.gap + 0.3, 1.0, 0.014), at(Y.gap + 0.22, 0.82, 0.045), at(Y.gap + 0.08, 0.68, 0.055)], m);
    push(m, Y.collarShade, { neck: true, grain: 0.02 });
  }
  if (Y.tie) necktie(env, ring, neckZ, Y, push, shirtW);
  if (Y.bow) bowtie(env, ring, neckZ, Y, push);
  if (Y.shawl) shawl(env, Y, push);
  if (Y.pearls) { const m = P.mesh(); for (let i = -13; i <= 13; i++) { const a = i * 0.1, p = env.point(a, 0.1 + 0.3 * Math.pow(Math.cos(a * 1.15), 3), 0.045); P.ball(p, 0.045, 1, 1, 1, m, 6); }
    push(m, Y.pearls, { grain: 0, keepFar: false }); }
  if (Y.studs) { const m = P.mesh(); for (let k = 0; k < 3; k++) { const p = env.point(0, 0.22 + k * 0.22, 0.02); P.disc(p, 0.032, [0, 0.2, 1], m, 8); } push(m, Y.studs, { keepFar: false }); }
  // da dưới cổ bỏ hẳn (vỏ che kín), không còn gì ló qua mép
  P.clip(head, (v) => ring.yb(Math.atan2(v[0], v[2] - neckZ)) + (Y.snug ? 0.22 : 0.09) - v[1]);
  return env;
}
function necktie(env, ring, neckZ, Y, push, shirtW) {
  const y = ring.yb(0) + 0.02;
  // mặt sơ mi ngay dưới cổ: nút cà vạt nằm hẳn phía trước mặt này
  let tk = 0; while (tk < 1 && env.point(0, tk)[1] > y - 0.12) tk += 0.01;
  const zf = Math.max(ring.r(0) + neckZ, env.point(0, tk)[2]);
  const knot = P.mesh();
  const front = [[-0.11, y + 0.07, zf + 0.05], [0.11, y + 0.07, zf + 0.05], [0.07, y - 0.17, zf + 0.09], [-0.07, y - 0.17, zf + 0.09]];
  const back = front.map(([x, yy]) => [x * 0.8, yy, zf - 0.04]);
  P.fan(front, knot);
  for (let i = 0; i < 4; i++) P.fan([front[i], back[i], back[(i + 1) % 4], front[(i + 1) % 4]], knot);
  push(knot, Y.tie, { grain: 0.1, neck: true });
  let end = 0; while (end < 1 && shirtW(env.point(0, end)[1]) > 0.07) end += 0.02;
  let t0 = 0; while (t0 < end && env.point(0, t0)[1] > y - 0.15) t0 += 0.01;
  const blade = P.mesh(), rows = 12;
  for (let j = 0; j <= rows; j++) {
    const k = j / rows, t = t0 + (end - t0) * k, w = Math.min(0.055 + 0.06 * k, shirtW(env.point(0, t)[1]) * 0.9 + 0.03);
    const p = j ? env.point(0, t, 0.03) : [0, y - 0.15, zf + 0.07];
    if (!j) p[2] = Math.max(p[2], env.point(0, t, 0.03)[2]);
    blade.v.push([-w, p[1], p[2]], [0, p[1], p[2] + 0.018], [w, p[1], p[2]]); blade.uv.push([0, k], [0.5, k], [1, k]);
    if (j) for (let i = 0; i < 2; i++) { const a = (j - 1) * 3 + i; blade.tri.push([a, a + 3, a + 4], [a, a + 4, a + 1]); }
  }
  push(blade, Y.tie, { grain: 0.1 });
}
// nơ cổ: hai cánh tam giác + nút giữa
function bowtie(env, ring, neckZ, Y, push) {
  const y = ring.yb(0) - 0.08, z = Math.max(ring.r(0) + neckZ, env.point(0, 0.05)[2]) + 0.13, k = Y.bowSize || 1;
  const wings = (grow, dz, color) => {
    const m = P.mesh();
    for (const s of [-1, 1]) P.fan([[0, y, z + dz + 0.02], [s * (0.27 * k + grow), y + 0.11 * k + grow, z + dz], [s * (0.24 * k + grow), y - 0.12 * k - grow, z + dz]], m);
    P.ball([0, y, z + dz + 0.03], 0.055 * k, 1, 1.2, 0.7, m, 8);
    push(m, color, { grain: 0.04, neck: true });
  };
  if (Y.bowEdge) wings(0.035, -0.022, Y.bowEdge);       // viền tối sau nơ trắng: nơ tách khỏi sơ mi trắng
  wings(0, 0, Y.bow);
}
// khăn choàng len: phủ hai vai, chéo trước ngực (hở cổ chữ V), sau lưng nhọn xuống; viền tua sẫm
function shawl(env, Y, push) {
  const m = P.mesh(), edgeM = P.mesh(), cols = 56, rows = 12;
  const from = (a) => { const x = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); return 0.02 + 0.06 * (x < 0.6 ? (0.6 - x) / 0.6 : 0); };
  const to = (a) => { const x = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); return table([[0, 0.98], [0.5, 0.86], [1.1, 0.72], [1.9, 0.72], [2.6, 0.9], [3.15, 1.04]], x); };
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    const a = 0.03 + (N.TAU - 0.06) * (i / cols), k = j / rows, t = from(a) + (to(a) - from(a)) * k;
    m.v.push(env.point(a, t, 0.1 + 0.05 * k + 0.018 * Math.sin(i * 1.9 + j * 0.7) * k)); m.uv.push([i / cols, k]);
    if (j === rows) { edgeM.v.push(env.point(a, t, 0.16), env.point(a, t + 0.05, 0.15)); edgeM.uv.push([i / cols, 0], [i / cols, 1]);
      if (i) { const q = (i - 1) * 2; edgeM.tri.push([q, q + 1, q + 3], [q, q + 3, q + 2]); } }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + cols + 1; m.tri.push([a, b, b + 1], [a, b + 1, a + 1]); }
  push(m, Y.shawl, { grain: 0.55, tint: true }); push(edgeM, Y.seam, { grain: 0.6 });
}
module.exports = { chest };
