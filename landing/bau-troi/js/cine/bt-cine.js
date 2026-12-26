// Phim từng loài của Bầu Trời "Bay cùng đàn": bộ phim dùng chung (kham-pha/engine/cine) + cấu hình riêng của trời.
import { createCine as createFilm } from '../../../kham-pha/engine/cine/kp-cine.js';
import { createFilmNarr } from '../../../kham-pha/engine/cine/kp-cine-narr.js';
import { S, t, tr } from '../../../kham-pha/engine/js/kp-state.js';
import { route } from '../bt-audio.js';
import { audioPrep, audioList } from '../bt-audio-url.js';
import { modelId, wingM, range, CLIP_KEEP } from '../bt-data.js';
import { smoothClip, calmClip } from '../../../kham-pha/engine/fauna/kp-loop.js';
import { zoneAt } from '../bt-zones.js';
import { planOf } from './bt-cine-config.js';
import { createWorld } from './bt-cine-world.js';
import { deform, dress } from './bt-cine-model.js';
import { fitPhotos } from './bt-cine-photo-fit.js';

const num = (n) => n.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US');
// tên tác giả gọn: bỏ địa chỉ web đi kèm (ghi công đầy đủ + đường dẫn nằm trong thẻ Thông tin)
const author = (a) => a.replace(/\s*\(https?:[^)]*\)/g, '').replace(/https?:\/\/\S*\/(\S+)/g, '$1').replace(/_/g, ' ').trim();

export async function createCine({ root, scene, species, zones, card, extras, more }) {
  let db = {};
  try { db = await (await fetch('data/photos.json')).json(); } catch (e) { db = {}; }
  // ảnh thật: luôn giữ trọn con vật (cover: false) trên nền mờ
  const photos = Object.fromEntries(Object.entries(db).map(([id, list]) => [id, list.map((p) => ({ ...p, src: p.file, author: author(p.author), cover: false }))]));
  const narr = createFilmNarr({ ns: 'bt', route, audio: { audioPrep, audioList } }); await narr.ready;
  let cine = null, lead = null;
  const world = createWorld({ scene, subjectRef: () => lead });
  const stageScene = { R: scene.R, store: scene.store, setDirector: (d) => scene.setDirector(d) };
  const layer = (sp) => tr(zones.byId[zoneAt((range(sp).min + range(sp).max) / 2).id]?.name) || '';
  const film = { has: extras.real, sounding: extras.sounding, toggle: extras.toggle, stop: extras.stop, setFilmCredits: extras.setFilmCredits };
  cine = createFilm({ root, scene: stageScene, species, narr, card, extras: film }, {
    ns: 'bt', historyKey: 'btCine', event: 'bt:cine', muteKey: 'bt-cine-mute', narrPrefix: 'sp-',
    strings: { cine: 'bt.cine', soundStop: 'bt.soundStop', model3d: 'bt.model3d' },
    planOf, photos, listOf: (sp) => more.groupOf(sp),   // trước/sau đi trong đúng nhóm (3D / chỉ có ảnh)
    titleLine: (p, sp) => { const r = range(sp); return `${layer(sp)} · ${num(r.min)}–${num(r.max)} m`; },
    veilText: (p) => t('bt.cine.climb', { m: num(Math.round(p.depth)) }),
    models: {
      base: 'models/', idOf: (sp) => modelId(sp), lengthOf: (sp) => wingM(sp), deform, dress,
      prepare: (gltf, id) => gltf.animations.forEach((c) => { smoothClip(c); if (CLIP_KEEP[id]) calmClip(c, CLIP_KEEP[id]); }),
      react: (THREE, info) => { lead = info.parts[0].body.parent; return world.subject(info); }
    },
    stage: {
      motes: { color: 0xfff0d0, opacity: 0.22 },
      // bình minh viền cánh; đêm: trăng xanh từ sau
      light: (h, p) => (p.night ? { key: 1.5, rim: 7, keyColor: 0xb8ccff, rimColor: 0xcfe0ff } : { key: 0.9, rim: 2.6, keyColor: 0xfff0d8, rimColor: 0xffb060 }),
      ceiling: () => 40
    },
    home: { far: 1600 },
    world: { ...world, reset() { lead = null; world.reset(); } }
  });
  // ảnh thật: ghi công nhỏ luôn thấy
  const box = root.querySelector('.bt-cine'), credit = document.createElement('p'); credit.className = 'bt-credit'; box.append(credit);
  fitPhotos(box.querySelector('.kp-cine-photo'));
  window.addEventListener('bt:cine', (e) => {
    // loài đã có mô hình thì phim là 3D: không hiện ghi công ảnh
    const p = e.detail.on && !species.find((x) => x.id === e.detail.id)?.model ? photos[e.detail.id]?.[0] : null;
    box.classList.toggle('bt-onphoto', !!p);
    credit.hidden = !p; credit.textContent = p ? t('bt.cine.photo', { who: p.author, lic: p.license }) : '';
  });
  return Object.assign(cine, { narr });
}
