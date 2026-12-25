// Đồ dựng bằng mã cho từng người: khăn cổ, đai, khuy, dây đồng hồ, mũ sĩ quan, ruy băng + hoa lụa + lông vũ trên mũ, búi tóc.
const P = require('./props'), { flower, feather, bow } = require('./millinery'), { noise, scale, blend } = require('./util');
function outfit(ctx) {
  const { spec, parts, J, bi, L, head, hat } = ctx;
  const cloth = parts.filter((p) => ['main', 'skirt'].includes(p.slot)), main = parts.filter((p) => p.slot === 'main');
  const nearest = (p) => { let best = null, bd = 1e9;
    for (const s of cloth) for (let i = 0; i < s.v.length; i++) { const d = (s.v[i][0] - p[0]) ** 2 + (s.v[i][1] - p[1]) ** 2 + (s.v[i][2] - p[2]) ** 2;
      if (d < bd) { bd = d; best = s.vw[i]; } } return best; };
  const push = (m, color, bone, grain = 0.1, extra = {}) => {
    m.vw = m.v.map((v) => (bone ? [[bi[bone], 1]] : nearest(v)));
    Object.assign(m, { slot: 'solid', color, paint: { color, grain }, ...extra }); parts.push(m); return m;
  };
  const has = (n) => spec.extras.includes(n), { waist, neckY } = L;
  const front = (x, y, lift = 0.03) => (P.surf(cloth, x, y, 1) ?? 1) + lift;
  const neckZ = J('neck_01')[2] + 0.16;
  if (has('chain')) push(P.strap(cloth, [[-0.34, waist + 0.66], [-0.16, waist + 0.42], [0.02, waist + 0.62], [0.2, waist + 0.44], [0.36, waist + 0.56]], 0.035, 1, 0.035), '#c9a558', null, 0.6);
  if (has('vestbuttons')) { const m = P.mesh(); for (let k = 0; k < 5; k++) { const y = waist - 0.12 + k * 0.38;
    P.disc([0.02, y, front(0.02, y, 0.015)], 0.055, [0, 0, 1], m, 8); } push(m, '#1b1612', null, 0); }
  if (has('brooch')) {
    const y = neckY - 0.62, z = (P.surf(parts.filter((p) => p.slot === 'solid' || p.slot === 'main'), 0, y, 1) ?? 1) + 0.05;
    push(P.disc([0, y, z], 0.13, [0, 0.1, 1], P.mesh(), 14, 0.3), '#b8924c', null, 0.3);
    push(P.disc([0, y, z + 0.035], 0.085, [0, 0.1, 1], P.mesh(), 12, 0.6), '#e9d9c4', null, 0);
  }
  if (has('sash')) {
    const torso = parts.filter((p) => p.slot === 'main' || p.slot === 'skirt'), cz = -0.1;
    push(P.band(torso, 0, cz, [[waist - 0.24, 0.035], [waist - 0.08, 0.06], [waist + 0.08, 0.06], [waist + 0.22, 0.035]], 1.9, 32), '#171019', null, 0.12, { keepFar: true });
    push(P.disc([0, waist, cz + P.radius(torso, 0, waist, cz, 0, 2.2) + 0.09], 0.12, [0, 0, 1], P.mesh(), 4, 0.25), '#a98a52', null, 0.2);
  }
  if (has('scarf')) scarf(ctx, neckZ);
  if (has('buttons')) {
    const gold = P.mesh();
    for (const x of [-0.46, 0.46]) for (let k = 0; k < 4; k++) { const y = waist + 0.3 + k * 0.6, xx = x * (1 + k * 0.06); P.disc([xx, y, front(xx, y, 0.02)], 0.088, [xx * 0.3, 0, 1], gold, 10); }
    push(gold, '#c8a04c', null, 0, { keepFar: true });
  }
  if (has('cap')) officerCap(ctx, push);
  if (hat) for (const [m, color, grain] of hat.pieces) push(m, color, 'head', grain, { keepFar: true, noOcclude: true });
  if (has('millinery') && hat) millinery(ctx, push);
  if (has('bun')) {
    const y = L.eyeY - 0.34, zb = -P.radius([head], 0, y, L.eyeZ - 0.9, Math.PI, 2) + L.eyeZ - 0.9;
    const bun = P.ball([0, y, zb - 0.02], 0.34, 1.45, 0.95, 0.8, P.mesh(), 14);
    for (const [x, dy, r] of [[-0.5, 0.06, 0.2], [0.5, 0.06, 0.2], [0, 0.2, 0.22]]) P.ball([x, y + dy, zb + 0.14], r, 1.1, 1, 0.9, bun, 10);
    bun.vw = bun.v.map(() => [[bi.head, 1]]); Object.assign(bun, { slot: 'hair', paint: { color: spec.hairTint, grain: 0.1 }, keepFar: true }); parts.push(bun);
  }
}
// khăn vuông quàng cổ của thợ: cuộn sát chân cổ, thắt nút trước ngực, hai đuôi buông; vẽ nếp và chấm vải
function scarf({ spec, parts, bi, L, head }, neckZ) {
  const [f, b] = spec.neckline, main = parts.filter((p) => p.slot === 'main'), around = [head, ...main];
  const y0 = (a) => L.chinY + f + (b - f) * ((1 - Math.cos(a)) / 2) + 0.2;
  const m = P.roll(around, neckZ, y0, 0.075, 0.17), y = y0(0) - 0.19, rolled = m.v.length;
  const front = (x, yy) => Math.max(P.surf(around, x, yy, 1) ?? 0, 0) + 0.19;
  const z = Math.max(front(0, y), neckZ + P.radius(around, 0, y, neckZ, 0, 1.3) + 0.18);
  P.ball([0, y, z], 0.12, 1.15, 0.95, 0.75, m, 8);
  for (const s of [-1, 1]) {
    const at = (x, dy) => [x, y + dy, Math.max(front(x, y + dy), z - 0.03 + dy * 0.25)];
    P.fan([at(s * 0.02, -0.04), at(s * 0.14, -0.06), at(s * 0.27, -0.36), at(s * (0.36 + s * 0.04), -0.66 - s * 0.05), at(s * 0.14, -0.5), at(s * 0.06, -0.26)], m);
  }
  // nút và đuôi khăn không có UV phẳng riêng: chiếu theo mặt trước để vẫn nhận được hoa văn
  m.uv = m.uv.map((uv, i) => (i < rolled ? uv : [0.5 + m.v[i][0], Math.min(1, Math.max(0, m.v[i][1] - y + 0.75))]));
  m.vw = m.v.map(() => [[bi.neck_01, 1]]);
  const weave = (c, g) => {
    const k = 0.8 + 0.4 * noise(g.x * 7, g.y * 11, g.z * 7) + 0.12 * Math.sin(g.y * 34 + noise(g.x * 4, g.y * 4, g.z * 4) * 6);
    scale(c, k);
    if (noise(g.x * 17, g.y * 17, g.z * 17) > 0.8) blend(c, [178, 150, 122], 0.35);
  };
  Object.assign(m, { slot: 'hair', paint: { color: '#6e2c26', grain: 0.25 }, extra: weave, keepFar: true }); parts.push(m);
}
// mũ sĩ quan: vành ôm đầu, chóp thấp hơi loe, lưỡi trai bóng, phù hiệu nhỏ đúng giữa (vòng nguyệt quế + cờ đỏ sao trắng)
function officerCap({ head, L }, push) {
  const y0 = L.top - 0.6, cz = L.eyeZ - 0.92;
  const ring = P.band([head], 0, cz, [[y0, 0.055], [y0 + 0.14, 0.075], [y0 + 0.3, 0.085]], 2, 32);
  push(ring, '#090b11', 'head', 0.1, { keepFar: true });
  const base = ring.v.slice(-33), crown = P.mesh();
  const rows = [[1, 0], [1.13, 0.17], [1.15, 0.24], [1.02, 0.31], [0.62, 0.37], [0.02, 0.39]];
  rows.forEach(([k, dy], j) => base.forEach((v, i) => { crown.v.push([v[0] * k, y0 + 0.3 + dy + (v[2] > cz ? 0.03 : -0.02) * k, cz + (v[2] - cz) * k]); crown.uv.push([i / 32, j / 5]); }));
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < 32; i++) { const a = j * 33 + i, b = a + 33; crown.tri.push([a, a + 1, b + 1], [a, b + 1, b]); }
  push(crown, '#151b2e', 'head', 0.12, { keepFar: true });
  const visor = P.mesh(), gloss = P.mesh(), rim = ring.v.slice(0, 33), seg = [];
  for (let i = -7; i <= 7; i++) seg.push(rim[(i + 32) % 32]);
  seg.forEach((v, i) => {
    const t = Math.cos(((i - 7) / 7) * 1.45), out = 0.36 * t, dir = [v[0], v[2] - cz], len = Math.hypot(...dir);
    const at = (k, lift) => [v[0] + (dir[0] / len) * out * k, v[1] + 0.035 - 0.17 * k * t + lift, v[2] + (dir[1] / len) * out * k];
    visor.v.push(at(0, 0), at(1, 0)); visor.uv.push([0, 0], [0, 1]); gloss.v.push(at(0.45, 0.012), at(0.62, 0.012)); gloss.uv.push([0, 0], [0, 1]);
    if (i) { const b = (i - 1) * 2; visor.tri.push([b, b + 1, b + 3], [b, b + 3, b + 2]); if (i > 3 && i < 9) gloss.tri.push([b, b + 1, b + 3], [b, b + 3, b + 2]); }
  });
  push(visor, '#07070a', 'head', 0, { keepFar: true }); push(gloss, '#3b4050', 'head', 0);
  push(P.band([head], 0, cz, [[y0 + 0.02, 0.085], [y0 + 0.07, 0.09]], 2, 32), '#22201c', 'head', 0);
  const front = cz + Math.max(...ring.v.map((v) => v[2] - cz)) + 0.02, by = y0 + 0.19, gold = P.mesh();
  for (let i = 0; i < 12; i++) { const a = -2.5 + (i / 11) * 5; P.disc([Math.sin(a) * 0.12, by - Math.cos(a) * 0.1, front], 0.032, [0, 0, 1], gold, 5); }
  P.disc([0, by + 0.115, front], 0.04, [0, 0, 1], gold, 6);
  push(gold, '#c9a24b', 'head', 0, { keepFar: true });
  push(P.fan([[-0.075, by + 0.06, front + 0.012], [-0.075, by - 0.045, front + 0.012], [0.085, by - 0.025, front + 0.012], [0.085, by + 0.04, front + 0.012]]), '#a3262a', 'head', 0);
  push(P.disc([0, by + 0.005, front + 0.02], 0.028, [0, 0, 1], P.mesh(), 6, 0), '#f4efe2', 'head', 0);
}
// trang trí mũ rộng vành: dải ruy băng quanh chân chóp, nơ, hai đoá hồng lụa, lá, hai lông đà điểu
function millinery({ hat }, push) {
  const rOf = (v, c) => Math.hypot(v[0] - c[0], v[2] - c[1]);
  const c = [0, hat.v.reduce((s, v) => s + v[2], 0) / hat.v.length];
  const rMax = Math.max(...hat.v.map((v) => rOf(v, c))), wide = hat.v.filter((v) => rOf(v, c) > rMax * 0.8);
  const brimY = wide.reduce((s, v) => s + v[1], 0) / wide.length, topY = Math.max(...hat.v.map((v) => v[1])), y = brimY + (topY - brimY) * 0.3;
  push(P.band([hat], 0, c[1], [[y - 0.13, 0.04], [y + 0.14, 0.04]], rMax * 0.75, 36), '#8d6470', 'head', 0.14, { keepFar: true });
  const at = (a, out, dy) => { const r = P.radius([hat], 0, y, c[1], a, rMax * 0.75) + out; return [Math.sin(a) * r, y + dy, c[1] + Math.cos(a) * r]; };
  const petals = [P.mesh(), P.mesh(), P.mesh()];
  flower(at(-0.75, 0.17, 0.08), 0.27, [-0.6, 0.55, 0.6], petals); flower(at(-1.35, 0.14, 0.04), 0.2, [-0.9, 0.5, 0.15], petals);
  flower(at(-0.2, 0.12, 0.02), 0.15, [-0.2, 0.55, 0.8], petals);
  petals.forEach((m, i) => push(m, ['#b97f88', '#d5a5a6', '#ecd3c4'][i], 'head', 0.2, { keepFar: i === 0 }));
  const leaves = P.mesh(); for (const [a, dy] of [[-1.7, 0], [0.2, -0.02], [-1.05, -0.06]]) bow.leaf(at(a, 0.1, dy), at(a + (a > -1 ? 0.35 : -0.35), 0.42, dy + 0.02), 0.13, leaves);
  push(leaves, '#56633f', 'head', 0.25);
  push(bow(at(1.5, 0.08, 0), 1.5, 0.3), '#7c5460', 'head', 0.14);
  const plume = P.mesh(); feather(at(-1.5, 0.06, 0.1), at(-2.55, 0.55, 0.62), 0.3, plume); feather(at(-1.4, 0.06, 0.12), at(-2.1, 0.2, 0.9), 0.24, plume);
  push(plume, '#e3dacb', 'head', 0.45, { keepFar: true });
}
module.exports = { outfit };
