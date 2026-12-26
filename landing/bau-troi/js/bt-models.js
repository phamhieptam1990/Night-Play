// Kho mô hình .glb nạp lười: chỉ nạp mô hình của loài ở độ cao hiện tại và đang hoạt động (hàng đợi 2 tệp một lúc), thả bộ nhớ khi bay đi xa.
// Mỗi mô hình chỉ có MỘT bản (loài dùng chung tệp thì con thứ hai dùng hình khối dự phòng). Thiếu tệp (404) thì bỏ qua, không lỗi.
import { loadGLB, dropGLB, makeModel, staticGeometry } from '../../kham-pha/engine/fauna/kp-gltf.js';
import { mergeStatic } from './bt-merge.js';
import { flockGeometry } from './bt-flockgeo.js';
import { range, activeNow, modelId, FLOCKS, FLOCK_MODEL } from './bt-data.js';

const BASE = 'models/';
// chọn đoạn hoạt ảnh theo tên: vỗ cánh/bay thay vì đậu
const CLIPS = { 'chim-ruoi': /Hover_Idle/, 'doi-qua': /Wing_Flap/, 'buom-vua': /Flight_Loop/, 'ong-mat': /hover/, 'dai-bang-dau-trang': /./, 'doi-muoi': /./ };
const MERGE = new Set(['dai-bang-dau-trang']);   // nhiều mesh tĩnh → gộp theo vật liệu
export async function createStore() {
  let meta = {};
  try { for (const m of await (await fetch(BASE + 'models.json')).json()) meta[m.file.replace('.glb', '')] = m; } catch (e) { meta = {}; }
  const cache = {}, loading = {}, queue = [], keep = new Set(), subs = [], dead = new Set(), pins = new Set();
  let busy = 0;
  async function run(id) {
    const m = meta[id]; if (!m) return null;
    try {
      const gltf = await loadGLB(BASE + m.file); if (MERGE.has(id) && !gltf.userData.merged) { gltf.userData.merged = mergeStatic(gltf); }
      const model = makeModel(gltf, { forward: m.forward, clip: CLIPS[id] });
      model.meta = m; model.id = id; model.gltf = gltf;
      if (keep.has(id)) cache[id] = model; else model.dispose();
      return cache[id] || null;
    } catch (e) { dead.add(id); console.warn('glb lỗi', id, e); return null; }
  }
  function pump() {
    while (busy < 2 && queue.length) {
      const id = queue.shift(); if (cache[id] || loading[id]) continue;
      busy++; loading[id] = run(id).then((r) => { busy--; delete loading[id]; if (r) subs.forEach((f) => f(id)); pump(); return r; });
    }
  }
  return {
    meta, has: (id) => !!meta[id] && !dead.has(id), get: (id) => cache[id] || null, onLoad: (f) => subs.push(f),
    staticGeo: (id) => (cache[id] ? staticGeometry(cache[id].gltf, cache[id].meta.forward) : null),
    flockGeo: (id) => (cache[id] ? flockGeometry(cache[id].gltf, cache[id].meta.forward) : null),
    want(ids) {
      keep.clear(); ids.forEach((i) => keep.add(i)); pins.forEach((i) => keep.add(i));
      for (const id of Object.keys(cache)) if (!keep.has(id)) { cache[id].dispose(); dropGLB(BASE + meta[id].file); delete cache[id]; }
      queue.length = 0; for (const id of [...pins, ...ids]) if (meta[id] && !cache[id] && !loading[id] && !dead.has(id)) queue.push(id);
      pump();
    },
    unpin: (id) => { pins.delete(id); },
    ready(id) { pins.add(id); keep.add(id); if (cache[id]) return Promise.resolve(cache[id]); if (!loading[id]) { queue.unshift(id); pump(); } return loading[id] || Promise.resolve(null); }
  };
}
// các mô hình cần ở độ cao h (cửa sổ ±45 m), đang hoạt động, thuộc khu đang chọn
export function modelsFor(species, h, night, store, allow) {
  const out = [], seen = new Set();
  for (const sp of species) {
    const r = range(sp), id = modelId(sp) || (FLOCKS[sp.id]?.f === 'v' ? FLOCK_MODEL : null);
    if (!id || seen.has(id) || !store.has(id) || !allow(sp) || !activeNow(sp, night) || r.max < h - 45 || r.min > h + 45) continue;
    seen.add(id); out.push(id);
  }
  return out;
}
