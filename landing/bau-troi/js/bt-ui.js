// Lớp giao diện Bầu Trời: nút ←, nhãn tầng, công tắc ngày/đêm, chip chọn khu, thanh độ cao, HUD không khí, tab bar (Khám phá / Loài / Sổ tay / Cài đặt), nút Bay như chim, thẻ loài.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr, onLang, S, setSetting } from '../../kham-pha/engine/js/kp-state.js';
import { initDock } from '../../kham-pha/engine/js/kp-dock.js';
import { openSheet, closeSheet, rerenderSheet } from '../../kham-pha/engine/js/kp-sheet.js';
import { openSettings } from '../../kham-pha/engine/js/kp-settings.js';
import { cells, group, switchRow } from '../../kham-pha/engine/js/kp-cells.js';
import { initCard, depthText } from '../../kham-pha/engine/fauna/kp-card.js';
import { createMore } from '../../kham-pha/engine/fauna/kp-more.js';
import { makeJournal } from '../../kham-pha/engine/fauna/kp-journal.js';
import { sourceLabel } from '../../kham-pha/engine/fauna/kp-species.js';
import { initHeightBar, fmtM } from './bt-height.js';
import { createHud } from './bt-hud.js';
import { zoneAt } from './bt-zones.js';
import { openRegions, allowFor, regionName } from './bt-regions.js';
import { range, activeNow, canFly, wingM } from './bt-data.js';
import { enableTilt } from './bt-tilt.js';
import { createFlight } from './bt-fly.js';
import { createAmbient } from './bt-ambient.js';
import { createCine } from './cine/bt-cine.js';

export async function initUI(species, scene, zones, { extras, night, narr }) {
  const root = h('div', { class: 'kp-ui2', id: 'kp-ui' }); document.body.append(root);
  const zname = (id) => tr(zones.byId[id]?.name);
  const back = h('a', { class: 'kp-circ kp-back', href: S.lang === 'en' ? '/en/' : '/', 'aria-label': t('nav.home'), title: t('nav.home') }, icon('home'));
  const zoneSpan = h('span', { role: 'button', tabindex: '0', class: 'bt-layer-btn' }), navt = h('div', { class: 'kp-navt kp-in', 'aria-live': 'polite' }, zoneSpan);
  const tod = h('button', { class: 'kp-circ bt-tod', type: 'button' }), region = h('button', { class: 'bt-region', type: 'button' });
  const mascot = h('img', { class: 'kp-mascot', src: 'img/mascot.svg', alt: '', width: '64', height: '64' }); mascot.addEventListener('error', () => mascot.remove());
  const emptyHint = h('div', { class: 'bt-empty', role: 'status', hidden: true }), flyBtn = h('button', { class: 'bt-flybtn', type: 'button' });
  const journal = makeJournal('bau-troi', species), card = initCard(root, { extras, onClose: () => { extras.stop(); narr.stopIf('sp-'); } });
  const toast = h('div', { class: 'kp-toast', role: 'status' }); document.body.append(toast);
  let tt = 0, regionId = S.region || 'all', isNight = night, flight = null;
  const say = (msg) => { toast.textContent = msg; toast.classList.add('kp-on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('kp-on'), 2600); };
  const hud = createHud(root, zones.zones), ambient = createAmbient(extras.ambientFile());
  const bar = initHeightBar(root, (m) => { scene.setHeight(m); hud.set(m); ambient.set(m); const z = zoneAt(m).id; if (zoneSpan.dataset.z !== z) { zoneSpan.dataset.z = z;
    zoneSpan.textContent = zname(z);
    } }, 0, Object.fromEntries(
    Object.entries(zones.byId).map(([k, v]) => [k, v.name])));
  const paintTod = () => { tod.replaceChildren(icon(isNight ? 'moon' : 'sun')); tod.setAttribute('aria-label', t(isNight ? 'bt.toDay' : 'bt.toNight')); };
  const paintRegion = () => { region.replaceChildren(icon('pin'), h('span', null, regionName(regionId)), icon('chev')); region.setAttribute('aria-label',
    `${t('bt.region')}: ${regionName(regionId)}`); };
  const paintFly = () => flyBtn.replaceChildren(icon('bird'), h('span', null, t('fly.btn')));
  const applyAll = () => scene.setAllow(allowFor(regionId));
  const setNight = async (n, persist = true) => { isNight = n; if (persist) await setSetting({ night: n }); scene.setNight(n); paintTod(); };
  const setRegion = async (id) => { regionId = id; await setSetting({ region: id }); paintRegion(); applyAll(); };
  tod.addEventListener('click', () => setNight(!isNight)); region.addEventListener('click', () => openRegions(region, regionId, setRegion, narr));
  let ht = 0, hintOn = false;
  const hintText = () => { emptyHint.textContent = t(isNight ? 'bt.starHint' : 'bt.emptyHere'); };
  window.addEventListener('bt:crowd', (e) => {
    const on = e.detail.n === 0; emptyHint.hidden = !on; hintText();
    if (on && !hintOn) { emptyHint.classList.remove('bt-fade'); clearTimeout(ht); ht = setTimeout(() => emptyHint.classList.add('bt-fade'), 9000); }   // nhường lại bầu trời
    hintOn = on;
  });
  const zoneSheet = () => { const z = zones.byId[zoneAt(bar.height).id]; if (!z) return;
    const rowTxt = (k, v) => h('p', { class: 'bt-layer-text' }, `${t(k)}: ${v}`), f = (n) => n.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US');
    openSheet({ opener: zoneSpan, title: () => tr(z.name), build: () => h('div', { class: 'bt-layer-card' }, narr.has('zone-' + z.id) ? narr.button('zone-' + z.id) : null, h('p', { class: 'bt-layer-text' }, tr(z.desc)),
      rowTxt('bt.layerHeight', `${fmtM(z.height.min)} – ${fmtM(z.height.max)}`), rowTxt('bt.layerTemp', `${f(z.temperature.minC)} … ${f(z.temperature.maxC)} °C`),
      rowTxt('bt.layerPress', `${f(z.pressure.minKpa)} … ${f(z.pressure.maxKpa)} kPa`), rowTxt('bt.layerOxy', tr(z.oxygen)),
      group(t('card.sources'), h('ul', { class: 'kp-srcs' }, (z.sources || []).map(sourceLabel).map((s) => h('li', null, h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title)))))) }); };
  zoneSpan.addEventListener('click', zoneSheet); zoneSpan.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoneSheet(); } });
  // mọi lối vào loài đều mở PHIM của đúng loài đó (js/cine); thẻ chỉ mở khi bấm "Thông tin" trong phim
  let cine = null;
  const show = (sp, gesture = true) => { extras.stop(); narr.stopIf(''); if (flight?.active) flight.stop(); cine.open(sp, { gesture }); };
  const goTo = (sp, gesture) => show(sp, gesture);
  // loài chưa có mô hình 3D: tách sang "Xem thêm" (lưới ảnh thật); có thêm mô hình là tự về danh sách chính
  let photoDb = {};
  try { photoDb = await (await fetch('data/photos.json')).json(); } catch (e) { photoDb = {}; }
  const more = createMore({ species, has3d: (sp) => !!sp.model, photo: (sp) => (photoDb[sp.id] ? { src: photoDb[sp.id][0].file } : null) });
  const moreRow = (opener) => more.row(() => more.open({ opener, back: { label: t('nav.back'), fn: () => speciesList(opener) }, onPick: goTo }));
  const speciesList = (opener) => openSheet({
    opener, large: () => true, title: () => t('species.title'),
    build: () => h('div', null, h('p', { class: 'kp-sheet-hint' }, t('species.hint')), species.length ? group(null, cells(more.main.map((sp) => h('button', { class: 'kp-cell', type: 'button',
      onclick: () => { closeSheet(); goTo(sp); } }, h('span', { class: 'kp-cell-l' }, tr(sp.name), h('small', null, sp.sci + ' · ' + depthText(sp))), icon('chev'))))) : h('p',
        { class: 'kp-empty' }, t('species.empty')), moreRow(opener))
  });
  const flyList = (opener) => openSheet({
    opener, large: () => true, title: () => t('fly.title'),
    build: () => h('div', null, narr.has('fly') ? narr.button('fly') : null, h('p', { class: 'kp-sheet-hint' }, t('fly.hint')), group(null, cells(species.filter(canFly).map((sp) => h('button', { class: 'kp-cell', type: 'button',
      onclick: () => { closeSheet(); startFly(sp); } }, h('span', { class: 'kp-cell-l' }, tr(sp.name), h('small', null,
        t('bt.wing') + ' ' + wingM(sp).toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US') + ' m · ' + t('move.' + sp.move))), icon('chev'))))))
  });
  async function startFly(sp) { card.close(); extras.stop(); flight ||= (scene.flight = createFlight(scene, { onExit: (s, a) => { bar.set(a); } }));
    const ok = await flight.start(sp); if (!ok) say(t('species.empty')); }
  const ambRow = () => (extras.ambientFile() ? group(null, cells(switchRow(t('bt.ambient'), S.ambient !== false, async () => { await setSetting({ ambient: S.ambient === false });
    rerenderSheet(); })), t('bt.ambientNote')) : null);
  const settingsExtra = () => h('div', null, ambRow(), group(null, cells(switchRow(t('fly.tilt'), !!S.tilt, async () => { const ok = await enableTilt(!S.tilt);
    if (!ok) say(t('fly.tiltDenied')); rerenderSheet();
    })), t('fly.tiltNote')));
  const dock = initDock(root, [['dive', 'nav.dive', 'dive'], ['species', 'nav.species', 'species'], ['journal', 'nav.journal', 'journal'], ['settings', 'nav.settings', 'settings']], {
    dive: () => { card.close(); flight?.active && flight.stop(); dock.mark('dive'); }, species: (b) => speciesList(b), journal: (b) => journal.open(b, (sp) => { closeSheet(); goTo(sp); }),
      settings: (b) => openSettings(b, settingsExtra)
  });
  const iconFix = () => document.querySelector('.kp-dk[data-k="dive"] .kp-ic')?.replaceWith(icon('bird'));
  flyBtn.addEventListener('click', () => flyList(flyBtn));
  dock.mark('dive'); iconFix();
  root.prepend(back, h('div', { class: 'bt-top' }, navt, region), mascot); root.append(tod, emptyHint, flyBtn); paintTod(); paintRegion(); paintFly(); applyAll(); document.title = t('app.title');
  onLang(() => { zoneSpan.textContent = zname(zoneAt(bar.height).id); bar.refresh(); hud.refresh(); card.rebuild(); paintTod(); paintRegion(); paintFly(); iconFix(); flight?.ui.label();
    back.setAttribute('aria-label', t('nav.home')); back.title = t('nav.home'); back.href = S.lang === 'en' ? '/en/' : '/';
    document.title = t('app.title'); hintText(); });
  const cv = document.getElementById('kp-canvas'); let d0 = null;
  cv.addEventListener('pointerdown', (e) => { d0 = [e.clientX, e.clientY, performance.now()]; });
  cv.addEventListener('pointerup', (e) => { if (!d0 || flight?.active) { d0 = null; return; } const moved = Math.hypot(e.clientX - d0[0], e.clientY - d0[1]), dt = performance.now() - d0[2]; d0 = null;
    if (moved < 10 && dt < 500) { const sp = scene.pick(e.clientX, e.clientY); if (sp) show(sp); else card.close(); } });
  cine = await createCine({ root, scene, species, zones, card, extras, more });
  window.addEventListener('bt:cine', (e) => {
    if (!e.detail.on) return;
    const sp = species.find((x) => x.id === e.detail.id);
    if (journal.meet(sp.id)) say(t('journal.met', { name: tr(sp.name) }) + (journal.newBadges.length ? ' · ' + journal.newBadges[0].label : ''));
  });
  window.__bt = { more, goTo, journal, card, bar, scene, species, setNight, setRegion, startFly, get flight() { return flight; }, cine };
  return { card, journal, bar, say, cine };
}
