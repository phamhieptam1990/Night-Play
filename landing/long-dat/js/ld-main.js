// Khởi động trang Lòng Đất: cài đặt/ngôn ngữ → dữ liệu loài + tầng → cảnh 3D → giao diện. Khoá lưu riêng "kp-long-dat" (không dính các thế giới khác).
import { initState } from '../../kham-pha/engine/js/kp-state.js';
import { loadSpecies } from '../../kham-pha/engine/fauna/kp-species.js';
import { createScene } from './ld-scene.js';
import { initUI } from './ld-ui.js';
import { createCardExtras } from './ld-card-extra.js';
import { loadZones, prepare } from './ld-data.js';
import { setEncounters } from './ld-regions.js';
import { initDebug } from './ld-debug.js';
import { initHash } from './ld-hash.js';
import { createNarration } from './ld-narration.js';
import { tr } from '../../kham-pha/engine/js/kp-state.js';

const E = '../kham-pha/engine/i18n/',
  D = 'data/i18n/';
(async () => {
  await initState({ key: 'kp-long-dat', defaultLang: 'vi', glass: true, dicts: { vi: [E + 'vi.json', D + 'vi.json'], en: [E + 'en.json', D + 'en.json'] } });
  const zones = await loadZones(),
    sp = await loadSpecies(['data/species.json']);
  prepare(sp.list);
  setEncounters(zones.encounters);
  const scene = await createScene(document.getElementById('kp-canvas'), sp.list);
  const narr = createNarration();
  await narr.ready;
  const extras = await createCardExtras(
    scene.store,
    (id) => tr(zones.byId[id]?.name) || id,
    (s) => extras.onNest?.(s),
    narr
  );
  await initUI(sp.list, scene, zones, { extras, narr });
  initDebug(scene);
  await initHash(sp.list, zones, window.__ld);
  document.getElementById('kp-load')?.classList.add('kp-done');
})().catch((e) => {
  console.error(e);
  document.getElementById('kp-load')?.classList.add('kp-done');
});
