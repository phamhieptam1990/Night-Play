// Hình học isometric 30° + tô 3 mặt (trên sáng / trái vừa / phải tối) cho bộ sinh vật thể hero Neon Glass.
// Dùng bởi gen-iso-hero.js và iso-objects.js. Trục: +x chạy xuống-phải, +y chạy xuống-trái, +z lên.
// Mặt trái nhìn thấy = mặt y lớn nhất; mặt phải nhìn thấy = mặt x lớn nhất. Ánh sáng từ trên-trái.
'use strict';
const C30 = Math.cos(Math.PI / 6), S30 = 0.5, OX = 120, OY = 162;
const P = (x, y, z) => [OX + (x - y) * C30, OY + (x + y) * S30 - z];       // x' = (x-y)cos30, y' = (x+y)sin30 - z
const f = (n) => +n.toFixed(1);
const pts = (a) => a.map((p) => f(p[0]) + ',' + f(p[1])).join(' ');
const RX = Math.SQRT2 * C30, RY = Math.SQRT1_2;                              // hệ số elip của đường tròn nằm ngang

// Bảng tô: [màu phủ, độ đậm] cho mặt trên (t), trái (l), phải (r). w=trắng, k=--nk, x=--nx, b=đen.
const SH = {
  nx: { t: [['w', .5]], l: [], r: [['k', .42]] },
  wh: { t: [], l: [['x', .16]], r: [['k', .4]] },
  nk: { t: [['w', .22]], l: [], r: [['b', .28]] },
  cy: { t: [['w', .35]], l: [], r: [['k', .42]] },
  hx: { t: [['w', .45]], l: [], r: [['k', .4]] },
};

function kit(ctx) {
  const defs = [], out = [];
  let uid = 0;
  const id = (s) => `pni-${ctx.id}-${s}`;
  const col = (c) => {
    if (c === 'nx') return `var(--nx,${ctx.nx})`;
    if (c === 'x') return `var(--nx,${ctx.nx})`;
    if (c === 'nk' || c === 'k') return `var(--nk,${ctx.nk})`;
    if (c === 'cy') return 'var(--cy,#5ff3ff)';
    if (c === 'wh') return '#eef2ff';
    if (c === 'w') return '#fff';
    if (c === 'b') return '#000';
    return c;
  };
  const tbl = (role) => SH[role] || SH.hx;
  const paint = (role, face, mk) => {                                       // lớp nền + lớp phủ sáng/tối
    let s = mk(`fill:${col(role)}`);
    for (const [c, a] of tbl(role)[face]) s += mk(`fill:${col(c)};fill-opacity:${a}`);
    return s;
  };
  const poly = (a, role, face) => paint(role, face, (st) => `<polygon points="${pts(a)}" style="${st}"/>`);
  const edge = (a, w = 1.3, op = .75) => `<path d="M${a.map((p) => f(p[0]) + ',' + f(p[1])).join('L')}" fill="none" ` +
    `style="stroke:var(--cy,#5ff3ff)" stroke-opacity="${op}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const add = (s) => { out.push(s); };
  const area = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);

  // Khối lăng trụ đứng từ đa giác mặt đáy (x,y) — hộp là trường hợp riêng.
  function ext(ring, z0, z1, role, o = {}) {
    const sg = area(ring) > 0 ? 1 : -1, n = ring.length, sides = [], ed = [];
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1];
      const nx = dy * sg, ny = -dx * sg;
      if (nx + ny > 1e-6) {
        sides.push({ d: (a[0] + b[0] + a[1] + b[1]) / 2, face: ny > nx ? 'l' : 'r', q: [P(...a, z0), P(...b, z0), P(...b, z1), P(...a, z1)] });
        ed.push([P(...a, z1), P(...b, z1)]);
      }
    }
    sides.sort((u, v) => u.d - v.d);
    for (const s of sides) add(poly(s.q, role, s.face));
    add(poly(ring.map((p) => P(p[0], p[1], z1)), role, 't'));
    if (o.edge !== false) for (const e of ed) add(edge(e, o.ew || 1.3));
    return sides;
  }
  function box(x0, y0, z0, x1, y1, z1, role, o = {}) {
    ext([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, role, o);
    const w = x1 - x0, h = z1 - z0;
    if (o.hl !== false && w >= 18 && h >= 16) {                              // vệt phản chiếu chéo trên mặt trái
      const zt = z1 - .1 * h, zb = z0 + .1 * h;
      add(`<polygon points="${pts([P(x0 + .36 * w, y1, zt), P(x0 + .5 * w, y1, zt), P(x0 + .26 * w, y1, zb), P(x0 + .12 * w, y1, zb)])}" style="fill:#fff;fill-opacity:.3"/>`);
    }
    if (o.tint) add(`<polygon points="${pts([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)])}" style="fill:${col(o.tint[0])};fill-opacity:${o.tint[1]}"/>`);
  }
  // Trụ / nón cụt (rt = bán kính trên), o.hole = màu lòng ly/bát, o.edge=false tắt viền cyan.
  function cyl(cx, cy, r, z0, z1, role, o = {}) {
    const rt = o.rt === undefined ? r : o.rt, [bx, by] = P(cx, cy, z0), [tx, ty] = P(cx, cy, z1);
    const rxb = r * RX, ryb = r * RY, rxt = rt * RX, ryt = rt * RY;
    const gid = id('cs');
    if (!defs.some((d) => d.includes(`id="${gid}"`))) defs.push(
      `<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".34"/>` +
      `<stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="${col('k')}" stop-opacity="0"/>` +
      `<stop offset="1" stop-color="${col('k')}" stop-opacity=".55"/></linearGradient>`);
    const d = `M${f(bx - rxb)},${f(by)}A${f(rxb)},${f(ryb)} 0 0 0 ${f(bx + rxb)},${f(by)}L${f(tx + rxt)},${f(ty)}` +
      `A${f(rxt)},${f(ryt)} 0 0 1 ${f(tx - rxt)},${f(ty)}Z`;
    add(paint(role, 'l', (st) => `<path d="${d}" style="${st}"/>`));
    add(`<path d="${d}" fill="url(#${gid})"/>`);
    const u1 = -.64, u2 = -.5, g = (u) => Math.sqrt(1 - u * u);
    if (z1 - z0 >= 14) add(`<polygon points="${pts([[tx + u1 * rxt, ty + ryt * g(u1)], [tx + u2 * rxt, ty + ryt * g(u2)],
      [bx + u2 * rxb, by + ryb * g(u2)], [bx + u1 * rxb, by + ryb * g(u1)]])}" style="fill:#fff;fill-opacity:.3"/>`);
    add(paint(role, 't', (st) => `<ellipse cx="${f(tx)}" cy="${f(ty)}" rx="${f(rxt)}" ry="${f(ryt)}" style="${st}"/>`));
    if (o.hole) {
      add(`<ellipse cx="${f(tx)}" cy="${f(ty + 1)}" rx="${f(rxt * .84)}" ry="${f(ryt * .84)}" style="fill:${col(o.hole)}"/>`);
      add(`<ellipse cx="${f(tx - rxt * .2)}" cy="${f(ty + ryt * .1)}" rx="${f(rxt * .4)}" ry="${f(ryt * .3)}" style="fill:#fff;fill-opacity:.18"/>`);
    }
    if (o.edge !== false) add(`<path d="M${f(tx - rxt)},${f(ty)}A${f(rxt)},${f(ryt)} 0 0 0 ${f(tx + rxt)},${f(ty)}" ` +
      `fill="none" style="stroke:var(--cy,#5ff3ff)" stroke-opacity=".75" stroke-width="1.3" stroke-linecap="round"/>`);
  }
  function sph(cx, cy, cz, r, role) {
    const [x, y] = P(cx, cy, cz), gid = id('sp');
    if (!defs.some((d) => d.includes(`id="${gid}"`))) defs.push(
      `<radialGradient id="${gid}" cx=".34" cy=".3" r=".78"><stop offset="0" stop-color="#fff" stop-opacity=".6"/>` +
      `<stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="${col('k')}" stop-opacity=".12"/>` +
      `<stop offset="1" stop-color="${col('k')}" stop-opacity=".6"/></radialGradient>`);
    add(paint(role, 'l', (st) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" style="${st}"/>`));
    add(`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#${gid})"/>`);
  }
  // Tấm đứng (đa giác trong mặt phẳng x-z, có độ dày theo y): mặt trước y1, dày d. rings[0]=viền ngoài, còn lại=lỗ.
  function slab(rings, y1, d, role, o = {}) {
    const xz = (r, y) => r.map((p) => P(p[0], y, p[1]));
    const dpath = (y) => rings.map((r) => 'M' + xz(r, y).map((p) => f(p[0]) + ',' + f(p[1])).join('L') + 'Z').join('');
    const ring = rings[0], sg = area(ring) > 0 ? 1 : -1, ed = [], grp = { t: '', r: '' };
    for (let i = 0; i < ring.length; i++) {                                  // chỉ 3 mặt: trước + cạnh trên + cạnh phải
      const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nxx = (b[1] - a[1]) * sg / L, nzz = -(b[0] - a[0]) * sg / L;
      if (nzz > .25 || nxx > .25) {
        grp[nzz >= nxx ? 't' : 'r'] += 'M' + [P(a[0], y1, a[1]), P(b[0], y1, b[1]), P(b[0], y1 - d, b[1]), P(a[0], y1 - d, a[1])].map((p) => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
        if (nzz > .3) ed.push([P(a[0], y1, a[1]), P(b[0], y1, b[1])]);
      }
    }
    for (const k of ['r', 't']) if (grp[k]) add(paint(role, k, (st) => `<path d="${grp[k]}" style="${st}"/>`));
    const fd = dpath(y1);
    add(paint(role, 'l', (st) => `<path d="${fd}" fill-rule="evenodd" style="${st}"/>`));
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), w = x1 - x0, h = z1 - z0;
    const cid = id('c' + (uid++));
    defs.push(`<clipPath id="${cid}"><path d="${fd}" clip-rule="evenodd"/></clipPath>`);
    add(`<polygon clip-path="url(#${cid})" style="fill:#fff;fill-opacity:.28" points="${pts([P(x0 + .3 * w, y1, z1 + 2), P(x0 + .42 * w, y1, z1 + 2),
      P(x0 + .12 * w, y1, z0 - 2), P(x0, y1, z0 - 2)])}"/>`);
    if (o.edge !== false) for (const e of ed) add(edge(e, 1.3));
  }
  const circ = (cx, cz, r, n = 28) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(2 * Math.PI * i / n), cz + r * Math.sin(2 * Math.PI * i / n)]);
  // Hình chữ nhật bo góc; rd = số hoặc [trên-trái, trên-phải, dưới-phải, dưới-trái]. Vòng ngược chiều kim đồng hồ.
  function rrect(x0, z0, x1, z1, rd) {
    const r = Array.isArray(rd) ? rd : [rd, rd, rd, rd], out2 = [];
    const arc = (cx, cz, a0, rr) => { for (let i = 0; i <= 3; i++) { const a = (a0 + 90 * i / 3) * Math.PI / 180; out2.push([cx + rr * Math.cos(a), cz + rr * Math.sin(a)]); } };
    arc(x1 - r[2], z0 + r[2], -90, r[2]); arc(x1 - r[1], z1 - r[1], 0, r[1]); arc(x0 + r[0], z1 - r[0], 90, r[0]); arc(x0 + r[3], z0 + r[3], 180, r[3]);
    return out2;
  }
  const fdec = (ring, y, c, a = 1) => add(`<polygon points="${pts(ring.map((p) => P(p[0], y, p[1])))}" style="fill:${col(c)};fill-opacity:${a}"/>`);  // dán lên mặt trước
  const pdec = (ring, z, c, a = 1) => add(`<polygon points="${pts(ring.map((p) => P(p[0], p[1], z)))}" style="fill:${col(c)};fill-opacity:${a}"/>`);  // dán lên mặt nằm
  const line3 = (a, c, w, op = 1, dash) => add(`<path d="M${a.map((p) => P(...p).map(f).join(',')).join('L')}" fill="none" style="stroke:${col(c)}" ` +
    `stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`);
  const dot = (x, y, z, r, c, a = 1, dx = 0, dy = 0) => { const p = P(x, y, z); add(`<circle cx="${f(p[0] + dx)}" cy="${f(p[1] + dy)}" r="${r}" style="fill:${col(c)};fill-opacity:${a}"/>`); };
  // Mái dù: n múi, mỗi múi tô theo hướng sáng, vẽ từ sau ra trước.
  function dome(cx, cy, R, z0, H, n, roles) {
    const gores = [];
    for (let i = 0; i < n; i++) {
      const t0 = 2 * Math.PI * i / n, t1 = 2 * Math.PI * (i + 1) / n, tm = (t0 + t1) / 2, pr = (t, k) => {
        const ph = k / 6 * Math.PI / 2; return P(cx + R * Math.cos(ph) * Math.cos(t), cy + R * Math.cos(ph) * Math.sin(t), z0 + H * Math.pow(Math.sin(ph), .85));
      };
      const L = [], Rr = [];
      for (let k = 0; k <= 6; k++) { L.push(pr(t0, k)); Rr.push(pr(t1, k)); }
      const rm = pr(tm, 0); rm[1] -= 0; const sc = P(cx + R * .94 * Math.cos(tm), cy + R * .94 * Math.sin(tm), z0 + 4.5);
      gores.push({ d: Math.cos(tm) + Math.sin(tm), b: (Math.sin(tm) - Math.cos(tm)) / 1.41, i, q: L.concat(Rr.reverse(), [sc]), rim: [pr(t0, 0), pr(t1, 0)] });
    }
    gores.sort((a, b) => a.d - b.d);
    for (const g of gores) {
      const role = roles[g.i % roles.length];
      add(`<polygon points="${pts(g.q)}" style="fill:${col(role)}" stroke="${col(role)}" stroke-width=".6" stroke-linejoin="round"/>`);
      add(`<polygon points="${pts(g.q)}" style="fill:${g.b > 0 ? '#fff' : col('k')};fill-opacity:${(g.b > 0 ? .34 * g.b : .2 * -g.b).toFixed(2)}"/>`);
      if (g.d > 0) add(edge(g.rim, 1.2, .7));
    }
  }
  return { P, box, cyl, sph, slab, ext, circ, rrect, fdec, pdec, line3, dot, dome, raw: add, col, defs, out, id };
}
module.exports = { P, f, pts, RX, RY, kit, OX, OY };
