// Điểm neo của bộ phận trên màn hình và khung bao con tôm: chỉ tính xương cho vài trăm đỉnh mẫu,
// mỗi khung tối đa một lần, nên gọi mỗi khung hình được.
import * as THREE from '/vu-tru/lib/three.module.min.js';

import { laMang } from './benh-to.js';

const SAMPLES = 1100, NEAR_PX = 9, DEPTH_GAP = 0.22;

export async function makeAnchors(shrimp, parts, nhip = async () => {}) {
  const picks = [], anchors = parts.map(() => []), mang = parts.length;
  anchors.push([]);   // neo phụ: vùng mang
  const total = shrimp.meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0);
  const step = Math.max(1, Math.round(total / SAMPLES)), v = new THREE.Vector3();
  // mỗi bộ phận có một neo cho từng bên thân: đỉnh gần trọng tâm bên đó nhất (tư thế gốc)
  const sum = parts.map(() => [new THREE.Vector4(), new THREE.Vector4()]), all = [];
  for (const mesh of shrimp.meshes) {
    const pos = mesh.geometry.attributes.position, part = mesh.geometry.attributes.aPart;
    mesh.updateWorldMatrix(true, false);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); mesh.applyBoneTransform(i, v); v.applyMatrix4(mesh.matrixWorld);
      all.push({ mesh, i, id: part.getX(i), x: v.x, y: v.y, z: v.z });
      if (i % step === 0) picks.push({ mesh, i, id: part.getX(i), x: 0, y: 0, d: 0 });
      if ((i & 511) === 511) await nhip();
    }
  }
  const mid = all.reduce((s, a) => s + a.x, 0) / all.length;
  for (const a of all) sum[a.id][a.x < mid ? 0 : 1].add(new THREE.Vector4(a.x, a.y, a.z, 1));
  for (let id = 1; id < parts.length; id++) {
    for (const [side, s] of sum[id].entries()) {
      if (!s.w) continue;
      s.multiplyScalar(1 / s.w);
      let best = null, bd = Infinity;
      for (const a of all) {
        if (a.id !== id || (a.x < mid ? 0 : 1) !== side) continue;
        const d = (a.x - s.x) ** 2 + (a.y - s.y) ** 2 + (a.z - s.z) ** 2;
        if (d < bd) { bd = d; best = a; }
      }
      anchors[id].push({ mesh: best.mesh, i: best.i, id, x: 0, y: 0, d: 0 });
    }
  }

  // mang: đỉnh giáp trong vùng mang, mỗi bên một điểm gần trọng tâm
  for (const side of [0, 1]) {
    const list = all.filter((a) => (a.x < mid ? 0 : 1) === side && a.id === 8).filter((a) => {
      const x = a.mesh.geometry.attributes.aXet;
      return laMang(x.getX(a.i), x.getY(a.i));
    });
    if (!list.length) continue;
    const c = list.reduce((s, a) => s.add(v.set(a.x, a.y, a.z)), new THREE.Vector3()).divideScalar(list.length);
    const d = (a) => (a.x - c.x) ** 2 + (a.y - c.y) ** 2 + (a.z - c.z) ** 2;
    const best = list.reduce((m, a) => (d(a) < d(m) ? a : m));
    anchors[mang].push({ mesh: best.mesh, i: best.i, id: 8, x: 0, y: 0, d: 0 });
  }

  let stamp = -1;
  const box = { x: 0, y: 0, w: 0, h: 0 };
  function place(p, camera, w, h) {
    v.fromBufferAttribute(p.mesh.geometry.attributes.position, p.i);
    p.mesh.applyBoneTransform(p.i, v);
    v.applyMatrix4(p.mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
    p.d = -v.z;
    v.applyMatrix4(camera.projectionMatrix);
    p.x = ((v.x + 1) / 2) * w; p.y = ((1 - v.y) / 2) * h;
  }
  function sample(frame, camera, w, h) {
    if (frame === stamp) return;
    stamp = frame;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of picks) {
      place(p, camera, w, h);
      if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y;
    }
    for (const list of anchors) for (const a of list) place(a, camera, w, h);
    Object.assign(box, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  }
  return {
    /** điểm neo của bộ phận (chọn bên gần máy quay); khuat = có bộ phận khác che phía trước */
    at(id, frame, camera, w, h) {
      sample(frame, camera, w, h);
      const list = anchors[id];
      if (!list?.length) return null;
      let best = null, hidden = true;
      for (const a of [...list].sort((m, n) => m.d - n.d)) {
        const covered = picks.some((p) => p.id !== id && a.d - p.d > DEPTH_GAP && Math.abs(p.x - a.x) < NEAR_PX && Math.abs(p.y - a.y) < NEAR_PX);
        best ||= a;
        if (!covered) { best = a; hidden = false; break; }
      }
      return { x: best.x, y: best.y, khuat: hidden };
    },
    /** vị trí thế giới của neo gần máy quay (cho máy quay soi tới) */
    world(id, camera, out) {
      const list = anchors[id];
      if (!list?.length) return null;
      let bd = Infinity;
      for (const a of list) {
        v.fromBufferAttribute(a.mesh.geometry.attributes.position, a.i);
        a.mesh.applyBoneTransform(a.i, v);
        v.applyMatrix4(a.mesh.matrixWorld);
        const d = v.distanceToSquared(camera.position);
        if (d < bd) { bd = d; out.copy(v); }
      }
      return out;
    },
    /** toạ độ thế giới + mã bộ phận của các đỉnh mẫu (cho trang Bệnh tính khung vừa khít); out được dùng lại */
    diem(out) {
      picks.forEach((p, k) => {
        v.fromBufferAttribute(p.mesh.geometry.attributes.position, p.i);
        p.mesh.applyBoneTransform(p.i, v);
        v.applyMatrix4(p.mesh.matrixWorld);
        const o = (out[k] ||= { x: 0, y: 0, z: 0, id: p.id });
        o.x = v.x; o.y = v.y; o.z = v.z;
      });
      return out;
    },
    box(frame, camera, w, h) { sample(frame, camera, w, h); return { ...box }; },
  };
}
