// Lớp giao diện Đại Dương: nút ←, nhãn vùng, thanh độ sâu, tab bar, thẻ loài, Sổ tay, danh sách loài, cài đặt, thông báo ghi nhận.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr, onLang, S, setSetting } from '../../kham-pha/engine/js/kp-state.js';
import { initDock } from '../../kham-pha/engine/js/kp-dock.js';
import { openSheet, closeSheet, rerenderSheet } from '../../kham-pha/engine/js/kp-sheet.js';
import { openSettings } from '../../kham-pha/engine/js/kp-settings.js';
import { cells, group, linkRow, switchRow } from '../../kham-pha/engine/js/kp-cells.js';
import { initCard, depthText } from '../../kham-pha/engine/fauna/kp-card.js';
import { makeJournal } from '../../kham-pha/engine/fauna/kp-journal.js';
import { initDepthBar } from './dd-depth.js';
import { createMore } from '../../kham-pha/engine/fauna/kp-more.js';
import { createCine } from './cine/cine.js';
import { has3d } from './cine/cine-config.js';
import { PHOTOS } from './cine/cine-photos.js';
import { initReact } from './react/dd-react.js';
import { openCredits } from './dd-credits.js';
import { initIdle } from './dd-idle.js';
import { createTitle, zoneRange, meters } from './dd-title.js';
import { zoneAt, MAX_DEPTH } from './dd-zones.js';
import { ZONE_KEY } from './dd-narration.js';
import { prefs, savePrefs } from '../../kham-pha/engine/js/kp-subs.js';

export function initUI(world, species, scene, { extras, ambient, narr, sound, asked }) {
  const root = h('div', { class: 'kp-ui2', id: 'kp-ui' });
  document.body.append(root);
  const back = h('a', { class: 'kp-circ kp-back', href: S.lang === 'en' ? '/en/' : '/', 'aria-label': t('nav.home'), title: t('nav.home') }, icon('home'));
  const zoneSpan = h('span'), navt = h('div', { class: 'kp-navt kp-in', 'aria-live': 'polite' }, zoneSpan);
  // linh vật = nút tròn nhỏ ở mép trái: bấm để nghe giới thiệu vùng đang lặn
  const face = h('img', { src: 'img/mascot.svg', alt: '', width: '36', height: '36' });
  const mascot = h('button', { class: 'kp-mascot', type: 'button', 'aria-label': t('dd.mascotGuide') }, face);
  face.addEventListener('error', () => mascot.remove());
  const journal = makeJournal('dai-duong', species);
  let cine = null;   // phim từng loài (js/cine): mọi lối vào loài đều mở phim, thẻ chỉ mở khi bấm "Thông tin"
  const card = initCard(root, { extras, onClose: () => { extras.stop(); if (!cine?.active) narr.stopIf('sp-'); } });
  const toast = h('div', { class: 'kp-toast', role: 'status' });
  document.body.append(toast);
  let tt = 0;
  const say = (msg) => { toast.textContent = msg; toast.classList.add('kp-on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('kp-on'), 2600); };
  // tiêu đề điện ảnh: mở trang (một lần mỗi phiên) và khi dừng lại ở vùng mới
  const title = createTitle(document.body);
  let titled = null, zt = 0;
  const zoneTitle = (m) => {
    clearTimeout(zt); zt = setTimeout(() => {
      const z = zoneAt(m);
      if (z.id === titled) return;
      titled = z.id;
      if (!cine?.active) title.show({ title: t('zone.' + z.id), line: zoneRange(z), hold: 3200 });
    }, 700);
  };
  const calmer = sound.reassure(mascot);
  const bar = initDepthBar(root, (m) => { scene.setDepth(m); ambient.setDepth(m); calmer.setDepth(m);
    const z = zoneAt(m).id; if (zoneSpan.dataset.z !== z) { zoneSpan.dataset.z = z; zoneSpan.textContent = t('zone.' + z); }
    if (titled == null) titled = z; else { if (z !== titled) title.hide(); zoneTitle(m); } });
  window.addEventListener('dd:cine', (e) => { if (!e.detail.on) return; title.hide(); clearTimeout(zt); });
  // nhãn vùng trên cùng = nút mở thẻ vùng (sheet nhỏ) có lời kể
  const zoneSheet = () => { const z = zoneAt(bar.depth).id, key = 'zone-' + ZONE_KEY[z]; title.hide();   // tiêu đề tan trước khi nghe lời kể vùng
    openSheet({ opener: zoneSpan, title: () => t('zone.' + z), build: () => h('div', { class: 'dd-zone-card' },
      narr.has(key) ? h('p', { class: 'dd-zone-text' }, narr.text(key)) : null, narr.has(key) ? narr.button(key) : null) }); };
  zoneSpan.setAttribute('role', 'button'); zoneSpan.tabIndex = 0; zoneSpan.classList.add('dd-zone-btn');
  zoneSpan.addEventListener('click', zoneSheet); mascot.addEventListener('click', zoneSheet); zoneSpan.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoneSheet(); } });
  // loài chưa có mô hình 3D: ra khỏi danh sách chính và trước/sau của phim, nằm ở "Xem thêm" (lưới ảnh thật); có mô hình là tự về
  const more = createMore({ species, has3d, photo: (sp) => PHOTOS[sp.id]?.[0] || null });
  cine = createCine({ root, scene, species, narr, extras, card, ambient, more });
  const show = (sp) => cine.open(sp);
  // chạm con vật: phản ứng trước, "Xem phim" sau (js/react)
  const react = initReact({ scene, species, narr, extras, cine, journal, root, show, real: sound.real });
  cine.setReact(react);
  const speciesList = (opener) => openSheet({
    opener, large: () => true, title: () => t('species.title'),
    build: () => h('div', null, h('p', { class: 'kp-sheet-hint' }, t('species.hint')),
      species.length ? group(null, cells(more.main.map((sp) => h('button', { class: 'kp-cell', type: 'button', onclick: () => { closeSheet(); show(sp); } },
        h('span', { class: 'kp-cell-l' }, tr(sp.name), h('small', null, sp.sci + ' · ' + depthText(sp))), icon('chev'))))) : h('p', { class: 'kp-empty' }, t('species.empty')),
      more.row(() => more.open({ opener, back: { label: t('nav.back'), fn: () => speciesList(opener) }, onPick: show })))
  });
  const settings = (b) => openSettings(b, () => extraRows(b));
  const extraRows = (b) => h('div', null,
    sound.rows(b, () => settings(b)),
    group(null, cells(switchRow(t('dd.ambient'), S.ambient, async () => { await setSetting({ ambient: !S.ambient }); rerenderSheet(); })), t('dd.ambientNote')),
    group(null, cells(switchRow(t('dd.cine.subs'), prefs.subs, () => { savePrefs({ subs: !prefs.subs }); rerenderSheet(); }),
      ...(prefs.subs ? [switchRow(t('dd.cine.sub2'), prefs.sub2, () => { savePrefs({ sub2: !prefs.sub2 }); rerenderSheet(); })] : []))),
    group(null, cells(linkRow(t('dd.credits'), t('dd.creditsRow'), () => openCredits(b, () => settings(b))))));
  const dock = initDock(root, [['dive', 'nav.dive', 'dive'], ['species', 'nav.species', 'species'], ['journal', 'nav.journal', 'journal'], ['settings', 'nav.settings', 'settings']], {
    dive: () => { card.close(); dock.mark('dive'); },
    species: (b) => speciesList(b),
    journal: (b) => journal.open(b, (sp) => { closeSheet(); show(sp); }),
    settings
  });
  initIdle(root);
  dock.mark('dive');
  root.prepend(back, navt, mascot);
  document.title = t('app.title');
  onLang(() => { zoneSpan.textContent = t('zone.' + zoneAt(bar.depth).id); bar.refresh(); card.rebuild(); back.setAttribute('aria-label', t('nav.home')); back.title = t('nav.home'); back.href = S.lang === 'en' ? '/en/' : '/'; mascot.setAttribute('aria-label', t('dd.mascotGuide')); document.title = t('app.title'); });
  // chạm vào cảnh = gặp sinh vật (bỏ qua khi kéo máy quay)
  const cv = document.getElementById('kp-canvas'); let d0 = null;
  cv.addEventListener('pointerdown', (e) => { d0 = [e.clientX, e.clientY, performance.now()]; });
  cv.addEventListener('pointerup', (e) => { if (!d0) return; const moved = Math.hypot(e.clientX - d0[0], e.clientY - d0[1]), dt = performance.now() - d0[2]; d0 = null;
    if (moved < 10 && dt < 500 && !react.tap(e.clientX, e.clientY)) card.close(); });
  // link #id (từ trang SEO) mở phim luôn; không có cử chỉ nên chỉ hiện nút nghe
  const fromHash = () => { const sp = species.find((x) => x.id === location.hash.slice(1)); if (sp && cine.species?.id !== sp.id) cine.open(sp, { gesture: false }); };
  addEventListener('hashchange', fromHash); fromHash();
  let seen = null;
  try { seen = sessionStorage.getItem('dd-title-intro'); sessionStorage.setItem('dd-title-intro', '1'); } catch (e) { /* riêng tư */ }
  if (!seen && !location.hash) asked.then(() => setTimeout(() => { if (!cine.active) title.show({ title: t('dd.title.ocean'), line: `0 – ${meters(MAX_DEPTH)} m`, hold: 4600 }); }, 500));
  window.__kp = { journal, card, bar, scene, species, cine, more };
  return { card, journal, bar, say, cine };
}
