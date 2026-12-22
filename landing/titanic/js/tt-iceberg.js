// Tảng băng thủ tục: khối băng ghồ ghề xanh-trắng (phần nổi), phần chìm vẽ thành vệt xanh mờ dưới mặt nước (tt-iceberg-fx.js).
// Kích thước chỉ biết qua lời khai (data/places.json: tang-bang, tranh cãi): cao khoảng 15-30 m trên mặt nước là ƯỚC TÍNH. 1 đơn vị = 1 m, mực nước y = 0.
import * as THREE from 'three';
import { waterGlow, waterlineFoam } from './tt-iceberg-fx.js';

const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function vn(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), f = (t) => t * t * (3 - 2 * t), a = f(x - xi), b = f(y - yi), c = f(z - zi), L = (p, q, t) => p + (q - p) * t;
  const g = (i, j, k) => h3(xi + i, yi + j, zi + k);
  return L(L(L(g(0, 0, 0), g(1, 0, 0), a), L(g(0, 1, 0), g(1, 1, 0), a), b), L(L(g(0, 0, 1), g(1, 0, 1), a), L(g(0, 1, 1), g(1, 1, 1), a), b), c);
}
const fbm = (x, y, z, o = 5) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * vn(x, y, z); x = x * 2.1 + 3.1; y = y * 2.1 + 1.7; z = z * 2.1 + 5.3; a *= 0.5; } return s; };

// opts: detail (độ mịn), height (m trên mặt nước, ước tính 15-30), width (m), depthRatio (phần chìm lớn hơn phần nổi), seed
export function createIceberg(T = THREE, opts = {}) {
  const { detail = 14, height = 26, width = 84, seed = 3.7 } = opts;
  const g = new T.IcosahedronGeometry(1, detail).toNonIndexed(), p = g.attributes.position, col = [];
  const sx = width / 2, sz = width * 0.31, top = height / 0.82;
  for (let i = 0; i < p.count; i++) {
    const v = new T.Vector3(p.getX(i), p.getY(i), p.getZ(i)).normalize();
    const big = fbm(v.x * 1.2 + seed, v.y * 1.2, v.z * 1.2, 4), small = fbm(v.x * 6 + seed, v.y * 6, v.z * 6, 3);
    const ridge = 1 - Math.abs(2 * fbm(v.x * 2.4, v.y * 2.4 + 4, v.z * 2.4 + seed, 4) - 1), terr = Math.round(v.y * 7) / 7;   // bậc thang: mặt phẳng cắt như băng nứt
    const r = 0.5 + 0.95 * big + 0.16 * small + 0.4 * ridge * ridge;
    const yy = (v.y > 0 ? (0.4 * v.y + 0.6 * terr) * (0.62 + 0.55 * Math.pow(v.y, 1.2)) : 0) * r * top;
    const x = v.x * r * sx, z = v.z * r * sz * (1 + 0.25 * big);
    p.setXYZ(i, x, Math.max(-0.4, yy - (yy < 1.5 ? 0.4 : 0)), z);
    const hN = Math.min(1, Math.max(0, yy) / height), shade = 0.5 + 0.5 * small;
    const c = new T.Color().setHSL(0.56 - 0.03 * hN, 0.1 + 0.3 * (1 - hN) * (1 - shade * 0.5), 0.6 + 0.3 * hN * shade + 0.1 * ridge);
    if (yy < height * 0.12) c.lerp(new T.Color('#2f8fb0'), 0.55 * (1 - yy / (height * 0.12)));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.42, metalness: 0.02, emissive: '#6a93b4', emissiveIntensity: opts.glow ?? 0.13 }));
  const grp = new T.Group(); grp.name = 'iceberg'; grp.add(mesh);
  const glow = waterGlow(T, width * 0.7, width * 0.42), foam = waterlineFoam(T, width * 0.5, width * 0.3);
  grp.add(glow.mesh, foam.mesh);
  grp.userData = { height, width, tick(time) { glow.u.uTime.value = time; foam.u.uTime.value = time; }, setLight(k) { glow.u.uI.value = k; foam.u.uI.value = k; } };
  return grp;
}
export const buildIceberg = (detail = 14, opts = {}) => createIceberg(THREE, { detail, ...opts });   // tt-scene.js (?scene=iceberg)
