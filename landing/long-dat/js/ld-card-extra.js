// Phần riêng Lòng Đất trong thẻ loài: hoạt động + tầng, so sánh kích thước với người (1,7 m), độ sâu/ước tính, thích nghi với bóng tối, họ hàng trên mặt đất, nút xem tổ cắt ngang,
// "Mô hình minh hoạ", nút nghe tiếng (chỉ khi data/sounds.json có), ghi công mô hình/âm thanh CC BY.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { S, t, tr } from '../../kham-pha/engine/js/kp-state.js';
import { announcePlay, onOtherPlay } from '../../kham-pha/engine/js/kp-bus.js';
import { sourceLabel } from '../../kham-pha/engine/fauna/kp-species.js';
import { route } from './ld-audio.js';
import { lenM, PERSON_M } from './ld-data.js';
import { sceneModels, LIVE } from './ld-cast.js';
import { loadPhotos, photoFigure, photoCredit } from './ld-photos.js';

const num = (n, d = 1) => n.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: d });
const fmtLen = (m) => (m < 1 ? num(m * 100) + ' cm' : num(m) + ' m');
const credit = (m, label) =>
  h(
    'li',
    null,
    h('b', null, label + ': '),
    `“${m.title}” — ${m.author}, ${m.license}. `,
    h('a', { href: m.sourceUrl || m.url, target: '_blank', rel: 'noopener' }, t('ld.source'))
  );
const SUB = /thay thế|minh hoạ|hạ tần|giãn|chậm|substitut|illustrat|slowed|expanded/i;
export async function createCardExtras(store, zoneName, onNest, narr) {
  const sounds = {};
  let ambient = {};
  try {
    for (const s of await (await fetch('data/sounds.json')).json()) {
      sounds[s.speciesId] = s;
      if (/^nen-/.test(s.speciesId)) ambient[s.speciesId.slice(4)] = s.file;
    }
  } catch (e) {
    /* chưa có âm: im lặng */
  }
  const photos = await loadPhotos();
  let audio = null,
    playing = null;
  const soundKey = (sp) => (sounds[sp.id] ? sp.id : sp.group === 'doi' && sounds['doi-dinh-vi'] ? 'doi-dinh-vi' : null);
  const refresh = () => document.querySelectorAll('.ld-snd').forEach((b) => b.replaceWith(b._rebuild()));
  const stop = () => {
    if (audio) {
      audio.pause();
      audio = null;
    }
    playing = null;
    refresh();
    window.dispatchEvent(new CustomEvent('ld:voice', { detail: { on: false } }));
  };
  onOtherPlay('ld-species', () => {
    if (audio) stop();
  });
  const toggle = (key) => {
    if (playing === key) {
      stop();
      return;
    }
    stop();
    const s = sounds[key];
    audio = new Audio('audio/' + s.file);
    route(audio, 0.85);
    audio.loop = (s.durS || 99) < 12;
    playing = key;
    audio.addEventListener('ended', stop);
    announcePlay('ld-species');
    window.dispatchEvent(new CustomEvent('ld:voice', { detail: { on: true } }));
    audio.play().catch(stop);
    refresh();
  };
  const soundBtn = (key, sub) => {
    const s = sounds[key],
      mk = () => {
        const on = playing === key,
          b = h(
            'button',
            { class: 'kp-b ' + (on ? 'kp-b-fill' : 'kp-b-tint') + ' ld-snd', type: 'button', 'aria-pressed': on ? 'true' : 'false' },
            icon(on ? 'stop' : 'play'),
            t(on ? 'ld.soundStop' : sub ? 'ld.soundSub' : 'ld.sound')
          );
        b._rebuild = mk;
        b.addEventListener('click', () => toggle(key));
        return b;
      };
    return mk();
  };
  const note = (k, v) => h('section', { class: 'kp-grp' }, h('h3', { class: 'kp-grp-t' }, t(k)), h('p', { class: 'ld-line' }, v));
  const record = (sp) => {
    const k = sp.kyLuc;
    if (!k) return null;
    return h(
      'section',
      { class: 'kp-grp' },
      h('h3', { class: 'kp-grp-t' }, t('ld.record')),
      h(
        'div',
        { class: 'ld-rec' },
        h('b', null, tr(k.value || k)),
        k.year ? h('small', null, t('ld.recordYear', { y: k.year })) : null,
        h(
          'ul',
          { class: 'kp-srcs' },
          (k.sources || []).map(sourceLabel).map((s) => h('li', null, s.url ? h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title) : s.title))
        )
      )
    );
  };
  return {
    stop,
    ambientFiles: () => ambient,
    has: (sp) => !!soundKey(sp),
    // cho phim: chỉ đưa tiếng thật đúng loài vào phim (tiếng minh hoạ vẫn nghe được trong thẻ, có ghi rõ)
    film: {
      has: (sp) => !!sounds[sp.id] && !SUB.test((sounds[sp.id].note?.vi || '') + (sounds[sp.id].note?.en || '')),
      sounding: () => !!playing,
      toggle: (sp) => toggle(sp.id),
      stop,
      setFilmCredits() {}
    },
    afterTiles(sp) {
      const L = lenM(sp),
        mx = Math.max(L, PERSON_M),
        name = tr(sp.name),
        id = sceneModels(sp).main,
        m = id ? store.meta[id] : null,
        mnote = !m ? null : LIVE[sp.id] ? m.note : sp.modelNote,
        key = soundKey(sp),
        snd = key ? sounds[key] : null;
      const row = (label, v, cls) =>
        h(
          'div',
          { class: 'ld-cmp-row' },
          h('span', { class: 'ld-cmp-l' }, label),
          h('span', { class: 'ld-cmp-bar' }, h('i', { class: cls, style: `width:${Math.max(2, (v / mx) * 100)}%` })),
          h('span', { class: 'ld-cmp-v' }, fmtLen(v))
        );
      const estTxt = sp.fossil ? t('ld.fossilIllustr') : sp.depth?.est ? t('ld.depthEst') : t('ld.depthSourced'),
        dnote = sp.depth?.note && S.lang === 'vi' ? ' ' + sp.depth.note : '';
      return [
        !sceneModels(sp).main ? photoFigure(photos[sp.id], name) : null,
        h('p', { class: 'ld-act' }, `${t('ld.actL')}: ${t('ld.act.' + sp.active)} · ${t('ld.zone')}: ${zoneName(sp.zone)}`),
        h('p', { class: 'ld-act' }, estTxt + dnote + (sp.size?.note && S.lang === 'vi' ? ' · ' + sp.size.note : '')),
        h(
          'section',
          { class: 'kp-grp ld-cmp', role: 'img', 'aria-label': t('ld.cmpAlt', { name, len: fmtLen(L) }) },
          h('h3', { class: 'kp-grp-t' }, t('ld.compare')),
          row(t('ld.person'), PERSON_M, 'ld-person'),
          row(name, L, 'ld-sp')
        ),
        narr?.has('sp-' + sp.id) ? h('div', { class: 'ld-snd-wrap' }, narr.button('sp-' + sp.id)) : null,
        sp.adapt ? note('ld.adapt', tr(sp.adapt)) : null,
        sp.relative ? note('ld.relative', tr(sp.relative)) : null,
        sp.nest ? h('button', { class: 'kp-b kp-b-tint ld-nestbtn', type: 'button', onclick: () => onNest(sp) }, icon('pin'), t('ld.seeNest')) : null,
        record(sp),
        mnote ? h('p', { class: 'ld-model-line' }, tr(mnote)) : !m ? h('p', { class: 'ld-model-line' }, t('ld.noModel')) : null,
        snd
          ? h(
              'div',
              { class: 'ld-snd-wrap' },
              soundBtn(key, key !== sp.id || SUB.test((snd.note?.vi || '') + (snd.note?.en || ''))),
              h('p', { class: 'ld-snd-note' }, tr(snd.note || ''))
            )
          : null
      ].filter(Boolean);
    },
    afterSources(sp) {
      const ids = sceneModels(sp),
        key = soundKey(sp),
        s = key ? sounds[key] : null,
        items = [];
      // đúng mô hình đang hiện trong cảnh (kể cả bản sống trong cảnh Dựng lại)
      for (const id of [ids.main, ids.era]) if (id && store.meta[id]) items.push(credit(store.meta[id], t('ld.model3d')));
      if (s && s.sourceUrl) items.push(credit(s, t('ld.audio')));
      if (photos[sp.id]) items.push(photoCredit(photos[sp.id]));
      return items.length ? [h('section', { class: 'kp-grp' }, h('h3', { class: 'kp-grp-t' }, t('ld.credits')), h('ul', { class: 'kp-srcs' }, items))] : [];
    }
  };
}
