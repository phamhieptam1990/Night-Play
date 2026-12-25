// Cổ và ngực áo dựng riêng bằng đường cong (không cắt vá lưới mua sẵn): vỏ ngực-vai ôm theo thân, chia sẵn sơ mi / gi-lê / ve / thân áo
// (mép là đường lưới nên trơn), cổ cứng hình trụ, cổ bẻ, cà vạt. Lưới áo mua sẵn bị cắt dưới mép vỏ. Đơn vị dm.
const P = require('./props'), { table, step, clamp } = require('./util');
const TAU = Math.PI * 2, NT = 96, NR = 14;
// mép dưới của vỏ: góc ngẩng nhìn từ tâm ngực, theo góc quanh cổ (0 = trước, π = gáy)
// hai bên vai phải phủ quá mép cổ rộng của áo mua sẵn, không thì nhìn nghiêng hở khe thấy mặt trong cổ
const EDGE = [[0, 0.04], [0.35, 0.12], [0.8, 0.5], [1.25, 0.76], [1.57, 0.74], [1.95, 0.72], [2.5, 0.62], [3.15, 0.46]];
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const edge = (a) => { const x = Math.abs(wrap(a)); return (table(EDGE, x - 0.12) + 2 * table(EDGE, x) + table(EDGE, x + 0.12)) / 4; };
// khoảng cách xa nhất từ tâm c theo hướng d tới bề mặt
function ray(parts, c, d, max) {
  let best = 0;
  for (const p of parts) for (const t of p.tri) {
    const A = p.v[t[0]], B = p.v[t[1]], C = p.v[t[2]];
    const e1x = B[0] - A[0], e1y = B[1] - A[1], e1z = B[2] - A[2], e2x = C[0] - A[0], e2y = C[1] - A[1], e2z = C[2] - A[2];
    const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, det = e1x * px + e1y * py + e1z * pz;
    if (det > -1e-10 && det < 1e-10) continue;
    const tx = c[0] - A[0], ty = c[1] - A[1], tz = c[2] - A[2], u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (v < 0 || u + v > 1) continue;
    const r = (e2x * qx + e2y * qy + e2z * qz) / det; if (r > best && r <= max) best = r;
  }
  return best;
}
// vòng chân cổ cứng: cao hơn ở gáy; bán kính là đường trơn (chuỗi cos) bao ngoài cổ thật
// snug: cổ ôm sát (bỏ mẫu sát chân cổ nơi cơ thang loe ra, chỉ chừa một phần độ dư) để không thành "vòng đeo cổ"
function neckRing(head, L, neckZ, front, back, h, snug) {
  const yb = (a) => L.chinY + front + (back - front) * (1 - Math.cos(a)) / 2;
  const N = 48, s = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * TAU; let r = 0;
    for (const k of snug ? [0.4, 0.65, 0.95] : [0.05, 0.35, 0.65, 0.95]) r = Math.max(r, P.radius([head], 0, yb(a) + h * k, neckZ, a, 1.02) * (k > 0.8 ? 0.96 : 1));
    return r || 0.6;
  });
  const co = [0, 1, 2, 3].map((n) => (s.reduce((m, r, i) => m + r * Math.cos((n * i * TAU) / N), 0) * (n ? 2 : 1)) / N);
  const fit = (a) => co.reduce((m, c, n) => m + c * Math.cos(n * a), 0);
  const slack = Math.max(0, ...s.map((r, i) => r - fit((i / N) * TAU)));
  return { yb, h, r: (a) => fit(a) + slack * (snug ? 0.3 : 1) + (snug ? 0.012 : 0.045) };
}
// lưới bao: cho (a, t) → điểm; t = 0 ở chân cổ, t = 1 ở mép dưới
function envelope(head, main, L, neckZ, ring) {
  const c = [0, L.shY - 1.2, neckZ], top = [], grid = [], skin = [], fit = [];
  // chỉ bắn tia vào phần thân dưới chân cổ: không thì tia chéo lên trúng cằm, vỏ phình ra trước cổ
  const below = (p) => ({ v: p.v, tri: p.tri.filter((t) => t.every((i) => p.v[i][1] < ring.yb(Math.atan2(p.v[i][0], p.v[i][2] - neckZ)) + 0.12)) });
  const body = [below(head)], cloth = main.map(below);
  for (let i = 0; i < NT; i++) {
    // mép trên của vỏ nằm ngoài vòng cổ một chút: trùng mặt cổ thì mép cổ bẻ răng cưa
    const a = (i / NT) * TAU, r = ring.r(a) + 0.045, dy = ring.yb(a) - c[1];
    top.push({ phi: Math.atan2(dy, r), d: Math.hypot(dy, r) });
    const col = [], sk = [], on = [];
    for (let k = 0; k <= NR; k++) {
      const phi = top[i].phi + (edge(a) - top[i].phi) * (k / NR), dir = [Math.sin(a) * Math.cos(phi), Math.sin(phi), Math.cos(a) * Math.cos(phi)];
      const s = ray(body, c, dir, 2.7) || top[i].d, cl = ray(cloth, c, dir, 2.7);
      sk.push(s); on.push(cl && cl < s + 0.7 ? cl + 0.03 : 0); // gần cổ không theo áo mua sẵn: cổ áo dựng đứng của nó kéo vỏ lồi thành gai
      col.push(Math.min(s + 0.09 + 0.46 * step(0.05, 0.4, k / NR), Math.max(s + 0.09, cl + 0.035)));
    }
    grid.push(col); skin.push(sk); fit.push(on);
  }
  // tia bắn đúng khe giữa lưới (giữa gáy) có thể trúng lệch: lấy trung vị 3 cột để bỏ gai đơn lẻ
  for (const g of [grid, skin]) {
    const raw = g.map((col) => col.slice()), mid = (x) => x.sort((p, q) => p - q)[1];
    for (let i = 0; i < NT; i++) for (let k = 0; k <= NR; k++) g[i][k] = mid([raw[(i + NT - 1) % NT][k], raw[i][k], raw[(i + 1) % NT][k]]);
  }
  for (let it = 0; it < 8; it++) {
    const prev = grid.map((col) => col.slice());
    for (let i = 0; i < NT; i++) for (let k = 1; k <= NR; k++) {
      const m = (prev[(i + 1) % NT][k] + prev[(i + NT - 1) % NT][k] + prev[i][k - 1] + prev[i][Math.min(NR, k + 1)]) / 4;
      grid[i][k] = Math.max(m, skin[i][k] + 0.07);
    }
  }
  // các hàng ngoài bám đúng mặt áo, mép ngoài cùng dính hẳn (chỉ lấy max thì mép lơ lửng, nhìn nghiêng thành vạt rời)
  for (let k = NR - 3; k <= NR; k++) {
    const w = (k - NR + 4) / 4, want = grid.map((col, i) => (fit[i][k] ? col[k] + (Math.max(fit[i][k], skin[i][k] + 0.05) - col[k]) * w : col[k]));
    for (let i = 0; i < NT; i++) grid[i][k] = (want[(i + NT - 1) % NT] + want[i] * 2 + want[(i + 1) % NT]) / 4;
  }
  for (let i = 0; i < NT; i++) grid[i][0] = top[i].d;
  const at = (a, t) => {
    const s = (((a / TAU) % 1) + 1) % 1 * NT, i = Math.floor(s) % NT, j = (i + 1) % NT, f = s - Math.floor(s);
    const k = Math.min(NR - 1, Math.floor(t * NR)), g = t * NR - k, mix = (col) => col[k] + (col[k + 1] - col[k]) * g;
    return { d: mix(grid[i]) * (1 - f) + mix(grid[j]) * f, phi: top[i].phi * (1 - f) + top[j].phi * f };
  };
  const point = (a, t, lift = 0) => {
    const e = at(a, t), phi = e.phi + (edge(a) - e.phi) * t, d = e.d + lift * step(0, 0.08, t);
    return [Math.sin(a) * Math.cos(phi) * d, c[1] + Math.sin(phi) * d, c[2] + Math.cos(a) * Math.cos(phi) * d];
  };
  return { c, point, at, top };
}
// cắt áo mua sẵn trong phạm vi vỏ (chừa mép chồng) và ép phần chồng xuống dưới vỏ
function trim(env, main) {
  const sph = (v) => { const d = [v[0], v[1] - env.c[1], v[2] - env.c[2]], r = Math.hypot(...d); return { a: Math.atan2(d[0], d[2]), phi: Math.asin(d[1] / r), r, d }; };
  for (const p of main) {
    P.clip(p, (v) => { const s = sph(v); return Math.min(s.phi - edge(s.a) - 0.06, 2.9 - s.r); });
    p.v = p.v.map((v) => {
      const s = sph(v); if (s.r > 2.9 || s.phi < edge(s.a) - 0.02) return v;   // chỉ ép phần nằm dưới vỏ: ép cả ngoài mép sẽ lõm vai thành góc
      const e = env.at(s.a, 1), top = env.top[Math.round((((s.a / TAU) % 1) + 1) * NT) % NT].phi, t = clamp((s.phi - top) / (edge(s.a) - top));
      const max = t >= 0.9 ? e.d - 0.014 : env.at(s.a, t).d - 0.045;   // ở mép ép rất nông: ép sâu thì hở khe nhìn thấy nền
      return s.r > max ? v.map((x, k) => env.c[k] + s.d[k] * (max / s.r)) : v;
    });
  }
}
// điểm áo nằm trong phạm vi vỏ (kể cả mép chồng)
function under(env, v) {
  const d = [v[0], v[1] - env.c[1], v[2] - env.c[2]], r = Math.hypot(...d);
  return r <= 2.9 && Math.asin(d[1] / r) >= edge(Math.atan2(d[0], d[2])) - 0.12;
}
// nửa góc trước sao cho điểm ở hàng t cách giữa ngực đúng x
function angleFor(env, t, x) {
  if (x <= 0) return 0;
  let last = 0;
  for (let a = 0.02; a < 1.7; a += 0.02) {
    const px = env.point(a, t)[0]; if (px >= x) return a - 0.02 * clamp((px - x) / Math.max(1e-4, px - last)); last = px;
  }
  return 1.7;
}
// tấm lưới giữa hai đường a0(t) … a1(t)
function panel(env, a0, a1, cols, rows, lift, t0 = 0, t1 = 1, m = P.mesh()) {
  const base = m.v.length;
  for (let j = 0; j <= rows; j++) {
    const t = t0 + (t1 - t0) * (j / rows), from = a0(t), to = a1(t);
    for (let i = 0; i <= cols; i++) {
      const u = i / cols; m.v.push(env.point(from + (to - from) * u, t, typeof lift === 'function' ? lift(u, t) : lift)); m.uv.push([u, t]);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = base + j * (cols + 1) + i, b = a + cols + 1; m.tri.push([a, b, b + 1], [a, b + 1, a + 1]); }
  return m;
}
// trọng số xương của vỏ và cổ: lấy mẫu trên lưới thưa (da ở gần cổ, chuyển dần sang áo), làm trơn rồi nội suy song tuyến —
// đỉnh sát nhau có trọng số gần như nhau nên mép không bị răng cưa khi tay hạ, người thở hay quay đầu
function weightField(env, ring, neckZ, head, main) {
  const NA = 32, NK = 8, nearest = (parts, v) => {
    let best = null, bd = 1e9;
    for (const p of parts) for (let i = 0; i < p.v.length; i++) { const q = p.v[i], d = (q[0] - v[0]) ** 2 + (q[1] - v[1]) ** 2 + (q[2] - v[2]) ** 2; if (d < bd) { bd = d; best = p.vw[i]; } }
    const sum = best.reduce((s, x) => s + x[1], 0) || 1; return new Map(best.map(([b, x]) => [b, x / sum]));
  };
  const add = (to, from, k) => { for (const [b, x] of from) to.set(b, (to.get(b) || 0) + x * k); };
  let grid = Array.from({ length: NA }, (_, i) => Array.from({ length: NK + 1 }, (_, k) => {
    const a = (i / NA) * TAU, t = k / NK, v = env.point(a, t), m = new Map(), s = step(0.05, 0.75, t);
    if (s < 1) add(m, nearest([head], v), 1 - s); if (s > 0) add(m, nearest(main, v), s); return m;
  }));
  for (let it = 0; it < 6; it++) grid = grid.map((col, i) => col.map((self, k) => {
    const m = new Map(); add(m, self, 0.4);
    for (const n of [grid[(i + 1) % NA][k], grid[(i + NA - 1) % NA][k], col[Math.max(0, k - 1)], col[Math.min(NK, k + 1)]]) add(m, n, 0.15);
    return m;
  }));
  // toạ độ (góc, hàng) của một điểm bất kỳ quanh cổ
  const where = (v) => {
    const d = [v[0] - env.c[0], v[1] - env.c[1], v[2] - env.c[2]], a = Math.atan2(d[0], d[2]), phi = Math.asin(d[1] / Math.hypot(...d));
    const top = env.at(a, 0).phi; return [a, clamp((top - phi) / Math.max(0.05, top - edge(a)))];
  };
  // áo lúc còn nguyên (trước khi cắt): mép ngoài của vỏ phải cử động đúng như áo nằm dưới nó
  const cloth = main.flatMap((p) => p.v.map((v, i) => ({ v: v.slice(), w: p.vw[i] })));
  const exact = (v) => {
    const best = [];
    for (const q of cloth) {
      const d = (q.v[0] - v[0]) ** 2 + (q.v[1] - v[1]) ** 2 + (q.v[2] - v[2]) ** 2;
      if (best.length < 5 || d < best[4][0]) { best.push([d, q.w]); best.sort((x, y) => x[0] - y[0]); if (best.length > 5) best.pop(); }
    }
    const m = new Map(), all = best.reduce((s, [d]) => s + 1 / (d + 0.01), 0);
    for (const [d, w] of best) add(m, w, 1 / (d + 0.01) / all / (w.reduce((s, x) => s + x[1], 0) || 1));
    return m;
  };
  return (v, neck) => {
    let [a, t] = where(v); if (neck) t = 0;
    const s = (((a / TAU) % 1) + 1) % 1 * NA, i = Math.floor(s) % NA, f = s - Math.floor(s), k = Math.min(NK - 1, Math.floor(t * NK)), g = t * NK - k, m = new Map();
    const near = step(0.45, 0.85, t), soft = 1 - near;
    add(m, grid[i][k], (1 - f) * (1 - g) * soft); add(m, grid[(i + 1) % NA][k], f * (1 - g) * soft);
    add(m, grid[i][k + 1], (1 - f) * g * soft); add(m, grid[(i + 1) % NA][k + 1], f * g * soft);
    if (near > 0) add(m, exact(v), near);
    return [...m];
  };
}
// cổ cứng: vòng trụ, mép trên lượn trơn, hở nhẹ ở trước (gap), góc bo tròn, mép gập vào trong tạo độ dày
function stand(ring, neckZ, gap, rows = [[-0.06, 0.03], [0.55, 0.012], [1, 0.004]]) {
  const m = P.mesh(), N = 72, cols = rows.length + 2;
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = gap + (TAU - gap * 2) * u, near = Math.min(u, 1 - u) * (TAU - gap * 2);
    const round = gap ? 0.42 * (1 - Math.sqrt(1 - (1 - clamp(near / 0.3)) ** 2)) : 0;
    const at = (k, off) => { const r = ring.r(a) + off; return [Math.sin(a) * r, ring.yb(a) + ring.h * k * (k > 0.9 ? 1 - round : 1), neckZ + Math.cos(a) * r]; };
    rows.forEach(([k, off], j) => { m.v.push(at(k, off)); m.uv.push([u, j / cols]); });
    m.v.push(at(1.015, -0.02)); m.uv.push([u, 0.9]); m.v.push(at(0.82, -0.05)); m.uv.push([u, 1]);
  }
  const R = rows.length + 2;
  for (let i = 0; i < N; i++) for (let j = 0; j < R - 1; j++) { const a = i * R + j, b = a + R; m.tri.push([a, b, b + 1], [a, b + 1, a + 1]); }
  return m;
}
module.exports = { neckRing, envelope, trim, under, angleFor, panel, weightField, stand, edge, TAU };
