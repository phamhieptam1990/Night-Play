import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';
// Kho mô hình .glb nạp lười: chỉ nạp mô hình của loài ở độ cao hiện tại và đang hoạt động (hàng đợi 2 tệp một lúc), thả bộ nhớ khi bay đi xa.
// Mỗi mô hình chỉ có MỘT bản (loài dùng chung tệp thì con thứ hai dùng hình khối dự phòng). Thiếu tệp (404) thì bỏ qua, không lỗi.
import { loadGLB, dropGLB, makeModel, staticGeometry } from '../../kham-pha/engine/fauna/kp-gltf.js';
import { mergeStatic } from './bt-merge.js';
import { labelGltf } from './bt-paint.js';
import { flockGeometry } from './bt-flockgeo.js';
import { range, activeNow, modelId, CLIP_SPEED, CLIP_KEEP } from './bt-data.js';
import { closeLoop, smoothClip, calmClip } from '../../kham-pha/engine/fauna/kp-loop.js';

const BASE = 'models/';
// hoạt ảnh có thể đưa thân ra xa gốc (khung bao lúc nạp lấy theo tư thế nghỉ): canh lại tâm theo tư thế đang bay
function recenter(model) {
  model.update(0.12, 0.12); model.holder.updateMatrixWorld(true);
  const box = new THREE.Box3(), v = new THREE.Vector3();
  model.holder.traverse((o) => { if (!o.isMesh) return; const n = o.geometry.attributes.position.count; for (let i = 0; i < n; i += 5) { o.getVertexPosition(i, v);
    box.expandByPoint(v.applyMatrix4(o.matrixWorld)); } });
  if (!box.isEmpty()) model.holder.children[0].position.sub(box.getCenter(v));
}
// chọn đoạn hoạt ảnh theo tên: vỗ cánh/bay thay vì đậu
const CLIPS = { 'qua-den': /./, 'chim-ruoi': /Hover_Idle/, 'doi-qua': /Wing_Flap/, 'buom-vua': /Flight_Loop/, 'ong-mat': /hover/, 'dai-bang-dau-trang': /./, 'doi-muoi': /./ };
const PAINTED_MODELS = new Set(['ngong-dau-soc', 'chim-se', 'mong-bien', 'qua-den']);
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
      // tệp quạ gộp đi bộ + bay trong một đoạn: chỉ cắt lấy 3 nhịp vỗ cánh
      if (id === 'qua-den' && gltf.animations.length && !gltf.userData.cut) { gltf.userData.cut = true; gltf.animations = [closeLoop(THREE.AnimationUtils.subclip(gltf.animations[0], 'fly', 73, 132, 30))]; }
      if (!gltf.userData.smooth) { gltf.userData.smooth = true; gltf.animations.forEach((c) => { smoothClip(c); if (CLIP_KEEP[id]) calmClip(c, CLIP_KEEP[id]); }); }
      if (PAINTED_MODELS.has(id)) labelGltf(gltf, m.forward);
      const model = makeModel(gltf, { forward: m.forward, clip: CLIPS[id], speed: CLIP_SPEED[id] });
      if (model.animated) recenter(model);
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
// các mô hình cần ở độ cao h (rộng hơn cửa sổ thả loài một chút để nạp trước), đang hoạt động, thuộc khu đang chọn
export function modelsFor(species, h, night, store, allow) {
  const out = [], seen = new Set(), w = Math.max(45, h * 0.05);
  for (const sp of species) {
    const r = range(sp), id = modelId(sp);
    if (!id || seen.has(id) || !store.has(id) || !allow(sp) || !activeNow(sp, night) || r.max < h - w || r.min > h + w) continue;
    seen.add(id); out.push(id);
  }
  return out;
}
