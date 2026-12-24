// Số ngẫu nhiên có hạt giống, nhiễu trơn và phép đặt bản sao cho InstancedMesh.
export function rng(seed) {
  let s = seed >>> 0;
  return (a = 0, b = 1) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a);
  };
}
const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export function noise(x, y = 0) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x, y) => noise(x, y) * 0.57 + noise(x * 2.3 + 7, y * 2.3) * 0.29 + noise(x * 5.1 + 3, y * 5.1) * 0.14;
export const sm = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export function placer(THREE) {
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), e = new THREE.Euler();
  return (mesh, i, x, y, z, rx, ry, rz, sx, sy = sx, sz = sx) => mesh.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), s.set(sx, sy, sz)));
}
// lưới (nu × nv) từ hàm điểm: fn(u, v) → [x, y, z, U, V, r, g, b]
export function grid(THREE, nu, nv, fn, flip = false) {
  const pos = [], uv = [], col = [], idx = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const d = fn(i / nu, j / nv);
      pos.push(d[0], d[1], d[2]);
      uv.push(d[3], d[4]);
      col.push(d[5] ?? 1, d[6] ?? 1, d[7] ?? 1);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      if (flip) idx.push(a, c, b, b, c, d);
      else idx.push(a, b, c, b, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// ghép nhiều hình (chỉ position, normal, uv) thành một
export function merge(THREE, list) {
  const pos = [], nor = [], uv = [];
  for (const g0 of list) {
    const g = g0.index ? g0.toNonIndexed() : g0, n = g.attributes.position.count;
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) {
        pos.push(g.attributes.position.array[i * 3 + k]);
        nor.push(g.attributes.normal.array[i * 3 + k]);
      }
      uv.push(g.attributes.uv ? g.attributes.uv.array[i * 2] : 0, g.attributes.uv ? g.attributes.uv.array[i * 2 + 1] : 0);
    }
    g0.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return out;
}
