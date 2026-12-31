// Phim từng loài của Rừng Xanh "Nấp sau tán lá": bộ phim dùng chung (kham-pha/engine/cine) + cấu hình riêng của rừng.
import { OPTS, prep } from '../rx-models.js';
import { createCine as createFilm } from '../../../kham-pha/engine/cine/kp-cine.js';
import { createFilmNarr } from '../../../kham-pha/engine/cine/kp-cine-narr.js';
import { S, t, tr } from '../../../kham-pha/engine/js/kp-state.js';
import { route } from '../rx-audio.js';
import { audioPrep, audioList } from '../rx-audio-url.js';
import { aliasOf, lengthM, spanM, range } from '../rx-alias.js';
import { layerOf } from '../rx-layers.js';
import { loadPhotos } from '../rx-photos.js';
import { planOf } from './rx-cine-config.js';
import { createWorld } from './rx-cine-world.js';
import { createLeaves } from './rx-cine-leaves.js';
import { fireflies, leafHost } from './rx-cine-props.js';
import { peacockSubject } from '../peacock/rx-peacock-film.js';

const num = (n) => n.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US');
// tên tác giả gọn: bỏ địa chỉ web đi kèm (ghi công đầy đủ + đường dẫn nằm trong thẻ Thông tin)
const author = (a) => a.replace(/\s*\(https?:[^)]*\)/g, '').replace(/https?:\/\/\S*\/(\S+)/g, '$1').replace(/_/g, ' ').trim();
// ảnh thật: luôn giữ trọn con vật (cover: false) trên nền mờ
const filmPhotos = (db) => Object.fromEntries(Object.entries(db).map(([id, p]) => [id, [{ src: p.file, author: author(p.author), license: p.license, cover: false, sourceUrl: p.sourceUrl }]]));

export async function createCine({ root, scene, species, card, extras, more }) {
  const photos = filmPhotos(await loadPhotos());
  const narr = createFilmNarr({ ns: 'rx', route, audio: { audioPrep, audioList } }); await narr.ready;
  const stats = { len: 1 };
  const pill = () => !!root.querySelector('.rx-cine .kp-cine-pill:not([hidden]) b')?.textContent;
  let leaves = null, world = null, host = null;
  // thế giới dựng sau khi có khung phim (màn lá nằm trong đó)
  const hooks = Object.fromEntries(['remember', 'reset', 'enter', 'floorReady', 'ready', 'glow', 'camera', 'leave', 'restore'].map((k) => [k, (...a) => world[k](...a)]));
  // chỉ đưa tiếng thật đúng loài vào phim (tiếng minh hoạ vẫn nghe được trong thẻ Thông tin, có ghi rõ)
  const film = { has: (sp) => extras.has(sp) && !aliasOf(sp).substitute, sounding: extras.sounding, toggle: extras.toggle, stop: extras.stop, setFilmCredits() {} };
  const meta = (sp) => scene.store.meta[aliasOf(sp).model];
  const plan = (sp) => {
    const p = planOf(sp, world ? world.baseNight(!!cine?.active) : scene.night, meta(sp));
    p.speed = OPTS[aliasOf(sp).model]?.speed;
    if (p.host) host = leafHost(spanM(sp, meta(sp)));
    return p;
  };
  let cine = null;
  const stageScene = { R: scene.R, store: scene.store, setDirector: (d) => scene.setDirector(d), env: { heightAt: (x, z) => world.floorAt(x, z) } };
  cine = createFilm({ root, scene: stageScene, species, narr, card, extras: film }, {
    ns: 'rx', historyKey: 'rxCine', event: 'rx:cine', muteKey: 'rx-cine-mute', narrPrefix: 'sp-',
    strings: { cine: 'rx.cine', soundStop: 'rx.soundStop', model3d: 'rx.model3d' },
    planOf: plan, photos, listOf: (sp) => more.groupOf(sp),
    titleLine: (p, sp) => { const r = range(sp); return `${layerOf(sp)} · ${num(r.min)}–${num(r.max)} m`; },
    veilText: (p) => t('rx.cine.climb', { m: num(Math.round(p.spot.y)) }),
    models: {
      base: 'models/',
      idOf: (sp) => aliasOf(sp).model,
      lengthOf: (sp, store, m) => spanM(sp, m),
      prepare: prep,
      custom: (sp) => (sp.id === 'dom-dom' ? { length: 1.3, make: (THREE) => fireflies(THREE) } : null),
      // công: gắn quạt đuôi SAU khi lấy mẫu thân, điều khiển theo lời kể
      extend: (THREE, subject, sp, plan) => (sp.id === 'cong-xanh' ? peacockSubject(THREE, subject, sp, plan, narr, pill) : subject),
      dress(THREE, model, sp) { if (sp.id === 'cong-xanh') model.gltf.scene.userData.peacock = true; model.holder.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) m.userData.noCut = true; }); },
      react: (THREE, info) => world.subject(info)
    },
    stage: {
      motes: { color: 0xffe9a0, opacity: 0.4 },
      // nắng ấm viền lưng; đêm: trăng xanh từ sau
      light: (y, p) => (p.night ? { key: 1.1, rim: 3.2, keyColor: 0xb8ccff, rimColor: 0x9fbcff } : { key: 0.7, rim: 1.8, keyColor: 0xfff0d4, rimColor: 0xffe08a }),
      ceiling: (y) => y + 20,
      hosts: { leaf: (THREE, s) => host(THREE, s) }
    },
    world: hooks
  });
  const box = root.querySelector('.rx-cine');
  box.querySelector('.rx-cine-title')?.classList.add('rx-title-leafy');
  leaves = createLeaves(box, box.querySelector('.kp-cine-veil'), 'env/la.webp');
  world = createWorld({ scene, leaves, stats });
  // ảnh thật: không có chủ thể 3D nên tự đặt cảnh nền + ghi công nhỏ luôn thấy
  const credit = document.createElement('p'); credit.className = 'rx-credit'; box.append(credit);
  window.addEventListener('rx:cine', (e) => {
    const p = e.detail.on && !aliasOf(species.find((x) => x.id === e.detail.id)).model ? photos[e.detail.id]?.[0] : null;
    credit.hidden = !p; credit.textContent = p ? t('rx.cine.photo', { who: p.author, lic: p.license }) : '';
  });
  return Object.assign(cine, { stats, narr, title: (sp) => tr(sp.name) });
}
let tex = null;
function glowTex(THREE) {
  if (tex) return tex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return (tex = new THREE.CanvasTexture(c));
}
