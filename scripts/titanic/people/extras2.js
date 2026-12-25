// Đồ dựng cho người pha 2: đuôi áo dạ tiệc, tạp dề, mũ bếp, mũ thuỷ thủ, lông vũ cài tóc, nơ bé gái, khay phục vụ. Đơn vị dm.
const P = require('./props'), { feather, bow } = require('./millinery');
function extras2(ctx) {
  const { spec, parts, L, head, bi } = ctx, has = (n) => spec.extras.includes(n);
  const cloth = parts.filter((p) => ['main', 'skirt'].includes(p.slot));
  const nearest = (p) => { let best = null, bd = 1e9;
    for (const s of cloth) for (let i = 0; i < s.v.length; i++) { const d = (s.v[i][0] - p[0]) ** 2 + (s.v[i][1] - p[1]) ** 2 + (s.v[i][2] - p[2]) ** 2; if (d < bd) { bd = d; best = s.vw[i]; } }
    return best; };
  const push = (m, color, bone, grain = 0.08, extra = {}) => {
    m.vw = m.v.map((v) => (bone ? [[bi[bone], 1]] : nearest(v)));
    Object.assign(m, { slot: 'solid', color, paint: { color, grain }, keepFar: true, noOcclude: true, ...extra }); parts.push(m); return m;
  };
  // tấm vải ôm mặt trước (dir 1) hoặc sau (-1): giữa hai mép a(k)..b(k), bám điểm xa nhất quanh đó để không cắt vào chân
  const sheet = (a, b, y0, y1, dir, lift, nx = 8, ny = 14) => {
    const m = P.mesh();
    for (let j = 0; j <= ny; j++) {
      const k = j / ny, y = y0 + (y1 - y0) * k, xs = Array.from({ length: nx + 1 }, (_, i) => a(k) + (b(k) - a(k)) * (i / nx));
      let z = xs.map((x) => { const s = P.surf(cloth, x, y, dir); return s === null ? null : s * dir; });
      const known = z.filter((v) => v !== null), mean = known.length ? Math.max(...known) - 0.2 : 0.6;
      z = z.map((v) => (v === null ? mean : v));
      for (let n = 0; n < 4; n++) z = z.map((v, i) => Math.max(v, (z[Math.max(0, i - 1)] + 2 * v + z[Math.min(nx, i + 1)]) / 4));
      xs.forEach((x, i) => { m.v.push([x, y, (z[i] + lift) * dir]); m.uv.push([i / nx, k]); });
      if (j) for (let i = 0; i < nx; i++) { const q = (j - 1) * (nx + 1) + i, r = q + nx + 1; m.tri.push([q, q + 1, r + 1], [q, r + 1, r]); }
    }
    return m;
  };
  const knee = L.knee + 0.3;
  if (has('tails')) for (const s of [-1, 1]) push(sheet(() => s * 0.03, (k) => s * (1.25 - 0.75 * k * k), L.waist + 0.1, knee + 0.1, -1, 0.07), spec.yoke.coat, null, 0.05, { tint: true });
  // gi-lê trắng lễ phục: hai vạt khoét chữ V dưới ngực, ba cúc, lộ giữa hai thân áo đuôi tôm
  if (has('whitevest')) {
    // áo đuôi tôm để hở: sơ mi hồ cứng + gi-lê trắng liền một dải từ ngực xuống quá eo, hai vạt nhọn ở dưới
    const top = L.shY - 1.05, w = (k) => 0.44 - 0.3 * k;
    push(sheet((k) => -w(k), w, L.waist - 0.05, top, 1, 0.09, 8, 16), '#eeebe2', null, 0.05);
    for (const s of [-1, 1]) {
      push(sheet(() => s * 0.04, () => s * 0.4, L.waist - 0.2, L.waist - 0.03, 1, 0.09, 3, 2), '#e2ded2', null, 0.08);
      push(sheet((k) => s * (w(k) - 0.012), (k) => s * (w(k) + 0.026), L.waist - 0.05, top, 1, 0.104, 1, 16), '#4a4a58', null, 0.02);
    }
    push(sheet((k) => -w(k), w, L.waist + 0.5, L.waist + 0.53, 1, 0.1, 8, 1), '#b9b5a8', null, 0.02);
    const m = P.mesh(); for (let k = 0; k < 3; k++) { const y = L.waist - 0.1 + k * 0.17; P.disc([0, y, (P.surf(cloth, 0, y, 1) ?? 1) + 0.13], 0.038, [0, 0, 1], m, 8); }
    push(m, '#6f6a5c', 'spine_01', 0);
  }
  if (has('apron')) {
    push(sheet((k) => -1.05 - 0.3 * Math.min(1, k * 2), (k) => 1.05 + 0.3 * Math.min(1, k * 2), L.waist, knee - 0.2, 1, 0.22), '#f2efe6', null, 0.1);
    push(P.band(cloth.concat(parts.filter((p) => p.slot === 'yoke')), 0, -0.1, [[L.waist - 0.08, 0.14], [L.waist + 0.12, 0.14]], 2.2, 32), '#e4e0d4', null, 0.1);
  }
  // vòng đầu ở độ cao y: để đội mũ
  const skull = (y) => {
    const cz = L.eyeZ - 0.9, r = (a) => P.radius([head], 0, y, cz, a, 1.6);
    return { cz: cz + (r(0) - r(Math.PI)) / 2, rx: Math.max(r(Math.PI / 2), r(-Math.PI / 2)), rz: (r(0) + r(Math.PI)) / 2 };
  };
  const hat = (y, extra) => { const o = skull(y); return { y, cz: o.cz, R: o.rz + extra, sx: (o.rx + extra) / (o.rz + extra) }; };
  const turn = (h, profile, color, grain) => push(P.lathe(profile, [0, h.y, h.cz], 28, h.sx, 1, P.mesh(), 0.05), color, 'head', grain);
  if (has('toque')) {
    const h = hat(L.top - 0.5, 0.07), R = h.R;
    turn(h, [[R, 0], [R * 1.01, 0.42]], '#f4f1ea', 0.05);
    turn(h, [[R, 0.42], [R * 1.28, 0.75], [R * 1.3, 1.05], [R * 1.05, 1.32], [R * 0.6, 1.44], [0.02, 1.47]], '#f6f4ee', 0.14);
  }
  if (has('sailorcap')) {
    const h = hat(L.top - 0.52, 0.06), R = h.R;
    turn(h, [[R, 0], [R * 1.02, 0.28]], '#0d0f16', 0.05);
    turn(h, [[R * 1.02, 0.28], [R * 1.3, 0.42], [R * 1.28, 0.54], [R * 0.7, 0.62], [0.02, 0.64]], '#1a2138', 0.12);
    push(P.disc([0, h.y + 0.15, h.cz + R + 0.04], 0.07, [0, 0, 1], P.mesh(), 8), '#c9a24b', 'head', 0);
  }
  if (has('plume')) {
    const y = L.top - 0.3, o = skull(y - 0.15), m = P.mesh();
    feather([o.rx * 0.75, y, o.cz + 0.1], [o.rx * 1.25, y + 0.85, o.cz - 0.55], 0.2, m); push(m, '#eee6d6', 'head', 0.4);
    push(P.disc([o.rx * 0.82, y, o.cz + 0.2], 0.13, [1, 0.3, 0.3], P.mesh(), 8), '#c9b06a', 'head', 0.5);
  }
  if (has('ribbon')) {
    const o = skull(L.top - 0.4);
    push(bow([o.rx * 0.7, L.top - 0.15, o.cz + 0.55], 0.6, 0.6), '#e8e2d4', 'head', 0.15);
  }
}
// khay bạc: đĩa tròn có gờ, hai ly, một tách; gốc tại đáy khay (xương "prop")
function tray(at) {
  const o = (x, y, z) => [at[0] + x, at[1] + y, at[2] + z];
  const plate = P.lathe([[0.02, 0], [1.55, 0], [1.68, 0.1], [1.6, 0.11], [1.5, 0.05], [0.02, 0.05]], at, 24);
  const glass = P.mesh(); for (const [x, z] of [[-0.6, 0.35], [0.55, 0.55]]) P.lathe([[0.02, 0.06], [0.22, 0.07], [0.04, 0.12], [0.05, 0.6], [0.26, 0.85], [0.3, 1.25]], o(x, 0, z), 10, 1, 1, glass);
  const china = P.lathe([[0.02, 0.06], [0.55, 0.08], [0.62, 0.14]], o(0.2, 0, -0.6), 14); P.lathe([[0.2, 0.14], [0.3, 0.5]], o(0.2, 0, -0.6), 12, 1, 1, china);
  return [{ m: plate, color: '#b9bcc2' }, { m: glass, color: '#d7e6ea' }, { m: china, color: '#f3efe4' }];
}
module.exports = { extras2, tray };
