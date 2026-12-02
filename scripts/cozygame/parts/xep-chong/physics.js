/* Xếp Chồng Thăng Bằng — bộ vật lý 2D nhỏ cho đa giác LỒI (một vật có thể gồm nhiều đa giác lồi ghép lại: ngôi sao, mèo, bánh 2 tầng…).
   Trọng lực, va chạm SAT + cắt cạnh (2 điểm tiếp xúc), ma sát Coulomb, giải xung lặp có "khởi động ấm" (warm start) cho tháp xếp ổn định.
   TẤT ĐỊNH: bước thời gian cố định (1/60 giây chia SUB bước nhỏ), không dùng Math.random → chơi hộ/thách đấu mô phỏng lại đúng từng pixel.
   Hệ toạ độ màn hình: x sang phải, y xuống dưới, góc dương quay theo chiều kim đồng hồ. */
const PHY = { G: 1150, SUB: 3, IT: 20, SLOP: 1, BAUM: .1, MAXB: 15, MARGIN: 1.5 };
/* thuộc tính đa giác theo công thức hình học (mật độ 1): diện tích, trọng tâm, mô-men quán tính quanh gốc */
function polyProps(v) {
  let a = 0, cx = 0, cy = 0, I = 0;
  for (let i = 0; i < v.length; i++) {
    const p = v[i], q = v[(i + 1) % v.length], c = p[0] * q[1] - p[1] * q[0];
    a += c / 2; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c;
    I += c * (p[0] * p[0] + p[0] * q[0] + q[0] * q[0] + p[1] * p[1] + p[1] * q[1] + q[1] * q[1]) / 12;
  }
  return { a, cx: cx / (6 * a), cy: cy / (6 * a), I };
}
/* tạo vật cứng từ các đa giác lồi (toạ độ trong hệ của hình). im = 0 → vật cố định/điều khiển bằng tay (bàn) */
function mkBody(parts, o) {
  o = o || {}; const P = parts.map(v => { const s = polyProps(v); return s.a < 0 ? v.slice().reverse() : v; }), S = P.map(polyProps);
  let A = 0, cx = 0, cy = 0; S.forEach(s => { A += s.a; cx += s.a * s.cx; cy += s.a * s.cy; }); cx /= A; cy /= A;
  let I = 0; S.forEach(s => { I += s.I - s.a * (s.cx * s.cx + s.cy * s.cy) + s.a * ((s.cx - cx) ** 2 + (s.cy - cy) ** 2); });
  const m = A / 1000, fixed = !!o.fixed;
  const loc = P.map(v => v.map(p => [p[0] - cx, p[1] - cy]));
  const nrm = loc.map(v => v.map((p, i) => { const q = v[(i + 1) % v.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; }));
  let r = 0; loc.forEach(v => v.forEach(p => { r = Math.max(r, Math.hypot(p[0], p[1])); }));
  return { x: o.x || 0, y: o.y || 0, a: o.a || 0, vx: 0, vy: 0, w: 0, m, im: fixed ? 0 : 1 / m, I: I * m / A, iI: fixed ? 0 : A / (I * m), loc, nrm, r, fr: o.fr == null ? .5 : o.fr, ws: [], cn: 0, id: 0, tag: o.tag || 0 };
}
function worldOf(b) {
  const c = Math.cos(b.a), s = Math.sin(b.a);
  b.ws = b.loc.map((v, k) => ({ v: v.map(p => [b.x + c * p[0] - s * p[1], b.y + s * p[0] + c * p[1]]), n: b.nrm[k].map(n => [c * n[0] - s * n[1], s * n[0] + c * n[1]]) }));
}
function maxSep(A, B) {
  let best = -1e9, bi = 0;
  for (let i = 0; i < A.v.length; i++) {
    const n = A.n[i], v = A.v[i]; let s = 1e9;
    for (let j = 0; j < B.v.length; j++) { const d = n[0] * (B.v[j][0] - v[0]) + n[1] * (B.v[j][1] - v[1]); if (d < s) { s = d; if (s < best) break; } }
    if (s > best) { best = s; bi = i; }
  }
  return [bi, best];
}
/* tiếp xúc giữa hai đa giác lồi (A → B): trả về danh sách điểm {x,y,nx,ny,sep,id}, sep < 0 là đang lún; null nếu không chạm */
function manifold(A, B) {
  const M = PHY.MARGIN, sa = maxSep(A, B); if (sa[1] > M) return null; const sb = maxSep(B, A); if (sb[1] > M) return null;
  let R = A, I = B, e = sa[0], flip = 0; if (sb[1] > sa[1] + .1) { R = B; I = A; e = sb[0]; flip = 1; }
  const n = R.n[e], r1 = R.v[e], r2 = R.v[(e + 1) % R.v.length], ni = I.v.length;
  let k = 0, dm = 1e9; for (let j = 0; j < ni; j++) { const d = n[0] * I.n[j][0] + n[1] * I.n[j][1]; if (d < dm) { dm = d; k = j; } }
  const p1 = I.v[k], p2 = I.v[(k + 1) % ni];
  let tx = r2[0] - r1[0], ty = r2[1] - r1[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
  const s1 = (p1[0] - r1[0]) * tx + (p1[1] - r1[1]) * ty, s2 = (p2[0] - r1[0]) * tx + (p2[1] - r1[1]) * ty;
  let t0 = 0, t1 = 1;
  const clip = (u1, u2) => { if (u1 < 0 && u2 < 0) return false; if (u1 < 0) t0 = Math.max(t0, -u1 / (u2 - u1)); else if (u2 < 0) t1 = Math.min(t1, u1 / (u1 - u2)); return true; };
  if (!clip(s1, s2) || !clip(tl - s1, tl - s2) || t0 > t1) return null;
  const out = [];
  [[t0, t0 > 0 ? 100 + e : k], [t1, t1 < 1 ? 200 + e : (k + 1) % ni]].forEach(([t, id]) => {
    const px = p1[0] + (p2[0] - p1[0]) * t, py = p1[1] + (p2[1] - p1[1]) * t, sep = n[0] * (px - r1[0]) + n[1] * (py - r1[1]);
    if (sep <= M) out.push({ x: px - n[0] * sep / 2, y: py - n[1] * sep / 2, nx: flip ? -n[0] : n[0], ny: flip ? -n[1] : n[1], sep, id: id + flip * 1000, pn: 0, pt: 0 });
  });
  return out.length ? out : null;
}
function newWorld() { return { bodies: [], arb: new Map(), t: 0, wind: 0, drive: null, hit: 0 }; }
function addBody(W, b) { b.id = W.bodies.length; W.bodies.push(b); worldOf(b); return b; }
function subStep(W, dt) {
  const B = W.bodies; W.t += dt; if (W.drive) W.drive(W);
  for (const b of B) { b.cn = 0; if (b.im) { b.vy += PHY.G * dt; b.vx += W.wind * dt * (b.cnp ? .12 : 1); b.vx /= 1 + dt * .04; b.vy /= 1 + dt * .04; b.w /= 1 + dt * .5; } }
  for (const b of B) worldOf(b);
  const list = [], arb = new Map();
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
    const a = B[i], b = B[j]; if (!a.im && !b.im) continue; const dx = a.x - b.x, dy = a.y - b.y, rr = a.r + b.r + 4; if (dx * dx + dy * dy > rr * rr) continue;
    for (let pa = 0; pa < a.ws.length; pa++) for (let pb = 0; pb < b.ws.length; pb++) {
      const m = manifold(a.ws[pa], b.ws[pb]); if (!m) continue; const key = ((i * 128 + j) * 8 + pa) * 8 + pb, old = W.arb.get(key);
      for (const c of m) { c.a = a; c.b = b; c.mu = Math.sqrt(a.fr * b.fr); if (old) for (const o of old) if (o.id === c.id) { c.pn = o.pn; c.pt = o.pt; } list.push(c); a.cn++; b.cn++; }
      arb.set(key, m);
    }
  }
  W.arb = arb;
  for (const c of list) {
    const a = c.a, b = c.b, r1x = c.x - a.x, r1y = c.y - a.y, r2x = c.x - b.x, r2y = c.y - b.y, tx = c.ny, ty = -c.nx;
    const rn1 = r1x * c.nx + r1y * c.ny, rn2 = r2x * c.nx + r2y * c.ny, rt1 = r1x * tx + r1y * ty, rt2 = r2x * tx + r2y * ty;
    c.r1x = r1x; c.r1y = r1y; c.r2x = r2x; c.r2y = r2y; c.tx = tx; c.ty = ty;
    c.mn = 1 / (a.im + b.im + a.iI * (r1x * r1x + r1y * r1y - rn1 * rn1) + b.iI * (r2x * r2x + r2y * r2y - rn2 * rn2));
    c.mt = 1 / (a.im + b.im + a.iI * (r1x * r1x + r1y * r1y - rt1 * rt1) + b.iI * (r2x * r2x + r2y * r2y - rt2 * rt2));
    c.bias = Math.min(PHY.MAXB, PHY.BAUM / dt * Math.max(0, -c.sep - PHY.SLOP));
    const px = c.pn * c.nx + c.pt * tx, py = c.pn * c.ny + c.pt * ty;   /* khởi động ấm bằng xung của bước trước */
    a.vx -= px * a.im; a.vy -= py * a.im; a.w -= a.iI * (r1x * py - r1y * px); b.vx += px * b.im; b.vy += py * b.im; b.w += b.iI * (r2x * py - r2y * px);
  }
  let hit = 0;
  for (let it = 0; it < PHY.IT; it++) for (let q = 0; q < list.length; q++) {
    const c = list[it & 1 ? list.length - 1 - q : q], a = c.a, b = c.b;
    let dvx = b.vx - b.w * c.r2y - a.vx + a.w * c.r1y, dvy = b.vy + b.w * c.r2x - a.vy - a.w * c.r1x;
    let dp = c.mn * (c.bias - (dvx * c.nx + dvy * c.ny)), pn0 = c.pn; c.pn = Math.max(0, pn0 + dp); dp = c.pn - pn0;
    let px = dp * c.nx, py = dp * c.ny; a.vx -= px * a.im; a.vy -= py * a.im; a.w -= a.iI * (c.r1x * py - c.r1y * px); b.vx += px * b.im; b.vy += py * b.im; b.w += b.iI * (c.r2x * py - c.r2y * px);
    dvx = b.vx - b.w * c.r2y - a.vx + a.w * c.r1y; dvy = b.vy + b.w * c.r2x - a.vy - a.w * c.r1x;
    const mx = c.mu * c.pn; dp = -c.mt * (dvx * c.tx + dvy * c.ty); const pt0 = c.pt; c.pt = Math.max(-mx, Math.min(mx, pt0 + dp)); dp = c.pt - pt0;
    px = dp * c.tx; py = dp * c.ty; a.vx -= px * a.im; a.vy -= py * a.im; a.w -= a.iI * (c.r1x * py - c.r1y * px); b.vx += px * b.im; b.vy += py * b.im; b.w += b.iI * (c.r2x * py - c.r2y * px);
  }
  for (const c of list) hit = Math.max(hit, c.pn * (c.a.im + c.b.im));   /* va chạm mạnh nhất bước này (để phát tiếng "cộp") */
  W.hit = Math.max(W.hit, hit);
  for (const b of B) { b.cnp = b.cn; if (!b.im) continue; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; }
}
/* một khung 1/60 giây = SUB bước nhỏ */
function stepWorld(W) { W.hit = 0; for (let i = 0; i < PHY.SUB; i++) subStep(W, 1 / 60 / PHY.SUB); }
const bodySpeed = b => Math.hypot(b.vx, b.vy) + Math.abs(b.w) * b.r * .5;
