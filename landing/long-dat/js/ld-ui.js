// Lớp giao diện Lòng Đất: nút ←, nhãn tầng, chip điểm gặp, thanh độ sâu, bảng số, tab bar (Khám phá / Loài / Sổ tay / Cài đặt), thẻ loài, thẻ tầng, nút buồng của tổ.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { t, tr, onLang, S, setSetting } from '../../kham-pha/engine/js/kp-state.js';
import { initDock } from '../../kham-pha/engine/js/kp-dock.js';
import { openSheet, closeSheet, rerenderSheet } from '../../kham-pha/engine/js/kp-sheet.js';
import { openSettings } from '../../kham-pha/engine/js/kp-settings.js';
import { cells, group, switchRow } from '../../kham-pha/engine/js/kp-cells.js';
import { initCard } from '../../kham-pha/engine/fauna/kp-card.js';
import { makeJournal } from '../../kham-pha/engine/fauna/kp-journal.js';
import { sourceLabel } from '../../kham-pha/engine/fauna/kp-species.js';
import { initDepthBar } from './ld-depth.js';
import { createHud } from './ld-hud.js';
import { createAmbient } from './ld-ambient.js';
import { createRoomUi } from './ld-nestui.js';
import { depthAt, posOf, zoneOf } from './ld-zones.js';
import { openRegions, openEncounter, allowFor, regionName, encounters } from './ld-regions.js';
import { posOfSp, fmtDepth } from './ld-data.js';
import { createFilm } from './cine/ld-cine.js';
import { createPill } from './cine/ld-cine-dom.js';
import { idOfSp } from './cine/ld-cine-config.js';
import { loadPhotos } from './ld-photos.js';
import { createMore } from '../../kham-pha/engine/fauna/kp-more.js';

const AT = {
  'son-doong': ['hang-sau', 40],
  'phong-nha': ['hang-sau', 30],
  'hang-doi-hoang-hon': ['hang-sau', 25],
  'hang-olm': ['hang-sau', 60],
  'cot-dia-tang': ['hoa-thach', 60]
};
export async function initUI(species, scene, zones, { extras, narr }) {
  const root = h('div', { class: 'kp-ui2', id: 'kp-ui' });
  document.body.append(root);
  const zname = (id) => tr(zones.byId[id]?.name);
  const back = h('a', { class: 'kp-circ kp-back', href: S.lang === 'en' ? '/en/' : '/', 'aria-label': t('nav.home'), title: t('nav.home') }, icon('home'));
  const zoneSpan = h('span', { role: 'button', tabindex: '0', class: 'ld-layer-btn' }),
    navt = h('div', { class: 'kp-navt kp-in', 'aria-live': 'polite' }, zoneSpan),
    region = h('button', { class: 'ld-region', type: 'button' });
  const mascot = h('img', { class: 'kp-mascot', src: 'img/mascot.svg', alt: '', width: '64', height: '64' });
  mascot.addEventListener('error', () => mascot.remove());
  const emptyHint = h('div', { class: 'ld-empty', role: 'status', hidden: true }),
    toast = h('div', { class: 'kp-toast', role: 'status' });
  document.body.append(toast);
  const journal = makeJournal('long-dat', species),
    card = initCard(root, {
      extras,
      onClose: () => {
        extras.stop();
        narr.stopIf('sp-');
      }
    });
  let tt = 0,
    regionId = S.region || 'all',
    hinted = false,
    ready = false,
    film = null,
    soloNest = null; // tổ của loài không thuộc điểm gặp nào (chó đồng cỏ, lửng)
  const say = (msg) => {
    toast.textContent = msg;
    toast.classList.add('kp-on');
    clearTimeout(tt);
    tt = setTimeout(() => toast.classList.remove('kp-on'), 3200);
  };
  const hud = createHud(root, zones.zones),
    ambient = createAmbient(extras.ambientFiles()),
    rooms = createRoomUi(root, scene);
  const bar = initDepthBar(
    root,
    (p) => {
      scene.setPos(p);
      hud.set(p);
      ambient.set(p);
      const z = zoneOf(p).id;
      if (ready) fitRegion(z);
      if (zoneSpan.dataset.z !== z) {
        zoneSpan.dataset.z = z;
        zoneSpan.textContent = zname(z);
        if ((z === 'hang-sau' || z === 'nuoc-ngam') && !hinted) {
          hinted = true;
          say(t('ld.torchHint'));
        }
      }
    },
    0,
    Object.fromEntries(Object.entries(zones.byId).map(([k, v]) => [k, v.name]))
  );
  const paintRegion = () => {
    region.replaceChildren(icon('pin'), h('span', null, regionName(regionId)), icon('chev'));
    region.setAttribute('aria-label', `${t('ld.region')}: ${regionName(regionId)}`);
  };
  const nestOf = (id) => {
    const e = encounters().find((x) => x.id === id);
    return e ? species.find((s) => e.species.includes(s.id) && s.nest) || null : null;
  };
  const applyRegion = () => {
    const e = encounters().find((x) => x.id === regionId);
    scene.setAllow(allowFor(regionId));
    scene.setNest(nestOf(regionId) || (regionId === 'all' ? soloNest : null));
    window.setTimeout(rooms.rebuild, 0);
    return e;
  };
  const setRegion = async (id, move = true) => {
    regionId = id;
    soloNest = null;
    await setSetting({ region: id });
    paintRegion();
    const e = applyRegion();
    if (e && move) {
      const ns = nestOf(id),
        at = AT[id];
      bar.set(ns ? posOf('hang-nong', Math.max(...ns.nest.rooms.map((r) => r.depth)) * 0.45) : at ? posOf(at[0], at[1]) : bar.pos);
      if (!ns) openEncounter(region, e, narr);
    }
  };
  // điểm gặp hiện tại không thuộc tầng đang đứng thì về "Tất cả" (tránh "chưa có loài nào")
  const fitRegion = (z) => {
    if (soloNest && z !== 'hang-nong') {
      soloNest = null;
      applyRegion();
    }
    const e = encounters().find((x) => x.id === regionId);
    if (!e) return;
    const zs = new Set([...e.species.map((id) => species.find((s) => s.id === id)?.zone), AT[e.id]?.[0]]);
    if (!zs.has(z)) setRegion('all', false);
  };
  region.addEventListener('click', () => openRegions(region, regionId, setRegion, narr));
  window.addEventListener('ld:crowd', (e) => {
    emptyHint.hidden = e.detail.n > 0;
    emptyHint.textContent = t('ld.emptyHere');
  });
  const zoneSheet = () => {
    const z = zones.byId[zoneOf(bar.pos).id];
    if (!z) return;
    const line = (k, v) => h('p', { class: 'ld-layer-text' }, h('b', null, t(k) + ': '), v);
    openSheet({
      opener: zoneSpan,
      title: () => tr(z.name),
      build: () =>
        h(
          'div',
          { class: 'ld-layer-card' },
          narr.has('zone-' + z.id) ? narr.button('zone-' + z.id) : null,
          h('p', { class: 'ld-layer-text' }, tr(z.desc)),
          line('ld.layerDepth', `${fmtDepth(z.depth.min)} – ${fmtDepth(z.depth.max)}${z.estimate ? ' (' + t('ld.estimate') + ')' : ''}`),
          line('ld.layerTemp', tr(z.temperature)),
          line('ld.layerHum', tr(z.humidity)),
          line('ld.layerLight', tr(z.light)),
          z.record
            ? group(
                t('ld.record'),
                h(
                  'div',
                  { class: 'ld-rec' },
                  h('b', null, tr(z.record)),
                  h(
                    'ul',
                    { class: 'kp-srcs' },
                    (z.record.sources || []).map(sourceLabel).map((s) => h('li', null, h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title)))
                  )
                )
              )
            : null,
          z.note ? h('p', { class: 'ld-act' }, tr(z.note)) : null,
          group(
            t('card.sources'),
            h(
              'ul',
              { class: 'kp-srcs' },
              (z.sources || []).map(sourceLabel).map((s) => h('li', null, h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title)))
            )
          )
        )
    });
  };
  zoneSpan.addEventListener('click', zoneSheet);
  zoneSpan.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      zoneSheet();
    }
  });
  // mọi lối vào một loài đều mở phim của nó (gọi ngay trong cử chỉ bấm để iOS cho phát lời kể)
  const show = (sp, fromScene, gesture = true) => {
    extras.stop();
    narr.stopIf('sp-');
    narr.stopIf('area-');
    film.open(sp, { gesture });
    if (fromScene && journal.meet(sp.id)) say(t('journal.met', { name: tr(sp.name) }) + (journal.newBadges.length ? ' · ' + journal.newBadges[0].label : ''));
  };
  // đưa cảnh chung tới chỗ loài sống (link #loài, nút xem tổ)
  const moveTo = async (sp) => {
    const enc = sp.nest ? encounters().find((e) => e.species.includes(sp.id)) : null;
    if (enc) await setRegion(enc.id, false);
    else if (!allowFor(regionId)(sp)) await setRegion('all', false);
    if (!enc && sp.nest && regionId === 'all') {
      soloNest = sp;
      applyRegion();
    }
    scene.focus(sp.id);
    bar.set(posOfSp(sp));
  };
  const goTo = (sp) => show(sp, false);
  // mở trang bằng #loài: cảnh ở sẵn đúng chỗ, phim mở ngay (chưa có cử chỉ nên chỉ chạy phụ đề)
  const openHash = async (sp) => {
    card.close();
    await moveTo(sp);
    show(sp, false, false);
  };
  const seeNest = async (sp) => {
    card.close();
    film.close();
    await moveTo(sp);
    card.close();
  };
  extras.onNest = seeNest;
  // loài chưa có mô hình 3D: ra khỏi danh sách chính và trước/sau của phim, nằm ở "Xem thêm" (lưới ảnh thật)
  const photoDb = await loadPhotos();
  const more = createMore({ species, has3d: (sp) => !!idOfSp(sp), photo: (sp) => (photoDb[sp.id] ? { src: photoDb[sp.id].file } : null) });
  const moreRow = (opener) => more.row(() => more.open({ opener, back: { label: t('nav.back'), fn: () => speciesList(opener) }, onPick: goTo }));
  const speciesList = (opener) =>
    openSheet({
      opener,
      large: () => true,
      title: () => t('species.title'),
      build: () =>
        h(
          'div',
          null,
          h('p', { class: 'kp-sheet-hint' }, t('species.hint')),
          species.length
            ? group(
                null,
                cells(
                  more.main.map((sp) =>
                    h(
                      'button',
                      {
                        class: 'kp-cell',
                        type: 'button',
                        onclick: () => {
                          closeSheet();
                          goTo(sp);
                        }
                      },
                      h(
                        'span',
                        { class: 'ld-cell-l kp-cell-l' },
                        tr(sp.name),
                        h('small', null, sp.sci + ' · ' + (sp.fossil ? tr(sp.era.period) : zname(sp.zone)))
                      ),
                      icon('chev')
                    )
                  )
                )
              )
            : h('p', { class: 'kp-empty' }, t('species.empty')),
          moreRow(opener)
        )
    });
  const ambRow = () =>
    Object.keys(extras.ambientFiles()).length
      ? group(
          null,
          cells(
            switchRow(t('ld.ambient'), S.ambient !== false, async () => {
              await setSetting({ ambient: S.ambient === false });
              rerenderSheet();
            })
          ),
          t('ld.ambientNote')
        )
      : null;
  const dock = initDock(
    root,
    [
      ['dive', 'nav.dive', 'strata'],
      ['species', 'nav.species', 'species'],
      ['journal', 'nav.journal', 'journal'],
      ['settings', 'nav.settings', 'settings']
    ],
    {
      dive: () => {
        card.close();
        dock.mark('dive');
      },
      species: (b) => speciesList(b),
      journal: (b) =>
        journal.open(b, (sp) => {
          closeSheet();
          goTo(sp);
        }),
      settings: (b) => openSettings(b, () => h('div', null, ambRow()))
    }
  );
  dock.mark('dive');
  film = await createFilm({ root, scene, species, card, extras: extras.film, more });
  const speciesSheet = (list, opener) =>
    openSheet({
      opener,
      title: () => t('ld.cine.pillTitle'),
      build: () => group(null, cells(list.map((sp) => h('button', { class: 'kp-cell', type: 'button', onclick: () => { closeSheet(); show(sp, true); } },
        h('span', { class: 'ld-cell-l kp-cell-l' }, tr(sp.name), h('small', null, sp.sci)), icon('chev')))))
    });
  const pill = createPill(root, (sp) => show(sp, true), speciesSheet);
  window.addEventListener('ld:crowd', (e) => pill.show(e.detail.photos));
  onLang(pill.repaint);
  root.prepend(back, h('div', { class: 'ld-top' }, navt, region), mascot);
  root.append(emptyHint);
  paintRegion();
  applyRegion();
  ready = true;
  fitRegion(zoneOf(bar.pos).id);
  document.title = t('app.title');
  onLang(() => {
    zoneSpan.textContent = zname(zoneOf(bar.pos).id);
    bar.refresh();
    hud.refresh();
    card.rebuild();
    paintRegion();
    back.setAttribute('aria-label', t('nav.home')); back.title = t('nav.home'); back.href = S.lang === 'en' ? '/en/' : '/';
    document.title = t('app.title');
    emptyHint.textContent = t('ld.emptyHere');
  });
  const cv = document.getElementById('kp-canvas');
  let d0 = null;
  cv.addEventListener('pointerdown', (e) => {
    d0 = [e.clientX, e.clientY, performance.now()];
  });
  cv.addEventListener('pointerup', (e) => {
    if (!d0) return;
    const moved = Math.hypot(e.clientX - d0[0], e.clientY - d0[1]),
      dt = performance.now() - d0[2];
    d0 = null;
    if (moved < 10 && dt < 500) {
      const sp = scene.pick(e.clientX, e.clientY);
      if (sp) show(sp, true);
      else card.close();
    }
  });
  // cảnh có thể đã dựng xong trong lúc chờ phim nạp: dựng lại để có nhãn và nút xem phim
  scene.rebuild();
  window.__ld = {
    goTo,
    openHash,
    film,
    more,
    journal,
    card,
    bar,
    scene,
    species,
    setRegion,
    depthAt,
    get region() {
      return regionId;
    }
  };
  return { card, journal, bar, say };
}
