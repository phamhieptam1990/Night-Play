// Kho mô hình .glb của loài theo tầng: chỉ nạp loài ở độ cao hiện tại ±12 m đang hoạt động (hàng đợi 2 tệp một lúc), thả bộ nhớ khi đi xa.
// Cây/lá của cảnh nằm ở env/ (js/env); các cay-*.glb cũ không còn được vẽ. Kho vẫn đọc models.json để lấy ghi công + tỉ lệ.
import { loadGLB, dropGLB, makeModel } from '../../kham-pha/engine/fauna/kp-gltf.js';
import { aliasOf, presentAt } from './rx-alias.js';
import { AnimationUtils } from '../../kham-pha/engine/lib/three.module.min.js';
import { prepClips } from '../../kham-pha/engine/fauna/kp-loop.js';

const BASE = 'models/';
// clip hoạt ảnh chọn theo tên (mặc định lấy clip bơi/đầu tiên dùng được)
export const OPTS = { 'tinh-tinh': { clip: /^walk$/i }, 'voi-chau-a': { clip: /\|walk\|/i }, 'voi-rung-chau-phi': { clip: /\|walk$/i }, 'ca-sau-xiem': { clip: /^walk/i },
  'tu-can-toco': { clip: /flying/i, speed: 0.7 }, 'vet-do-ara': { clip: /fly/i, speed: 0.55 }, 'ho-siberia': { clip: /^walk$/i }, 'gau-nau': { speed: 1 }, 'ho-mang-chua': { clip: /^IdleLoop$/ },
  // vỗ cánh: clip gốc quá nhanh, ở 60 khung/giây nhìn thành rung
  'chao-mao': { speed: 0.36 }, 'khuou-mao-trang': { speed: 0.36 }, 'dai-bang-dau-trang': { speed: 0.4 } };
// clip hở (tư thế cuối khác tư thế đầu): trộn đoạn cuối về đầu để không giật mỗi vòng
export const OPEN_LOOP = new Set(['kien-vang', 'tu-can-toco', 'dai-bang-dau-trang', 'voi-chau-a']);
// tệp gộp cả cuộn hoạt cảnh (kiến: 76 giây gồm đi, cắn, lăn, chết; gốc dời hàng trăm đơn vị giữa các đoạn nên con vật nhảy chỗ,
// lộn người): chỉ giữ một nhịp bước tại chỗ. Số = khung đầu, khung cuối ở 30 khung/giây.
const CUT = { 'kien-vang': [0, 33] };
export function prep(gltf, id) {
  if (CUT[id] && !gltf.userData.prepped) gltf.animations = [AnimationUtils.subclip(gltf.animations[0], 'walk', ...CUT[id], 30)];
  prepClips(gltf, { loop: OPEN_LOOP.has(id) });
}

export async function createStore() {
  let meta = {};
  try { for (const m of await (await fetch(BASE + 'models.json')).json()) meta[m.speciesId] = m; } catch (e) { meta = {}; }
  const cache = {}, loading = {}, queue = [], keep = new Set(), subs = [];
  let busy = 0;
  async function run(id) {
    const m = meta[id]; if (!m) return null;
    try {
      const gltf = await loadGLB(BASE + m.file); prep(gltf, id);
      const model = makeModel(gltf, { forward: m.forward, ...(OPTS[id] || {}) });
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
// các mô hình cần ở độ cao h: loài thức (hoặc đang ngủ) trong cửa sổ và ±12 m quanh đó, thuộc khu đang chọn
export function modelsFor(species, h, night, store, allow) {
  const out = new Set();
  for (const d of [0, -7, 7]) for (const sp of presentAt(species, h + d, night, allow).list) {
    const id = aliasOf(sp).model;
    if (id && store.has(id)) out.add(id);
  }
  return [...out];
}
