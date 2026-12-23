// Kho mô hình .glb theo vùng: chỉ nạp loài ở vùng hiện tại ± 1 (hàng đợi, 2 tệp một lúc, vùng hiện tại trước), thả bộ nhớ khi đi xa.
import { loadGLB, dropGLB, makeModel, staticGeometry } from '../../kham-pha/engine/fauna/kp-gltf.js';
import { depthRange } from '../../kham-pha/engine/fauna/kp-species.js';
import { ZONES, zoneAt } from './dd-zones.js';
import { aliasOf } from './dd-alias.js';

const BASE = 'models/';
// cảnh rạn (không phải loài): san hô CC0 + khối rạn, chỉ vùng sáng
export const DECOR = ['san-ho', 'hai-quy'];
const OPTS = { 'ca-den-long': { clip: /defualt|default/i }, 'chim-canh-cut': { clip: /swim/i }, 'ca-voi-xanh': { speed: 0.7 } };

export async function createStore() {
  let meta = {};
  try { for (const m of await (await fetch(BASE + 'models.json')).json()) meta[m.speciesId] = m; } catch (e) { meta = {}; }
  const cache = {}, loading = {}, queue = [], keep = new Set();
  let busy = 0;
  const subs = [];
  async function run(id) {
    const m = meta[id]; if (!m) return null;
    try {
      const gltf = await loadGLB(BASE + m.file);
      const model = makeModel(gltf, { forward: m.forward, ...(OPTS[id] || {}) });
      model.meta = m; model.id = id; model.gltf = gltf;
      if (keep.has(id)) cache[id] = model; else model.dispose();
      return cache[id] || null;
    } catch (e) { console.warn('glb lỗi', id, e); return null; }
  }
  function pump() {
    while (busy < 2 && queue.length) {
      const id = queue.shift(); if (cache[id] || loading[id]) continue;
      busy++; loading[id] = run(id).then((r) => { busy--; delete loading[id]; if (r) subs.forEach((f) => f(id)); pump(); return r; });
    }
  }
  return {
    meta, has: (id) => !!meta[id],
    get: (id) => cache[id] || null,
    onLoad: (f) => subs.push(f),
    // ids: danh sách model cần giữ (thứ tự = ưu tiên); phần còn lại bị thả
    want(ids) {
      keep.clear(); ids.forEach((i) => keep.add(i));
      for (const id of Object.keys(cache)) if (!keep.has(id)) { cache[id].dispose(); dropGLB(BASE + meta[id].file); delete cache[id]; }
      queue.length = 0; for (const id of ids) if (meta[id] && !cache[id] && !loading[id]) queue.push(id);
      pump();
    },
    // hình học đàn cá (ca-he) dùng InstancedMesh, tính một lần
    async schoolGeo(id) {
      const m = meta[id]; if (!m) return null;
      try { return staticGeometry(await loadGLB(BASE + m.file), m.forward); } catch (e) { return null; }
    }
  };
}
// các model cần cho độ sâu d: vùng hiện tại trước, rồi vùng kề bên (± 1)
export function modelsFor(species, depth, store) {
  const zi = ZONES.indexOf(zoneAt(depth)), out = [], seen = new Set();
  const add = (id) => { if (id && store.has(id) && !seen.has(id)) { seen.add(id); out.push(id); } };
  for (const k of [0, 1, -1]) {
    const z = ZONES[zi + k]; if (!z) continue;
    for (const sp of species) { const r = depthRange(sp); if (r.max >= z.from && r.min < z.to) add(aliasOf(sp).model); }
    if (k === 0 && depth < 200) DECOR.forEach(add);
  }
  if (depth < 450) { add('ca-voi-xanh'); add('tho-lan'); }   // thợ lặn chỉ khi models.json có tho-lan
  if (depth > 40 && depth < 1700) add('sua');   // sứa trôi trang trí vùng chạng vạng
  return out;
}
