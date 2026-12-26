// Lớp giao diện Đại Dương: nút ←, nhãn vùng, thanh độ sâu, tab bar, thẻ loài, Sổ tay, danh sách loài, cài đặt, thông báo ghi nhận.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr, onLang, S, setSetting } from '../../kham-pha/engine/js/kp-state.js';
import { initDock } from '../../kham-pha/engine/js/kp-dock.js';
import { openSheet, closeSheet, rerenderSheet } from '../../kham-pha/engine/js/kp-sheet.js';
import { openSettings } from '../../kham-pha/engine/js/kp-settings.js';
import { cells, group, switchRow } from '../../kham-pha/engine/js/kp-cells.js';
import { initCard, depthText } from '../../kham-pha/engine/fauna/kp-card.js';
import { makeJournal } from '../../kham-pha/engine/fauna/kp-journal.js';
import { depthRange } from '../../kham-pha/engine/fauna/kp-species.js';
import { initDepthBar } from './dd-depth.js';
import { zoneAt } from './dd-zones.js';
import { ZONE_KEY } from './dd-narration.js';

export function initUI(world, species, scene, { extras, ambient, narr }) {
  const root = h('div', { class: 'kp-ui2', id: 'kp-ui' });
  document.body.append(root);
  const back = h('a', { class: 'kp-circ kp-back', href: '/', 'aria-label': t('nav.home') }, icon('back'));
  const zoneSpan = h('span'), navt = h('div', { class: 'kp-navt kp-in', 'aria-live': 'polite' }, zoneSpan);
  const mascot = h('img', { class: 'kp-mascot', src: 'img/mascot.svg', alt: '', width: '64', height: '64' });
  mascot.addEventListener('error', () => mascot.remove());
  const journal = makeJournal('dai-duong', species);
  const card = initCard(root, { extras, onClose: () => { extras.stop(); narr.stopIf('sp-'); } });
  const toast = h('div', { class: 'kp-toast', role: 'status' });
  document.body.append(toast);
  let tt = 0;
  const say = (msg) => { toast.textContent = msg; toast.classList.add('kp-on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('kp-on'), 2600); };
  const bar = initDepthBar(root, (m) => { scene.setDepth(m); ambient.setDepth(m);
    const z = zoneAt(m).id; if (zoneSpan.dataset.z !== z) { zoneSpan.dataset.z = z; zoneSpan.textContent = t('zone.' + z); } });
  // nhãn vùng trên cùng = nút mở thẻ vùng (sheet nhỏ) có lời kể
  const zoneSheet = () => { const z = zoneAt(bar.depth).id, key = 'zone-' + ZONE_KEY[z];
    openSheet({ opener: zoneSpan, title: () => t('zone.' + z), build: () => h('div', { class: 'dd-zone-card' },
      narr.has(key) ? h('p', { class: 'dd-zone-text' }, narr.text(key)) : null, narr.has(key) ? narr.button(key) : null) }); };
  zoneSpan.setAttribute('role', 'button'); zoneSpan.tabIndex = 0; zoneSpan.classList.add('dd-zone-btn');
  zoneSpan.addEventListener('click', zoneSheet); zoneSpan.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoneSheet(); } });
  const show = (sp, fromScene) => {
    extras.stop(); narr.stopIf('sp-'); card.open(sp);
    if (fromScene && journal.meet(sp.id)) say(t('journal.met', { name: tr(sp.name) }) + (journal.newBadges.length ? ' · ' + journal.newBadges[0].label : ''));
  };
  const diveTo = (sp) => { const d = depthRange(sp); bar.set((d.min + d.max) / 2); show(sp, false); };
  const speciesList = (opener) => openSheet({
    opener, large: () => true, title: () => t('species.title'),
    build: () => h('div', null, h('p', { class: 'kp-sheet-hint' }, t('species.hint')),
      species.length ? group(null, cells(species.map((sp) => h('button', { class: 'kp-cell', type: 'button', onclick: () => { closeSheet(); diveTo(sp); } },
        h('span', { class: 'kp-cell-l' }, tr(sp.name), h('small', null, sp.sci + ' · ' + depthText(sp))), icon('chev'))))) : h('p', { class: 'kp-empty' }, t('species.empty')))
  });
  const ambientRow = () => group(null, cells(switchRow(t('dd.ambient'), S.ambient, async () => { await setSetting({ ambient: !S.ambient }); rerenderSheet(); })), t('dd.ambientNote'));
  const dock = initDock(root, [['dive', 'nav.dive', 'dive'], ['species', 'nav.species', 'species'], ['journal', 'nav.journal', 'journal'], ['settings', 'nav.settings', 'settings']], {
    dive: () => { card.close(); dock.mark('dive'); },
    species: (b) => speciesList(b),
    journal: (b) => journal.open(b, (sp) => { closeSheet(); show(sp, false); }),
    settings: (b) => openSettings(b, ambientRow)
  });
  dock.mark('dive');
  root.prepend(back, navt, mascot);
  document.title = t('app.title');
  onLang(() => { zoneSpan.textContent = t('zone.' + zoneAt(bar.depth).id); bar.refresh(); card.rebuild(); back.setAttribute('aria-label', t('nav.home')); document.title = t('app.title'); });
  // chạm vào cảnh = gặp sinh vật (bỏ qua khi kéo máy quay)
  const cv = document.getElementById('kp-canvas'); let d0 = null;
  cv.addEventListener('pointerdown', (e) => { d0 = [e.clientX, e.clientY, performance.now()]; });
  cv.addEventListener('pointerup', (e) => { if (!d0) return; const moved = Math.hypot(e.clientX - d0[0], e.clientY - d0[1]), dt = performance.now() - d0[2]; d0 = null;
    if (moved < 10 && dt < 500) { const sp = scene.pick(e.clientX, e.clientY); if (sp) show(sp, true); else card.close(); } });
  window.__kp = { journal, card, bar, scene, species };
  return { card, journal, bar, say };
}
