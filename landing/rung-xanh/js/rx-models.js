// Kho mô hình .glb của loài theo tầng: chỉ nạp loài ở độ cao hiện tại ±12 m đang hoạt động (hàng đợi 2 tệp một lúc), thả bộ nhớ khi đi xa.
// Cây/lá của cảnh nằm ở env/ (js/env); các cay-*.glb cũ không còn được vẽ. Kho vẫn đọc models.json để lấy ghi công + tỉ lệ.
import { loadGLB, dropGLB, makeModel } from '../../kham-pha/engine/fauna/kp-gltf.js';
import { aliasOf, range, activeNow } from './rx-alias.js';

const BASE = 'models/';
// clip hoạt ảnh chọn theo tên (mặc định lấy clip bơi/đầu tiên dùng được)
const OPTS = { 'tinh-tinh': { clip: /^walk$/i }, 'voi-chau-a': { clip: /\|walk\|/i }, 'voi-rung-chau-phi': { clip: /\|walk$/i }, 'ca-sau-xiem': { clip: /^walk/i },
  'tu-can-toco': { clip: /flying/i }, 'vet-do-ara': { clip: /fly/i }, 'ho-siberia': { clip: /^walk$/i }, 'khi-dot-tay': { clip: /idle/i }, 'gau-nau': { speed: 1 } };

export async function createStore() {
  let meta = {};
  try { for (const m of await (await fetch(BASE + 'models.json')).json()) meta[m.speciesId] = m; } catch (e) { meta = {}; }
  const cache = {}, loading = {}, queue = [], keep = new Set(), subs = [];
  let busy = 0;
  async function run(id) {
    const m = meta[id]; if (!m) return null;
    try {
      const gltf = await loadGLB(BASE + m.file), model = makeModel(gltf, { forward: m.forward, ...(OPTS[id] || {}) });
      model.meta = m; model.id = id;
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
    meta, has: (id) => !!meta[id], get: (id) => cache[id] || null, onLoad: (f) => subs.push(f),
    want(ids) {
      keep.clear(); ids.forEach((i) => keep.add(i));
      for (const id of Object.keys(cache)) if (!keep.has(id)) { cache[id].dispose(); dropGLB(BASE + meta[id].file); delete cache[id]; }
      queue.length = 0; for (const id of ids) if (meta[id] && !cache[id] && !loading[id]) queue.push(id);
      pump();
    }
  };
}
// các mô hình cần ở độ cao h: loài trong cửa sổ ±12 m, đang hoạt động, thuộc khu đang chọn
export function modelsFor(species, h, night, store, allow) {
  const out = [], seen = new Set();
  for (const sp of species) {
    const r = range(sp), id = aliasOf(sp).model;
    if (!id || seen.has(id) || !store.has(id) || !allow(sp) || !activeNow(sp, night) || r.max < h - 12 || r.min > h + 12) continue;
    seen.add(id); out.push(id);
  }
  return out;
}
