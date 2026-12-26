// Lớp giao diện Rừng Xanh: nút ←, nhãn tầng, công tắc ngày/đêm, chip chọn khu, thanh tầng rừng, tab bar, thẻ loài, Sổ tay, danh sách loài, cài đặt, thông báo ghi nhận.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr, onLang, S, setSetting } from '../../kham-pha/engine/js/kp-state.js';
import { initDock } from '../../kham-pha/engine/js/kp-dock.js';
import { openSheet, closeSheet, rerenderSheet } from '../../kham-pha/engine/js/kp-sheet.js';
import { openSettings } from '../../kham-pha/engine/js/kp-settings.js';
import { cells, group, switchRow } from '../../kham-pha/engine/js/kp-cells.js';
import { initCard, depthText } from '../../kham-pha/engine/fauna/kp-card.js';
import { makeJournal } from '../../kham-pha/engine/fauna/kp-journal.js';
import { sourceLabel } from '../../kham-pha/engine/fauna/kp-species.js';
import { initHeightBar } from './rx-height.js';
import { layerAt } from './rx-zones.js';
import { layerName } from './rx-layers.js';
import { openRegions, allowFor, regionName } from './rx-regions.js';
import { initPhotoPill, loadPhotos } from './rx-photos.js';
import { createMore } from '../../kham-pha/engine/fauna/kp-more.js';
import { aliasOf } from './rx-alias.js';
import { createCine } from './cine/rx-cine.js';

export async function initUI(species, scene, layers, { extras, ambient, night, narr }) {
  const root = h('div', { class: 'kp-ui2', id: 'kp-ui' }); document.body.append(root);
  // đang dùng bàn phím hay chạm/chuột (CSS chỉ vẽ vòng focus của nút ✕ thẻ loài khi dùng bàn phím)
  addEventListener('keydown', (e) => { if (['Tab', 'Enter', ' ', 'Escape'].includes(e.key)) document.documentElement.dataset.rxKb = '1'; }, true);
  addEventListener('pointerdown', () => { delete document.documentElement.dataset.rxKb; }, true);
  const back = h('a', { class: 'kp-circ kp-back', href: S.lang === 'en' ? '/en/' : '/', 'aria-label': t('nav.home'), title: t('nav.home') }, icon('home'));
  const layerSpan = h('span', { role: 'button', tabindex: '0', class: 'rx-layer-btn' }), navt = h('div', { class: 'kp-navt kp-in', 'aria-live': 'polite' }, layerSpan);
  const tod = h('button', { class: 'kp-circ rx-tod', type: 'button' }), region = h('button', { class: 'rx-region', type: 'button' });
  const mascot = h('img', { class: 'kp-mascot', src: 'img/mascot.svg', alt: '', width: '64', height: '64' }); mascot.addEventListener('error', () => mascot.remove());
  // mọi lối vào loài đều mở PHIM của đúng loài đó (js/cine); thẻ chỉ mở khi bấm "Thông tin" trong phim
  let cine = null;
  const show = (sp) => { narr.stopIf('sp-'); cine.open(sp); };
  const pill = initPhotoPill((sp) => show(sp));
  const journal = makeJournal('rung-xanh', species), card = initCard(root, { extras, onClose: () => { extras.stop(); narr.stopIf('sp-'); } });
  const toast = h('div', { class: 'kp-toast', role: 'status' }); document.body.append(toast);
  let tt = 0, regionId = S.region || 'all', isNight = night;
  const say = (msg) => { toast.textContent = msg; toast.classList.add('kp-on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('kp-on'), 2600); };
  const bar = initHeightBar(root, (m) => { scene.setHeight(m); const z = layerAt(m).id; if (layerSpan.dataset.z !== z) { layerSpan.dataset.z = z; layerSpan.textContent = layerName(z); } },
    0, layers.byId);
  // trạng thái ngày/đêm + khu
  const paintTod = () => { tod.replaceChildren(icon(isNight ? 'moon' : 'sun')); tod.setAttribute('aria-label', t(isNight ? 'rx.toDay' : 'rx.toNight')); };
  const paintRegion = () => { region.replaceChildren(icon('pin'), h('span', null, regionName(regionId)), icon('chev')); region.setAttribute('aria-label',
    `${t('rx.region')}: ${regionName(regionId)}`); };
  const applyAll = () => { scene.setAllow(allowFor(regionId)); ambient.set(isNight, regionId); };
  const setNight = async (n, persist = true) => { isNight = n; if (persist) await setSetting({ night: n }); scene.setNight(n); ambient.set(n, regionId); paintTod(); };
  const setRegion = async (id) => { regionId = id; await setSetting({ region: id }); paintRegion(); applyAll(); };
  tod.addEventListener('click', async () => { await setNight(!isNight); if (isNight) narr.once('night'); });
  region.addEventListener('click', () => openRegions(region, regionId, setRegion, narr));
  window.addEventListener('rx:crowd', (e) => pill.paint(e.detail));
  // nhãn tầng → thẻ tầng (ánh sáng, độ ẩm, nguồn)
  const layerSheet = () => { const z = layers.byId[layerAt(bar.height).id]; if (!z) return;
    const key = 'zone-' + z.id;
    openSheet({ opener: layerSpan, title: () => tr(z.name), build: () => h('div', { class: 'rx-layer-card' },
      narr.has(key) ? h('p', { class: 'rx-layer-text' }, narr.text(key)) : null, narr.has(key) ? narr.button(key) : null,
      h('p', { class: 'rx-layer-text' }, `${t('rx.layerHeight')}: ${z.height.min}–${z.height.max} m`),
      group(t('rx.layerLight'), h('p', { class: 'rx-layer-text' }, tr(z.light))), group(t('rx.layerHumid'), h('p', { class: 'rx-layer-text' }, tr(z.humidity))),
      group(t('card.sources'), h('ul', { class: 'kp-srcs' }, (z.sources || []).map(sourceLabel).map((s) => h('li', null, h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title)))))) }); };
  layerSpan.addEventListener('click', layerSheet); layerSpan.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); layerSheet(); } });
  // chọn ở danh sách/Sổ tay: leo tới tầng + đúng giờ do phim lo, "Về rừng" trả lại đúng chỗ đang đứng
  const goTo = (sp) => show(sp);
  // loài chưa có mô hình 3D: ra khỏi danh sách chính và trước/sau, nằm ở "Xem thêm" (đom đóm là đốm sáng nên vẫn ở luồng chính)
  const photoDb = await loadPhotos();
  const more = createMore({ species, has3d: (sp) => !!aliasOf(sp).model || sp.id === 'dom-dom', photo: (sp) => (photoDb[sp.id] ? { src: photoDb[sp.id].file } : null) });
  const moreRow = (opener) => more.row(() => more.open({ opener, back: { label: t('nav.back'), fn: () => speciesList(opener) }, onPick: goTo }));
  const speciesList = (opener) => openSheet({
    opener, large: () => true, title: () => t('species.title'),
    build: () => h('div', null, h('p', { class: 'kp-sheet-hint' }, t('species.hint')), species.length ? group(null, cells(more.main.map((sp) => h('button', { class: 'kp-cell', type: 'button',
      onclick: () => { closeSheet(); goTo(sp); } }, h('span', { class: 'kp-cell-l' }, tr(sp.name), h('small', null, sp.sci + ' · ' + depthText(sp))), icon('chev'))))) : h('p', {
        class: 'kp-empty' }, t('species.empty')), moreRow(opener))
  });
  const ambientRow = () => group(null, cells(switchRow(t('rx.ambient'), S.ambient, async () => { await setSetting({ ambient: !S.ambient }); rerenderSheet(); })), t('rx.ambientNote'));
  const dock = initDock(root, [['dive', 'nav.dive', 'dive'], ['species', 'nav.species', 'species'], ['journal', 'nav.journal', 'journal'], ['settings', 'nav.settings', 'settings']], {
    dive: () => { card.close(); dock.mark('dive'); }, species: (b) => speciesList(b), journal: (b) => journal.open(b, (sp) => { closeSheet(); goTo(sp); }), settings: (b) => openSettings(b, ambientRow)
  });
  const treeIcon = () => document.querySelector('.kp-dk[data-k="dive"] .kp-ic')?.replaceWith(icon('tree'));
  dock.mark('dive'); treeIcon();
  root.prepend(back, h('div', { class: 'rx-top' }, navt, region), mascot); root.append(tod, pill.el);
  paintTod(); paintRegion(); applyAll(); document.title = t('app.title');
  onLang(() => { layerSpan.textContent = layerName(layerAt(bar.height).id); bar.refresh(); card.rebuild(); paintTod(); paintRegion(); treeIcon(); back.setAttribute('aria-label',
    t('nav.home')); back.title = t('nav.home'); back.href = S.lang === 'en' ? '/en/' : '/'; document.title = t('app.title'); pill.repaint(); });
  // chạm vào cảnh = gặp con vật (bỏ qua khi kéo máy quay)
  const cv = document.getElementById('kp-canvas'); let d0 = null;
  cv.addEventListener('pointerdown', (e) => { d0 = [e.clientX, e.clientY, performance.now()]; });
  cv.addEventListener('pointerup', (e) => { if (!d0) return; const moved = Math.hypot(e.clientX - d0[0], e.clientY - d0[1]), dt = performance.now() - d0[2]; d0 = null;
    if (moved < 10 && dt < 500) { const sp = scene.pick(e.clientX, e.clientY); if (sp) show(sp); else card.close(); } });
  cine = await createCine({ root, scene, species, card, extras, more });
  window.addEventListener('rx:cine', (e) => {
    if (!e.detail.on) return;
    const sp = species.find((x) => x.id === e.detail.id);
    if (journal.meet(sp.id)) say(t('journal.met', { name: tr(sp.name) }) + (journal.newBadges.length ? ' · ' + journal.newBadges[0].label : ''));
  });
  const fromHash = () => { const sp = species.find((x) => x.id === location.hash.slice(1)); if (sp && cine.species?.id !== sp.id) cine.open(sp, { gesture: false }); };
  addEventListener('hashchange', fromHash); fromHash();
  window.__rx = { more, journal, card, bar, scene, species, setNight, setRegion, cine };
  return { card, journal, bar, say, cine };
}
