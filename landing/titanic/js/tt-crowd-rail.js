// Người đứng yên ngoài các khu (lan can Carpathia, thợ đứng gần máy quay ở xưởng Belfast): người 3D đứng thở.
// Chỉ tải khi cảnh hiện; tải lỗi thì không có ai.
import * as THREE from 'three';
import { loadPeople, peopleMesh } from './tt-crowd-people.js';

const KINDS = ['m2', 'f2', 'c', 'sa', 'm2', 'f2'];
export function railPeople(spots, kinds = KINDS) {
  const group = new THREE.Group(), o = new THREE.Object3D(), list = spots.map((s, i) => ({ ...s, kind: kinds[i % kinds.length], i }));
  let asked = false, types = null, meshes = {};
  function load() {
    asked = true;
    const want = Object.fromEntries(list.map((p) => [p.kind, ['idle']]));
    loadPeople(want).then((t) => {
      types = t;
      for (const k in t) { meshes[k] = peopleMesh(t[k], 1, list.filter((p) => p.kind === k).length); group.add(meshes[k]); }
    });
  }
  return { group, update(ts, show) {
    for (let n = group; n; n = n.parent) if (!n.visible) return;       // cảnh đang ẩn thì chưa tải
    if (!asked) load();
    if (!types) return;
    Object.values(meshes).forEach((m) => (m.count = 0));
    list.forEach((p) => {
      const im = meshes[p.kind]; if (!im || p.i >= list.length * show) return;
      const at = types[p.kind].baked.at.idle, f = (ts / 8 + p.i * 0.37) % 1 * at.n, a = Math.floor(f), j = im.count++;
      o.position.set(p.x, p.y, p.z); o.rotation.set(0, (p.r || 0) + Math.sin(ts * 0.3 + p.i) * 0.25, 0); o.updateMatrix(); im.setMatrixAt(j, o.matrix);
      im.geometry.attributes.iAnim.setXYZW(j, at.row + a, at.row + ((a + 1) % at.n), f - a, 0); im.geometry.attributes.iVar.setX(j, p.i % 3);
    });
    Object.values(meshes).forEach((m) => { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iAnim.needsUpdate = true; m.geometry.attributes.iVar.needsUpdate = true; });
  } };
}
