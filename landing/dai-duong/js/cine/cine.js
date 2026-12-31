// Phim từng loài của Đại Dương: bộ phim dùng chung (kham-pha/engine/cine) + cấu hình riêng của biển.
import { createCine as createFilm } from '../../../kham-pha/engine/cine/kp-cine.js';
import { t } from '../../../kham-pha/engine/js/kp-state.js';
import { aliasOf, lengthM, DIVER_M } from '../dd-alias.js';
import { zoneLine, meters } from '../dd-title.js';
import { subjectTarget } from '../react/targets.js';
import { applyLook, LOOKS } from '../life/looks.js';
import { liftModel } from '../life/head-lift.js';
import { makeAnemones } from '../life/props.js';
import { planOf } from './cine-config.js';
import { PHOTOS } from './cine-photos.js';
import { undulate } from './cine-wave.js';
import { createSeaWorld } from './cine-sea.js';
import { initPhotoStage } from './cine-photo-ui.js';
import { MUTE_KEY } from './cine-story.js';

// bụi hải quỳ làm tổ cho cá hề: radius/top = vùng máy quay phải tránh; seat/lift = đàn cá nép giữa đầu các xúc tu
function anemone(THREE, s, floor) {
  const a = makeAnemones(THREE, { x: s.x, y: s.y + 0.3, z: s.z }, floor, {
    spots: [[0, 0, 0.5, 0xbcb0a4], [-0.34, -0.12, 0.3, 0xa8b09c], [0.36, -0.2, 0.34, 0xb89ca8]],
    sides: 7, count: 360, thick: 0.82, smallSides: 6, smallThick: 0.95 });
  return {
    obj: a.obj, height: a.height, radius: 0.34, top: 0.86, seat: 0.8, lift: 0.14,
    center: () => a.obj.children[0].position, update: (dt, t2, still) => a.update(dt, t2, still), dispose: () => a.dispose()
  };
}

const SEA = {
  ns: 'dd', historyKey: 'ddCine', event: 'dd:cine', muteKey: MUTE_KEY, narrPrefix: 'sp-',
  strings: { cine: 'dd.cine', hello: 'dd.react.hello', soundStop: 'dd.soundStop', model3d: 'dd.model3d' },
  planOf, photos: PHOTOS,
  titleLine: (plan, sp) => zoneLine(plan.depth, sp.zone),
  veilText: (plan) => t('dd.cine.dive', { m: meters(plan.depth) }),
  models: {
    base: 'models/',
    idOf: (sp, plan) => plan.model || aliasOf(sp).model,
    lengthOf: (sp, store, meta) => lengthM(sp, store.meta[aliasOf(sp).model] || meta),
    deform: undulate,
    dress(THREE, model, sp) { liftModel(THREE, model, sp.id); if (LOOKS[sp.id]) model.holder.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) applyLook(THREE, m, sp.id); }); },
    react: subjectTarget,
    scaleRef: { model: 'tho-lan', length: DIVER_M, rot: [0, 0, -Math.PI / 2 + 0.14],
      place: (len, box) => [len * 0.3, -(box.max[1] - box.min[1]) * 0.45 - 0.6, -Math.max(2.5, len * 0.28)] }
  },
  stage: {
    motes: { color: 0xbfe6ff, opacity: 0.45 },
    // nước nông nắng đã đủ, phim chỉ thêm đèn viền; nước sâu thêm đèn khoá nhẹ (đèn tàu nằm ở look/)
    light: (depth) => (depth > 600 ? { key: 3.6, rim: 4.2, keyColor: 0xdfefff, rimColor: 0x5fa8ff } : { key: 0.5, rim: 0.7, keyColor: 0xfff4de, rimColor: 0xbfe9ff }),
    ceiling: (depth, len) => Math.max(6.5, depth) - Math.max(0.6, len * 0.25),   // không nhô khỏi mặt nước
    hosts: { anemone }
  }
};

// more (fauna/kp-more.js): trước/sau đi trong đúng nhóm (3D / chỉ có ảnh)
export const createCine = ({ more, ...ctx }) => {
  const cine = createFilm(ctx, { ...SEA, listOf: (sp) => more.groupOf(sp), world: createSeaWorld(ctx) });
  initPhotoStage(ctx.root);
  return cine;
};
