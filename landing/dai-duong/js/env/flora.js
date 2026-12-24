// Thực vật/động vật bám đáy dựng bằng mã: bụi cỏ biển và hải quỳ (xúc tu thuôn), màu nằm trong đỉnh. Kích thước chuẩn: cao ~1.
function tube(THREE, out, pts, radii, sides, colors) {
  const base = out.pos.length / 3, up = new THREE.Vector3(0, 0, 1), a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3();
  pts.forEach((p, i) => {
    t.copy(pts[Math.min(pts.length - 1, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize();
    a.crossVectors(t, up); if (a.lengthSq() < 1e-8) a.set(1, 0, 0);
    a.normalize(); b.crossVectors(t, a).normalize();
    for (let s = 0; s < sides; s++) {
      const q = (s / sides) * Math.PI * 2, nx = a.x * Math.cos(q) + b.x * Math.sin(q), ny = a.y * Math.cos(q) + b.y * Math.sin(q), nz = a.z * Math.cos(q) + b.z * Math.sin(q), r = radii[i];
      out.pos.push(p.x + nx * r, p.y + ny * r, p.z + nz * r); out.nor.push(nx, ny, nz); out.col.push(...colors[i]);
    }
  });
  for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < sides; s++) {
    const p = base + i * sides + s, q = base + i * sides + ((s + 1) % sides); out.idx.push(p, q, p + sides, q, q + sides, p + sides);
  }
}
const finish = (THREE, out) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(out.nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3)); g.setIndex(out.idx);
  return g;
};
const lin = (THREE, hex) => new THREE.Color(hex).toArray();

export function anemoneGeometry(THREE, rnd, count) {
  const out = { pos: [], nor: [], col: [], idx: [] }, dark = lin(THREE, 0x4a3a30), mid = lin(THREE, 0x9a8468), tip = lin(THREE, 0xd8c4a6);
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / count), bx = Math.cos(a) * r * 0.5, bz = Math.sin(a) * r * 0.5, L = 0.55 + rnd() * 0.45, lean = 0.25 + r * 0.75;
    const pts = [], rad = [], col = [];
    for (let k = 0; k <= 3; k++) {
      const u = k / 3, out2 = lean * u * u * L * 0.9;
      pts.push(new THREE.Vector3(bx + Math.cos(a) * out2 + (rnd() - 0.5) * 0.04, 0.12 + u * L * (1 - 0.35 * lean * u), bz + Math.sin(a) * out2));
      rad.push(0.026 * (1 - u * 0.5) + (k === 3 ? 0.008 : 0)); col.push(k === 0 ? dark : k === 3 ? tip : mid);
    }
    tube(THREE, out, pts, rad, 5, col);
  }
  tube(THREE, out, [new THREE.Vector3(0, -0.05, 0), new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(0, 0.22, 0)], [0.3, 0.26, 0.1], 12, [dark, dark, dark]);
  return finish(THREE, out);
}
export function grassGeometry(THREE, rnd, blades) {
  const out = { pos: [], nor: [], col: [], idx: [] }, lo = lin(THREE, 0x25331a), hi = lin(THREE, 0x6e7c38), SEG = 4;
  for (let i = 0; i < blades; i++) {
    const a = rnd() * 6.28, r = rnd() * 0.55, x = Math.cos(a) * r, z = Math.sin(a) * r, H = 0.45 + rnd() * 0.55, w = 0.014 + rnd() * 0.012;
    const face = rnd() * 3.14, fx = Math.cos(face), fz = Math.sin(face), bend = (rnd() - 0.3) * 0.5, base = out.pos.length / 3;
    for (let k = 0; k <= SEG; k++) {
      const u = k / SEG, y = u * H, o = bend * u * u * H, ww = w * (1 - u * u * 0.8), c = lo.map((v, j) => v + (hi[j] - v) * u);
      for (const s of [-1, 1]) { out.pos.push(x + fx * ww * s - fz * o, y, z + fz * ww * s + fx * o); out.nor.push(-fz * 0.6, 0.8, fx * 0.6); out.col.push(...c); }
    }
    for (let k = 0; k < SEG; k++) { const p = base + k * 2; out.idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
  }
  return finish(THREE, out);
}

// bụi san hô cành nhỏ (rẻ tam giác) để phủ dày gò đá: cành toả, ngọn nhạt màu như Acropora
export function bushGeometry(THREE, rnd) {
  const out = { pos: [], nor: [], col: [], idx: [] }, base = lin(THREE, 0x6a5a48), mid = lin(THREE, 0xb49a78), tip = lin(THREE, 0xf2e6cc), V = (x, y, z) => new THREE.Vector3(x, y, z);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 11), p0 = V(Math.cos(a) * r * 0.16, 0, Math.sin(a) * r * 0.16);
    const p1 = V(Math.cos(a) * r * 0.36 + (rnd() - 0.5) * 0.1, 0.24 + rnd() * 0.16, Math.sin(a) * r * 0.36 + (rnd() - 0.5) * 0.1);
    const p2 = V(p1.x * 1.35 + (rnd() - 0.5) * 0.1, p1.y + 0.2 + rnd() * 0.22 * (1.2 - r), p1.z * 1.35 + (rnd() - 0.5) * 0.1);
    tube(THREE, out, [p0, p1, p2], [0.07, 0.048, 0.016], 4, [base, mid, tip]);
    const p3 = V(p1.x + Math.cos(a + 1.7) * 0.17, p1.y + 0.14 + rnd() * 0.12, p1.z + Math.sin(a + 1.7) * 0.17);
    tube(THREE, out, [p1, p3], [0.036, 0.012], 3, [mid, tip]);
  }
  return finish(THREE, out);
}
// san hô bàn: cuống ngắn + tán phẳng mép lượn, đầu nhánh li ti sáng màu
export function tableGeometry(THREE, rnd) {
  const out = { pos: [], nor: [], col: [], idx: [] }, under = lin(THREE, 0x4a4034), mid = lin(THREE, 0x9c8a68), rim = lin(THREE, 0xdccfae), N = 22, R = [0, 0.22, 0.4, 0.5];
  const edge = Array.from({ length: N }, () => 0.82 + rnd() * 0.32);
  const ring = (j, top) => { for (let i = 0; i < N; i++) {
    const a = (i / N) * 6.2832, r = R[j] * (j > 1 ? edge[i] : 1), bump = top && j && j < 3 ? (i % 2) * 0.035 + rnd() * 0.02 : 0;
    out.pos.push(Math.cos(a) * r, (top ? 0.36 : 0.31) + j * (top ? 0.012 : 0.025) + bump, Math.sin(a) * r); out.nor.push(Math.cos(a) * 0.2, top ? 0.98 : -0.98, Math.sin(a) * 0.2);
    out.col.push(...(!top ? under : j === 3 ? rim : (i + j) % 2 ? mid : rim.map((v, k) => (v + mid[k]) / 2)));
  } };
  for (const top of [true, false]) {
    const b = out.pos.length / 3; R.forEach((_, j) => ring(j, top));
    for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { const p = b + j * N + i, q = b + j * N + ((i + 1) % N); out.idx.push(p, q, p + N, q, q + N, p + N); }
  }
  tube(THREE, out, [new THREE.Vector3(0, -0.04, 0), new THREE.Vector3(0.02, 0.16, 0), new THREE.Vector3(0, 0.33, 0)], [0.13, 0.07, 0.17], 7, [under, under, under]);
  return finish(THREE, out);
}
