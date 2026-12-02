/* Giữ Chấm Trong Đường Hẹp — đường + sinh đề. Đường là một đường giữa (tâm) uốn lượn kiểu rắn từ dưới lên: các đoạn ngang nối nhau bằng khúc quay đầu, lấy mẫu mỗi ~5px.
   Mỗi mẫu i có: toạ độ (px,py), pháp tuyến (nx,ny), nửa bề rộng gốc hb[i] (hẹp dần + buồng rộng quanh chướng ngại), biên độ khép mở pa[i], độ rung jf[i].
   Bề rộng thật theo thời gian = hwAt(); chấm chạm thành khi |lat - off| + bán kính > hwAt(). Đề sinh theo hạt giống nên cùng ngày cùng một đường. */
const W = 360, H = 480, PADT = 54, PADB = 16, PADX = 14, DR = 7, STEP = 5;
/* 12 level hữu hạn. legs = số đoạn ngang, hw = nửa bề rộng đầu đường, tap = hẹp dần tới cuối (tỉ lệ), amp = độ khép mở trong đoạn khép, np/nj/no = số đoạn khép/rung/chướng ngại,
   rm = biên an toàn trên bán kính chấm (đường không bao giờ hẹp hơn DR+rm), sp = tốc độ khép (rad/s), jit = biên độ rung (px), osp = tốc độ chướng ngại. Level 12 BẤT KHẢ: khép toàn đường, hẹp hơn chấm */
const LVC = [{ legs: 3, hw: 30, tap: 0, amp: 0, np: 0, nj: 0, no: 0, rm: 6, sp: 2, jit: 0, osp: 2 }, { legs: 3, hw: 27, tap: .1, amp: 0, np: 0, nj: 0, no: 0, rm: 6, sp: 2, jit: 0, osp: 2 },
  { legs: 4, hw: 25, tap: .15, amp: 0, np: 0, nj: 0, no: 0, rm: 5, sp: 2, jit: 0, osp: 2 }, { legs: 4, hw: 23, tap: .2, amp: .3, np: 1, nj: 0, no: 0, rm: 5, sp: 2.2, jit: 0, osp: 2 },
  { legs: 5, hw: 21, tap: .25, amp: .35, np: 1, nj: 1, no: 0, rm: 4.5, sp: 2.4, jit: 3, osp: 2.2 }, { legs: 5, hw: 20, tap: .3, amp: .4, np: 2, nj: 1, no: 1, rm: 4.5, sp: 2.4, jit: 3, osp: 2.3 },
  { legs: 6, hw: 19, tap: .3, amp: .45, np: 2, nj: 2, no: 1, rm: 4, sp: 2.6, jit: 3.5, osp: 2.5 }, { legs: 6, hw: 18, tap: .33, amp: .5, np: 2, nj: 2, no: 2, rm: 4, sp: 2.8, jit: 3.5, osp: 2.7 },
  { legs: 7, hw: 17, tap: .35, amp: .55, np: 3, nj: 2, no: 2, rm: 3.5, sp: 3, jit: 4, osp: 2.9 }, { legs: 7, hw: 16, tap: .38, amp: .6, np: 3, nj: 3, no: 2, rm: 3.5, sp: 3.2, jit: 4, osp: 3.1 },
  { legs: 7, hw: 15, tap: .4, amp: .6, np: 3, nj: 3, no: 3, rm: 3.2, sp: 3.4, jit: 4.5, osp: 3.3 }, { legs: 7, hw: DR + 2.8, tap: 0, amp: 1, np: 0, nj: 0, no: 0, rm: -3.1, sp: 7, jit: 0, osp: 3, all: 1 }];
const GK_MAX = LVC.length;
const LVN = [["🌱", "Dễ", "Easy"], ["🌿", "Thường", "Normal"], ["🍀", "Khá", "Fair"], ["🔥", "Khó", "Hard"], ["⚡", "Rất khó", "Expert"], ["🧭", "Hẹp dần", "Narrowing"], ["💀", "Cực khó", "Insane"],
  ["🧠", "Thiên tài", "Genius"], ["👑", "Bậc thầy", "Master"], ["🐉", "Rồng lửa", "Dragon"], ["💎", "Kim cương", "Diamond"], ["🏆", "Huyền thoại", "Legend"]];
/* loại chơi: 0 Cổ điển · 1 Đua giờ (hết giờ thua) · 2 Thành khép mở (thành khép khắp đường) · 3 Đường tối (chỉ thấy quanh chấm) */
const CFG = [{ time: 0, pulse: 0, dark: 0 }, { time: 1, pulse: 0, dark: 0 }, { time: 0, pulse: 1, dark: 0 }, { time: 0, pulse: 0, dark: 1 }];
const OBR = 6;   /* bán kính chướng ngại trượt */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function resample(P, step) {
  const out = [P[0].slice()]; let acc = 0;
  for (let i = 1; i < P.length; i++) {
    let [ax, ay] = P[i - 1]; const [bx, by] = P[i]; let seg = Math.hypot(bx - ax, by - ay);
    while (acc + seg >= step && seg > 0) { const k = (step - acc) / seg; ax += (bx - ax) * k; ay += (by - ay) * k; out.push([ax, ay]); seg = Math.hypot(bx - ax, by - ay); acc = 0; }
    acc += seg;
  }
  return out;
}
const bump = (i, c, w) => Math.max(0, 1 - Math.abs(i - c) / w);
function genLane(seed, L, cfg) {
  const R = sub(seed, 29), legs = L.legs, hw0 = L.hw + (cfg.pulse && !L.all ? 3 : 0), rmin = DR + L.rm, ytop = PADT + 8 + Math.max(rmin + 1, hw0 * (1 - L.tap)), ybot = H - PADB - 12 - hw0, dy = (ybot - ytop) / (legs - 1);
  const R0 = Math.min(40, dy / 2), bul = R0, xl0 = PADX + 6 + hw0 + bul, xr0 = W - PADX - 6 - hw0 - bul, P = [], legAt = []; let px0 = 0;
  for (let k = 0; k < legs; k++) {
    const y = ybot - k * dy, dir = k % 2 ? -1 : 1, xs = k ? px0 : xl0 + R() * 22, xe = dir > 0 ? xr0 - R() * 22 : xl0 + R() * 22; px0 = xe;   /* đoạn sau bắt đầu đúng chỗ khúc quay đầu kết thúc */
    const wob = clamp((dy - 2 * Math.max(hw0, L.no ? OBR * 2 + DR + 6 : 0) - 8) / 4, 0, 13) * (.4 + .6 * R()), fq = .02 + R() * .03, ph = R() * 6.28, n = Math.ceil(Math.abs(xe - xs) / STEP);
    legAt.push(P.length);
    for (let j = 0; j <= n; j++) { const u = j / n, env = Math.min(1, u * 6, (1 - u) * 6); P.push([xs + (xe - xs) * u, y + wob * env * Math.sin(fq * j * STEP + ph)]); }
    if (k < legs - 1) {   /* khúc quay đầu: 1/4 vòng + đoạn thẳng đứng + 1/4 vòng (bán kính R ≥ nửa bề rộng, để biên trong không bị gập) */
      const m = Math.ceil(Math.PI * R0 / 2 / STEP) + 1, yn = y - dy;
      for (let j = 1; j <= m; j++) { const t = Math.PI / 2 * j / m; P.push([xe + dir * R0 * Math.sin(t), y - R0 + R0 * Math.cos(t)]); }
      for (let j = 1; j <= m; j++) { const t = Math.PI / 2 * j / m; P.push([xe + dir * R0 * Math.cos(t), yn + R0 - R0 * Math.sin(t)]); }
    }
  }
  const S = resample(P, STEP), N = S.length, px = new Float32Array(N), py = new Float32Array(N), nx = new Float32Array(N), ny = new Float32Array(N);
  S.forEach((p, i) => { px[i] = p[0]; py[i] = p[1]; });
  for (let i = 0; i < N; i++) { const a = Math.max(0, i - 2), b = Math.min(N - 1, i + 2); let tx = px[b] - px[a], ty = py[b] - py[a]; const l = Math.hypot(tx, ty) || 1; nx[i] = -ty / l; ny[i] = tx / l; }
  const hb = new Float32Array(N), pa = new Float32Array(N), jf = new Float32Array(N), slots = [];
  for (let k = 0; k < legs; k++) { const q = P[legAt[k]]; let bi = 0, bd = 1e9; for (let i = 0; i < N; i++) { const d = Math.hypot(px[i] - q[0], py[i] - q[1]); if (d < bd) { bd = d; bi = i; } } legAt[k] = bi; }
  for (let k = 1; k < legs; k++) { const a = legAt[k], b = k + 1 < legs ? legAt[k + 1] - 6 : N - 8, w = b - a; slots.push(a + Math.round(w * .3), a + Math.round(w * .7)); }
  for (let i = slots.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
  const take = k => slots.splice(0, k), obsI = take(L.no), pulI = take(L.np), jitI = take(L.nj);
  for (let i = 0; i < N; i++) {
    let h = Math.max(rmin + 1, hw0 * (1 - L.tap * i / (N - 1))); if (L.all) h = hw0;
    for (const c of obsI) h = Math.max(h, h + (OBR * 2 + DR + 6 - h) * bump(i, c, 12)); hb[i] = h;
    pa[i] = L.all ? 1 : cfg.pulse ? Math.max(.55, L.amp) : 0; jf[i] = 0;
    for (const c of pulI) if (Math.abs(i - c) < 11) pa[i] = Math.max(pa[i], L.amp);
    for (const c of jitI) jf[i] = Math.max(jf[i], Math.min(1, (11 - Math.abs(i - c)) / 3));
  }
  const obs = obsI.map((i, k) => ({ i, A: hb[i] - OBR - 1, om: L.osp + k * .3, ph: R() * 6.28 })), len = (N - 1) * STEP;
  const cps = [Math.round(N / 3), Math.round(N * 2 / 3)], gems = [];
  for (let k = 0; k < 5; k++) { const i = Math.round((N - 1) * (k + .75) / 5.6); gems.push({ i, lat: (k % 2 ? -1 : 1) * Math.min(.45 * hb[i], 6) }); }
  return { N, len, px, py, nx, ny, hb, pa, jf, obs, cps, gems, rmin, sp: L.sp, jit: L.jit, par: len / 100 + 3, all: !!L.all };
}
function hwAt(D, i, t) {
  const A = D.lane, b = A.hb[i], a = A.pa[i]; if (!a) return b;
  return A.rmin + (b - A.rmin) * (1 - a * (.5 + .5 * Math.sin(t * A.sp + i * .09)));
}
const offAt = (D, i, t) => D.lane.jf[i] ? D.lane.jit * D.lane.jf[i] * Math.sin(t * 10.5 + i * .35) : 0;
const obsPos = (D, o, t) => { const A = D.lane, l = o.A * Math.sin(t * o.om + o.ph) + offAt(D, o.i, t); return [A.px[o.i] + A.nx[o.i] * l, A.py[o.i] + A.ny[o.i] * l]; };
const gemPos = (D, g, t) => { const A = D.lane, l = g.lat + offAt(D, g.i, t); return [A.px[g.i] + A.nx[g.i] * l, A.py[g.i] + A.ny[g.i] * l]; };
/* điểm (x,y) so với đường: mẫu gần nhất trong cửa sổ quanh ci, khoảng lệch có dấu lat, nửa bề rộng hw tại đó */
function probe(D, x, y, t) {
  const A = D.lane, lo = Math.max(0, D.ci - 35), hi = Math.min(A.N - 2, D.ci + 35); let bd = 1e9, bi = D.ci, bl = 0;
  for (let j = lo; j <= hi; j++) {
    const ax = A.px[j], ay = A.py[j], sx = A.px[j + 1] - ax, sy = A.py[j + 1] - ay, u = clamp(((x - ax) * sx + (y - ay) * sy) / (sx * sx + sy * sy), 0, 1), fx = ax + sx * u, fy = ay + sy * u, d = Math.hypot(x - fx, y - fy);
    if (d < bd) { bd = d; bi = u > .5 ? j + 1 : j; const clampedEnd = (j === 0 && u === 0) || (j === A.N - 2 && u === 1); bl = clampedEnd ? d : (x - fx) * A.nx[bi] + (y - fy) * A.ny[bi]; }
  }
  return { i: bi, lat: bl, hw: hwAt(D, bi, t) };
}
