// Khởi động trang Rừng Xanh: cài đặt/ngôn ngữ → dữ liệu loài + tầng → cảnh 3D → giao diện. Khoá lưu riêng "kp-rung-xanh" (không dính Đại Dương).
import { initState, S } from '../../kham-pha/engine/js/kp-state.js';
import { loadSpecies } from '../../kham-pha/engine/fauna/kp-species.js';
import { createScene } from './rx-scene.js';
import { initUI } from './rx-ui.js';
import { createCardExtras } from './rx-card-extra.js';
import { createAmbient } from './rx-ambient.js';
import { loadLayers } from './rx-layers.js';
import { createNarration } from './rx-narration.js';
import { initDebug } from './rx-debug.js';

const E = '../kham-pha/engine/i18n/', D = 'data/i18n/';
// lần đầu: theo giờ thật (18h–5h = đêm); ?night=1|0 ép; sau khi bạn bấm công tắc thì nhớ lựa chọn
function initialNight() {
  const q = new URLSearchParams(location.search).get('night');
  if (q === '1' || q === '0') return q === '1';
  if (typeof S.night === 'boolean') return S.night;
  const hr = new Date().getHours(); return hr >= 18 || hr < 5;
}
(async () => {
  S.ambient = true;      // mặc định bật âm nền (chỉ phát sau cử chỉ đầu tiên)
  await initState({ key: 'kp-rung-xanh', defaultLang: 'vi', glass: true, dicts: { vi: [E + 'vi.json', D + 'vi.json'], en: [E + 'en.json', D + 'en.json'] } });
  const layers = await loadLayers(), sp = await loadSpecies(['data/species.json']);
  const night = initialNight(), scene = await createScene(document.getElementById('kp-canvas'), sp.list, { night });
  const narr = createNarration(); await narr.ready;
  await initUI(sp.list, scene, layers, { extras: await createCardExtras(scene.store, narr), ambient: createAmbient(), night, narr });
  initDebug(scene);
  document.getElementById('kp-load')?.classList.add('kp-done');
})().catch((e) => { console.error(e); document.getElementById('kp-load')?.classList.add('kp-done'); });
