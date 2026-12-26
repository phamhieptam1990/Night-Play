// Điểm vào lớp giao diện: nạp dữ liệu + cài đặt, dựng thanh đáy / thẻ / popup, nghe sự kiện cảnh từ 3D.
// Nạp bằng <script type="module" src="js/vt-ui.js">. Giao tiếp với 3D CHỈ qua sự kiện window (vt:*).
import { initState, setSetting, onLang, t, tr } from './vt-ui-state.js';
import { initDock } from './vt-ui-dock.js';
import { initCard, showCard, hideCard, setDetent } from './vt-ui-card.js';
import { openSearch } from './vt-ui-search.js';
import { openSettings } from './vt-ui-settings.js';
import { h, icon } from './vt-ui-dom.js';
import { initFold } from './vt-ui-fold.js';
import { initCountry } from './vt-ui-country.js';
import { initMlyUi } from './vt-ui-mly.js';
import { initShareUi } from './vt-ui-share.js';
import { initVoiceUi } from './vt-ui-voice.js';
import './vt-passport.js';
import { initPassportUi } from './vt-ui-passport.js';
import { initFxUi } from './vt-ui-fxhud.js';
import { initMascot } from './vt-mascot.js';
import { initHome } from './vt-ui-home.js';
import { initFxHash } from './vt-ui-fxhash.js';
import { initToday } from './vt-ui-today.js';

// đăng ký sớm: 3D có thể phát vt:scene trước khi dữ liệu tải xong -> nhớ cảnh cuối để phát lại
window.__vtUi = true;
let pending = null; const early = (e) => { pending = e.detail || {}; };
window.addEventListener('vt:scene', early);

const send = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));

async function boot() {
  await initState();
  const raw = await (await fetch('data/bodies.json')).json();
  const data = { bodies: raw.bodies, byId: Object.fromEntries(raw.bodies.map((b) => [b.id, b])), meta: { asOf: raw.asOf, sources: raw.sources, groups: raw.groups } };
  document.documentElement.classList.add('vt-ui-on');
  const root = h('div', { class: 'vt-ui2', id: 'vt-ui2' }); document.body.append(root);
  let scene = 'system', curId = null;
  // nút ← : nút tròn material 44px, chevron ‹, tâm (44,44) trên điện thoại dọc
  const backBtn = document.getElementById('vt-back') || h('button', { id: 'vt-back', type: 'button' });
  backBtn.className = 'vt-btn vt-back vt-circ'; backBtn.replaceChildren(icon('back')); backBtn.setAttribute('aria-label', t('nav.back'));
  if (!backBtn.isConnected) root.append(backBtn);
  backBtn.addEventListener('click', () => send('vt:back'));
  // nhãn tên cảnh nhỏ kiểu navigation title (khi không có thẻ) + nút con quay ở cảnh 360°
  const navT = h('div', { class: 'vt-navt', hidden: true, 'aria-live': 'polite' }, h('span')); root.append(navT);
  const gyroBtn = h('button', { class: 'vt-circ vt-gyro', type: 'button', hidden: true, 'aria-pressed': 'false', 'aria-label': t('nav.gyro'),
    onclick: () => setGyro(gyroBtn.getAttribute('aria-pressed') !== 'true', true) }, icon('gyro')); root.append(gyroBtn);
  const setGyro = (on, emit) => { gyroBtn.setAttribute('aria-pressed', String(on)); if (emit) send('vt:gyro', { on }); };
  window.addEventListener('vt:gyro-state', (e) => setGyro(!!(e.detail && e.detail.on), false));
  const touchy = matchMedia('(pointer: coarse)').matches || /[?&]gyro=1/.test(location.search);
  const h1 = () => { const e = document.querySelector('h1.vt-vh'); if (e) e.textContent = t('app.title'); }; h1(); onLang(h1);
  onLang(() => { backBtn.setAttribute('aria-label', t('nav.back')); gyroBtn.setAttribute('aria-label', t('nav.gyro')); navTitle(); });

  initHome(root);
  initCard(root, data);
  initFold(root);
  const dock = initDock(root, {
    system: () => send('vt:go', { scene: 'system' }),
    earth: () => send('vt:go', { scene: 'earth' }),
    search: (opener) => openSearch(data, curId, opener),
    settings: (opener) => openSettings(opener)
  });
  dock.mark(scene);

  const navTitle = () => {
    const nm = curId && data.byId[curId] ? tr(data.byId[curId].name) : '';
    const txt = scene === 'system' ? t('scene.system') : scene === 'earth' || scene === 'country' ? t('scene.earth') : scene === 'pano' ? (nm ? nm + ' · ' : '') + t('scene.pano') : '';
    navT.hidden = !txt; navT.firstChild.textContent = txt;
  };
  const onScene = (d) => {
    const prev = scene;
    scene = d.scene || 'system'; curId = d.id || null;
    document.documentElement.dataset.vtScene = scene; dock.mark(scene === 'pano' && /^[A-Z]{3}$/.test(curId || '') ? 'earth' : scene); // 360° của một nước thuộc Tab Trái Đất
    backBtn.hidden = scene === 'system' || scene === 'intro';
    if (scene === 'body' && curId) showCard(curId); else hideCard();
    navTitle(); if (!navT.hidden && prev !== scene) { navT.classList.remove('vt-in'); void navT.offsetWidth; navT.classList.add('vt-in'); }
    if (scene !== 'pano') setGyro(false, false);
    gyroBtn.hidden = !(scene === 'pano' && touchy);
  };
  window.removeEventListener('vt:scene', early);
  window.addEventListener('vt:scene', (e) => onScene(e.detail || {}));
  const cur = pending || window.__vtLastScene; // máy chậm: 3D có thể đã phát vt:scene trước khi UI đăng ký -> lấy cảnh hiện tại từ 3D
  if (cur) onScene(cur); else navTitle();
  window.addEventListener('vt:scene-sync', (e) => { const d = e.detail || {}; if (d.scene !== scene || (d.id || null) !== curId) onScene(d); });
  window.dispatchEvent(new CustomEvent('vt:ui-ready'));
  initMlyUi(root);
  initShareUi(root, data);
  initVoiceUi(root); initPassportUi(root); initFxUi(root); initMascot(); initFxHash(); initToday(root);
  initCountry(root).catch((e) => console.error('vt-country', e));
  const mountEarth = () => (window.__vt ? import('./vt-scene-earth.js').then((m) => m.initEarthScene(window.__vt)) : setTimeout(mountEarth, 200));
  mountEarth();
  window.vtUi = { data, setSetting, showCard, hideCard, detent: setDetent };
}
boot().catch((err) => console.error('vt-ui', err));
