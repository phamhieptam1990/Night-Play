// Nạp hull-far.glb (nguồn: img/NGUON.md) và tách theo triangle thành: bản "sạch" 1912, nửa mũi, nửa đuôi cho xác tàu. Mọi hình học được nướng sang toạ độ tàu
// (1 đơn vị = 1 m, +x mũi) rồi dùng chung bộ đệm đỉnh giữa các bản (chỉ khác chỉ số) nên không nhân đôi RAM; xác tàu bỏ ống khói, cờ, cửa sổ phát sáng.
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/libs/meshopt_decoder.module.js';
import { rustMat } from './tt-wreck-mat.js';

const BASE = new URL('../models/', import.meta.url).href;
export const CUT_BOW = -10, CUT_STERN = -78;                                        // vị trí gãy (toạ độ mô hình, m); ~ giữa ống khói 3 và 4 theo tư liệu
let cache = null;
const f32 = (a, n) => { const o = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) { o[i * n] = a.getX(i); o[i * n + 1] = a.getY(i); if (n > 2) o[i * n + 2] = a.getZ(i); } return o; };

export function loadHull(THREE) {
  return (cache ||= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(BASE + 'hull-far.glb').then((g) => {
    g.scene.updateMatrixWorld(true);
    const parts = [], nm = new THREE.Matrix3(), v = new THREE.Vector3();
    g.scene.traverse((o) => {
      if (!o.isMesh) return;
      const ga = o.geometry, n = ga.attributes.position.count, pos = f32(ga.attributes.position, 3), nor = ga.attributes.normal ? f32(ga.attributes.normal, 3) : null;
      nm.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < n; i++) {
        v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(o.matrixWorld); pos.set([v.x, v.y, v.z], i * 3);
        if (nor) { v.set(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]).applyMatrix3(nm).normalize(); nor.set([v.x, v.y, v.z], i * 3); }
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (nor) geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        else geo.computeVertexNormals();
      if (ga.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(f32(ga.attributes.uv, 2), 2));
      const idx = ga.index ? Array.from(ga.index.array) : Array.from({ length: n }, (_, i) => i);
      parts.push({ geo, idx, mat: o.material, tris: idx.length / 3 });
    });
    return parts;
  }));
}
const SKIP = /funnel|lights/i;
const thin = (p) => { const a = p.geo.attributes.position.array; let y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (const i of p.idx) { const y = a[i * 3 + 1], z = a[i * 3 + 2]; y0 = Math.min(y0, y);
  y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return y1 - y0 > 30 && z1 - z0 < 5; };   // cột buồm/dây: bỏ (đã đổ)
const pick = (idx, pos, f) => { const out = []; for (let i = 0; i < idx.length; i += 3) { const cx = (pos[idx[i] * 3] + pos[idx[i + 1] * 3] + pos[idx[i + 2] * 3]) / 3;
  if (f(cx)) out.push(idx[i], idx[i + 1], idx[i + 2]); } return out; };
const mk = (THREE, p, ids, mat) => { if (!ids.length) return null; const g = p.geo.clone(); g.setIndex(new THREE.BufferAttribute(new Uint32Array(ids), 1)); const m = new THREE.Mesh(g, mat);
  m.matrixAutoUpdate = false; return m; };
// Trả về nhóm: clean (con tàu 1912, từ x ≥ clean), bow (xác nửa mũi), stern (xác nửa đuôi)
export function splitHull(THREE, parts, kind, o = {}) {
  const grp = new THREE.Group(), mats = new Map(); let tri = 0;
  for (const p of parts) {
    const pos = p.geo.attributes.position.array, small = p.tris < 140 && p.tris > 20;
    let ids, mat;
    if (kind === 'clean') { ids = pick(p.idx, pos, (x) => x >= (o.minX ?? -140) && x <= (o.maxX ?? 140)); mat = p.mat; }
    else {
      if (SKIP.test(p.mat.name) || small || p.tris < 12 || thin(p)) continue;
      ids = kind === 'bow' ? pick(p.idx, pos, (x) => x >= CUT_BOW - 10) : pick(p.idx, pos, (x) => x <= CUT_STERN + 10);
      mat = mats.get(p.mat) || rustMat(THREE, p.mat, { part: kind, cut: kind === 'bow' ? CUT_BOW : CUT_STERN }); mats.set(p.mat, mat);
    }
    const m = mk(THREE, p, ids, mat); if (m) { grp.add(m); tri += ids.length / 3; }
  }
  grp.userData.tris = tri; grp.name = 'hull-' + kind; return grp;
}
// Điểm treo rusticle: lấy mẫu trên các tam giác của nhóm (theo diện tích), ưu tiên mặt đứng/ mặt dưới
export function sampleSurface(THREE, grp, count, rnd, minX = -1e9, maxX = 1e9) {
  const out = [], tris = []; let tot = 0; const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  grp.traverse((m) => {
    if (!m.isMesh || m.material.map) return;
    const P = m.geometry.attributes.position.array, I = m.geometry.index.array;
    for (let i = 0; i < I.length; i += 3) {
      a.fromArray(P, I[i] * 3); b.fromArray(P, I[i + 1] * 3); c.fromArray(P, I[i + 2] * 3);
      n.subVectors(b, a).cross(c.clone().sub(a)); const ar = n.length() * 0.5; if (ar < 0.2 || a.x < minX || a.x > maxX || a.y < 2) continue; n.normalize();
      if (n.y > 0.55) continue;
      tot += ar; tris.push({ ar: tot, a: a.clone(), b: b.clone(), c: c.clone(), n: n.clone() });
    }
  });
  for (let k = 0; k < count && tris.length; k++) {
    const r = rnd() * tot; let lo = 0, hi = tris.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (tris[mid].ar < r) lo = mid + 1; else hi = mid; }
    const t = tris[lo]; let u = rnd(), w = rnd(); if (u + w > 1) { u = 1 - u; w = 1 - w; }
    out.push({ p: t.a.clone().multiplyScalar(1 - u - w).addScaledVector(t.b, u).addScaledVector(t.c, w), n: t.n });
  }
  return out;
}
