// Khởi động trang Đại Dương: cài đặt/ngôn ngữ → dữ liệu loài → cảnh 3D → giao diện.
import { initState, S } from '../../kham-pha/engine/js/kp-state.js';
import { loadSpecies } from '../../kham-pha/engine/fauna/kp-species.js';
import { createScene } from './dd-scene.js';
import { initUI } from './dd-ui.js';
import { createCardExtras } from './dd-card-extra.js';
import { createAmbient } from './dd-ambient.js';
import { createNarration } from './dd-narration.js';
import { initDebug } from './dd-debug.js';

const E = '../kham-pha/engine/i18n/', D = 'data/i18n/';
(async () => {
  S.ambient = true;      // mặc định bật âm nền vùng sáng (chỉ phát sau cử chỉ đầu tiên)
  await initState({ key: 'kp-dai-duong', defaultLang: 'vi', glass: true, dicts: { vi: [E + 'vi.json', D + 'vi.json'], en: [E + 'en.json', D + 'en.json'] } });
  const sp = await loadSpecies(['data/species.json', 'data/species.sample.json']);
  const scene = await createScene(document.getElementById('kp-canvas'), sp.list);
  const narr = createNarration(); await narr.ready;
  initUI('dai-duong', sp.list, scene, { extras: await createCardExtras(scene.store, narr), ambient: createAmbient(), narr });
  initDebug(scene);
  document.getElementById('kp-load')?.classList.add('kp-done');
})().catch((e) => { console.error(e); document.getElementById('kp-load')?.classList.add('kp-done'); });
