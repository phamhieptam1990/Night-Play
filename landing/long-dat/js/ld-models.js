// Kho mô hình .glb nạp lười (hàng đợi 2 tệp một lúc, thả bộ nhớ khi xa): chỉ nạp loài đang ở gần độ sâu hiện tại. Mô hình chuẩn hoá cạnh dài nhất = 1 đơn vị (kp-gltf), mũi +x theo `forward`
// trong data/models.json (có thể ghi đè ở FWD sau khi kiểm bằng ảnh). Thiếu tệp (404) thì bỏ qua, không lỗi.
import { loadGLB, dropGLB, makeModel } from '../../kham-pha/engine/fauna/kp-gltf.js';
import { modelId } from './ld-data.js';
import { LIVE, SWIM_WAVE, FLAP_SPEED } from './ld-cast.js';
import { addSwimWave } from '../../kham-pha/engine/fauna/kp-wave.js';
import { tint } from './ld-tint.js';
import { smoothClip } from '../../kham-pha/engine/fauna/kp-loop.js';

const BASE = 'models/';
export const FWD = {
    archaeopteryx: '+x',
    'ca-hang-nam': '+x',
    'ho-rang-kiem': '+x',
    'khung-long-lung-kiem': '+x',
    'kien-cat-la': '+x',
    'lung-chau-au': '+x',
    'lung-lon': '+x'
  }; // bản đúc phiến đá: nhìn thẳng mặt phẳng
export const ANIM = { 'song-mammoth': /Walk/, 'song-smilodon': /Trot/, 'song-bat1': /Flap/ };
export const CLIPS = { 'chuot-dong': /Walk|Run|Idle/i };
// clip vỗ cánh chỉ 3-4 khoá mỗi nhịp → làm mịn một lần cho mỗi tệp (trước khi tạo mixer)
export function smoothOnce(gltf) {
  if (gltf.userData.smooth) return;
  gltf.userData.smooth = true;
  gltf.animations.forEach((c) => smoothClip(c));
}
export async function createStore() {
  let meta = {};
  try {
    for (const m of await (await fetch('data/models.json')).json()) meta[m.file.replace('.glb', '')] = m;
    // mô hình sống (cảnh Dựng lại + dơi)
    for (const m of await (await fetch('data/era-models.json')).json()) meta['song-' + m.key] = m;
  } catch (e) {
    console.warn('models.json lỗi', e);
  }
  const cache = {},
    loading = {},
    queue = [],
    keep = new Set(),
    subs = [],
    dead = new Set(),
    pins = new Set();
  let busy = 0;
  async function run(id) {
    const m = meta[id];
    if (!m) return null;
    try {
      const gltf = await loadGLB(BASE + m.file);
      smoothOnce(gltf);
      const speed = id === 'song-bat1' ? 1.4 : id === 'song-smilodon' ? 0.6 : FLAP_SPEED[id];
      const model = makeModel(gltf, { forward: FWD[id] || m.forward, clip: CLIPS[id] || ANIM[id], speed });
      model.meta = m;
      model.id = id;
      tint(model.holder, id);
      if (SWIM_WAVE[id]) addSwimWave(model, SWIM_WAVE[id]);
      if (keep.has(id)) cache[id] = model;
      else model.dispose();
      return cache[id] || null;
    } catch (e) {
      dead.add(id);
      console.warn('glb lỗi', id, e);
      return null;
    }
  }
  function pump() {
    while (busy < 2 && queue.length) {
      const id = queue.shift();
      if (cache[id] || loading[id]) continue;
      busy++;
      loading[id] = run(id).then((r) => {
        busy--;
        delete loading[id];
        if (r) subs.forEach((f) => f(id));
        pump();
        return r;
      });
    }
  }
  return {
    meta,
    has: (id) => !!meta[id] && !dead.has(id),
    get: (id) => cache[id] || null,
    onLoad: (f) => subs.push(f),
    pin(ids) {
      ids.forEach((i) => pins.add(i));
      this.want([]);
    },
    want(ids0) {
      const ids = [...new Set([...ids0, ...pins])];
      keep.clear();
      ids.forEach((i) => keep.add(i));
      for (const id of Object.keys(cache))
        if (!keep.has(id)) {
          cache[id].dispose();
          dropGLB(BASE + meta[id].file);
          delete cache[id];
        }
      queue.length = 0;
      for (const id of ids) if (meta[id] && !cache[id] && !loading[id] && !dead.has(id)) queue.push(id);
      pump();
    }
  };
}
// các mô hình cần quanh toạ độ y của máy quay (cửa sổ ±win đơn vị), thuộc khu đang chọn
export function modelsFor(species, y, store, allow, win = 11) {
  const out = [];
  for (const sp of species) {
    const id = LIVE[sp.id] || modelId(sp);
    if (!id || out.includes(id) || !store.has(id) || !allow(sp) || sp._y[1] > y + win || sp._y[0] < y - win) continue;
    out.push(id);
  }
  return out;
}
