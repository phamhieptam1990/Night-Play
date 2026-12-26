// Điều phối: dựng UI (tab bar, Ngày/Hoàng hôn/Đêm, nhãn cảnh), mở sheet theo tab, nối cảnh 3D với cài đặt.
import { h, $ } from './tt-dom.js';
import { S, setSetting, onChange } from './tt-state.js';
import { t } from './tt-i18n.js';
import { openSheet, closeSheet, rerenderSheet, sheetOpen, sideMode } from './tt-sheet.js';
import { initDock, initTod } from './tt-dock.js';
import { settingsTitle, settingsBody } from './tt-settings.js';
import { nightTitle, nightBody, setNightView } from './tt-pages.js';
import { wreckTitle, wreckBody } from './tt-wreck-page.js';
import { bindWreck } from './tt-wreck-boot.js';
import { mapTitle, mapBody } from './tt-map.js';
import { initNav } from './tt-nav.js';
import { bindNight } from './tt-night-app.js';
import { leaveModes, setVoyage } from './tt-modes.js';
import { createIntro } from './tt-intro.js';
import { initHome } from './tt-home.js';
import { hubTitle, hubBody, hubReset, setHubActions, initHubFab } from './tt-hub.js';
import { roleTitle, roleBody, roleReset } from './tt-role-ui.js';
import { setRoleActions, initRoleChip } from './tt-role.js';
import { initOnboard, showGuide } from './tt-onboard.js';
import { initMachineFab } from './tt-machine-fab.js';
import './tt-audio.js';
import './tt-audio-night.js';
import { initNarrate } from './tt-narrate.js';
import { initTranMan } from './tt-tran-man.js';

const root = $('tt-ui'), canvas = $('tt-canvas');
const TABS = [['tour', 'tour', 'nav.tour'], ['night', 'night', 'nav.night'], ['wreck', 'wreck', 'nav.wreck'], ['map', 'map', 'nav.map'], ['settings', 'settings', 'nav.settings']];
const SHEETS = { hub: [hubTitle, hubBody, '', 2], role: [roleTitle, roleBody, '', 2], night: [nightTitle, nightBody, 'tt-nsheet'], wreck: [wreckTitle, wreckBody], map: [mapTitle,
  mapBody, 'tt-wide'], settings: [settingsTitle, settingsBody] };
let tab = 'tour', scene = null, voyage = null;
const intro = createIntro({ root });
// phần đáy bị tab bar + sheet (theo chiều cao ĐÍCH của sheet, không đọc giữa lúc đang trượt) che, tính bằng px
let sheetH = 0;
const inset = () => innerHeight - root.querySelector('.tt-dock').getBoundingClientRect().top + 6 + sheetH;

const navt = root.querySelector('.tt-navt') || h('div', { class: 'tt-navt' }, h('span', { class: 'tt-glass' }, t('app.scene')));   // nhãn có sẵn trong HTML = phần tử LCP (không chờ JS)
root.append(navt);
const dock = initDock(root, TABS, (k) => go(k));
initNarrate(root); initTranMan(root);
function go(k) {
  if (k === 'tour' && tab === 'tour' && !sheetOpen()) k = 'hub';           // chạm lại tab Tham quan = mở menu khám phá
  if (k === 'hub') hubReset();
  leaveModes(k === 'night' ? 'night' : k);
  tab = k; dock.mark(k); voyage?.nightMode(k === 'night');
  if (k === 'tour' || !SHEETS[k]) { closeSheet(); return; }
  const [title, build, cls] = SHEETS[k], start = SHEETS[k][3] === 2 && +document.documentElement.dataset.ttFs >= 3 ? 1 : SHEETS[k][3];
  const nightLow = k === 'night' && !sideMode();                          // điện thoại dọc: Đêm định mệnh mặc định nấc thấp (mốc hiện tại + trước/sau), kéo lên mới thấy danh sách
  openSheet({ root, title, build, cls, start: nightLow ? 0 : start, low: nightLow ? (+document.documentElement.dataset.ttFs >= 3 ? 262 : 206) : 0,
    onSize: (v) => { sheetH = sideMode() ? 0 : v; scene?.setInset(); }, onClose: () => { if (tab === k) { tab = 'tour'; dock.mark('tour'); } } });
}
addEventListener('tt-night-card', () => go('night'));
initTod(root, (k) => setSetting({ tod: k }));
initHubFab(root, () => go('hub'));
initRoleChip(root, () => { roleReset(false); go('role'); });
initOnboard(root, () => { roleReset(true); go('role'); });
initMachineFab(root);
initHome(root);
setHubActions({
voyage: () => { closeSheet(); leaveModes('voyage'); voyage?.start(); }, night: () => { setNightView('main'); go('night'); }, why: () => { setNightView('why');
    go('night'); }, mem: () => { setNightView('mem'); go('night'); },
  role: () => { roleReset(false); go('role'); }, guide: () => { closeSheet(); leaveModes('tour'); showGuide(root); },
  wreck: () => go('wreck'), map: () => go('map'), zone: (z) => { closeSheet(); leaveModes('walk'); scene?.nav?.travel.goZone(z); },
  intro: () => { if (voyage?.isRunning() || root.classList.contains('tt-walking')) return; closeSheet(); leaveModes('intro'); intro.play(); }
});
const idleNav = async () => { for (let n = 0; n < 100 && scene?.nav?.travel.busy?.(); n++) await new Promise((r) => setTimeout(r, 150)); };   // chuyến bay/mờ trước chưa xong thì goZone bị bỏ qua
setRoleActions({ zone: async (z) => { closeSheet(); leaveModes('walk'); await idleNav(); scene?.nav?.travel.goZone(z); },
  nightEnter: async (id) => { closeSheet(); return (await import('./tt-night-app.js')).enterZone(id); } });
dock.mark('tour');
const texts = () => {
  navt.firstChild.textContent = t('app.scene');
  canvas.setAttribute('aria-label', t('a11y.canvas')); document.title = t('app.name') + ' | Play Hub'; dock.build(); dock.mark(tab);
};
onChange((p) => {
  if ('lang' in p) { texts(); if (sheetOpen()) rerenderSheet(); }
  if ('tod' in p) scene?.setTod(S.tod);
  if ('battery' in p) scene?.resize();
});
texts();
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheetOpen() && tab !== 'tour') go('tour'); });
const loadBar = h('div', { class: 'tt-load', role: 'progressbar', 'aria-label': t('load') }, h('i'));
root.append(loadBar);
const setProgress = (v) => { loadBar.firstChild.style.transform = 'scaleX(' + v.toFixed(3) + ')'; intro.progress(v); };
const loadDone = () => { loadBar.classList.add('tt-load-done'); setTimeout(() => loadBar.remove(), 600); };
// ?go=<mục>: mở thẳng đúng cảnh từ menu chung / nút "Khám phá 3D" của trang SEO (bỏ qua intro: xem script đầu index.html)
const GO = { 'dem-dinh-menh': () => { setNightView('main'); go('night'); }, 'boi-canh-lich-su': () => { setNightView('why'); go('night'); }, 'xac-tau': () => go('wreck'),
'chuyen-di-dau-tien': () => { const w = setInterval(() => { if (voyage) { clearInterval(w); closeSheet(); leaveModes('voyage'); voyage.start(); } }, 150);
    setTimeout(() => clearInterval(w), 8000); },
  'cau-thang-lon': () => scene?.nav?.travel.goZone({ id: 'grand-staircase' }) };
async function deepLink(k, navP) { if (!GO[k]) return; if (k === 'cau-thang-lon') { await navP; const { loadZones } = await import('./tt-zones.js');
  const z = (await loadZones()).find((q) => q.id === 'grand-staircase'); if (z) { closeSheet(); leaveModes('walk'); scene.nav.travel.goZone(z); } return; } GO[k](); }
async function start() {
  try {
    const { createScene } = await import('./tt-scene.js');
    const qs = new URLSearchParams(location.search);
    scene = createScene(canvas, $('tt-stage'), { scene: qs.get('scene'), cam: qs.get('cam'), tod: () => S.tod, battery: () => S.battery,
      reduce: () => document.documentElement.dataset.ttMotion === 'reduce', inset: () => inset(), qs, model: qs.get('model'), progress: setProgress,
      loaded: (ok) => { loadDone(ok); intro.modelReady(); } });
    intro.attach(scene);
    bindNight({ root, scene, closeSheet });
    import('./tt-crowd-boot.js').then((m) => m.bindCrowd(scene)).catch((e) => console.warn('crowd', e));
    const navP = initNav({ root, canvas, scene, closeSheet, navt }).then((n) => { scene.nav = n; }).catch((e) => console.warn('nav', e));
    if (!qs.get('scene')) import('./tt-voyage.js').then((m) => {
      voyage = m.initVoyage({ root, scene, closeSheet }); setVoyage(voyage); if (qs.has('dbg')) window.__vy = voyage; if (tab === 'night') voyage.nightMode(true);
    }).catch((e) => console.warn('voyage', e));
    if (qs.has('dbg')) window.__tt = scene;
    bindWreck({ root, canvas, closeSheet, navt, scene: () => scene });
    deepLink(qs.get('go'), navP);
  } catch (err) {
    console.warn('3D không khởi tạo được', err); intro.fail(); canvas.remove(); $('tt-stage').append(h('div', { class: 'tt-nogl' }, t('nogl')));
  }
  document.documentElement.classList.add('tt-ready');
}
start();
