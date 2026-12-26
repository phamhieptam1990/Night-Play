// Khởi động trang Bầu Trời: cài đặt/ngôn ngữ → dữ liệu loài + tầng → cảnh 3D → giao diện. Khoá lưu riêng "kp-bau-troi" (không dính các thế giới khác).
import { initState, S } from '../../kham-pha/engine/js/kp-state.js';
import { loadSpecies } from '../../kham-pha/engine/fauna/kp-species.js';
import { createScene } from './bt-scene.js';
import { initUI } from './bt-ui.js';
import { createCardExtras } from './bt-card-extra.js';
import { loadZones, prepare } from './bt-data.js';
import { setEncounters } from './bt-regions.js';
import { initDebug } from './bt-debug.js';
import { initHash } from './bt-hash.js';
import { createNarration } from './bt-narration.js';

const E = '../kham-pha/engine/i18n/', D = 'data/i18n/';
// lần đầu: theo giờ thật (18h–5h = đêm); ?night=1|0 ép; sau khi bạn bấm công tắc thì nhớ lựa chọn
function initialNight() {
  const q = new URLSearchParams(location.search).get('night');
  if (q === '1' || q === '0') return q === '1';
  if (typeof S.night === 'boolean') return S.night;
  const hr = new Date().getHours(); return hr >= 18 || hr < 5;
}
(async () => {
  await initState({ key: 'kp-bau-troi', defaultLang: 'vi', glass: true, dicts: { vi: [E + 'vi.json', D + 'vi.json'], en: [E + 'en.json', D + 'en.json'] } });
  const zones = await loadZones(), sp = await loadSpecies(['data/species.json']); prepare(sp.list); setEncounters(zones.encounters);
  const night = initialNight(), scene = await createScene(document.getElementById('kp-canvas'), sp.list, { night });
  const narr = createNarration(); await narr.ready;
  const extras = await createCardExtras(scene.store, narr, (id) => (zones.byId[id] ? (S.lang === 'vi' ? zones.byId[id].name.vi : zones.byId[id].name.en) : id));
  await initUI(sp.list, scene, zones, { extras, night, narr }); initDebug(scene); await initHash(sp.list, zones, window.__bt);
  document.getElementById('kp-load')?.classList.add('kp-done');
})().catch((e) => { console.error(e); document.getElementById('kp-load')?.classList.add('kp-done'); });
