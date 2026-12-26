// Phần riêng Bầu Trời trong thẻ loài: giờ hoạt động + tầng, so sánh sải cánh với người (1,7 m), tốc độ, kỷ lục (năm, nguồn, "chưa thống nhất"), di cư, "Mô hình minh hoạ",
// nút nghe tiếng (chỉ khi audio/sounds.json có loài đó), ghi công mô hình CC BY.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { S, t, tr } from '../../kham-pha/engine/js/kp-state.js';
import { announcePlay, onOtherPlay } from '../../kham-pha/engine/js/kp-bus.js';
import { sourceLabel } from '../../kham-pha/engine/fauna/kp-species.js';
import { route } from './bt-audio.js';
import { wingM, modelId, PERSON_M } from './bt-data.js';
import { zoneAt } from './bt-zones.js';

const num = (n, d = 1) => n.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: d });
const fmtLen = (m) => (m < 1 ? num(m * 100) + ' cm' : num(m) + ' m');
const credit = (m, label) => h('li', null, h('b', null, label + ': '), `“${m.title}” — ${m.author}, ${m.license}. `, h('a', { href: m.sourceUrl, target: '_blank', rel: 'noopener' }, t('bt.source')));
const srcList = (arr) => h('ul', { class: 'kp-srcs' }, (arr || []).map(sourceLabel).map((s) => h('li', null, s.url ? h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title) : s.title)));
// loài trong species.json dùng tiếng của loài họ hàng (id trong sounds.json khác id loài)
const ALIAS = { 'choat-moi-thang-duoi-van': 'choat', 'choat-lon-mo-vang': 'choat', 'ken-ken-griffon': 'ken-ken-ruppell', 'doi-la-mui-lon': 'doi-muoi', 'doi-duoi-tu-do': 'doi-muoi',
  'ong-mat-chau-a': 'ong-mat' };
const soundKey = (sp) => sp.sound || ALIAS[sp.id] || sp.id;
export async function createCardExtras(store, narr, zoneName) {
  let sounds = {};
  try { for (const s of await (await fetch('audio/sounds.json')).json()) sounds[s.speciesId] = s; } catch (e) { sounds = {}; }
  let audio = null, playing = null, film = null;
  const refresh = () => document.querySelectorAll('.bt-snd').forEach((b) => b.replaceWith(b._rebuild()));
  const stop = () => { if (audio) { audio.pause(); audio = null; } playing = null; refresh(); window.dispatchEvent(new CustomEvent('bt:voice', { detail: { on: false } })); };
  onOtherPlay('bt-species', () => { if (audio) stop(); });
  const isSub = (sp, key) => key !== sp.id || /thay thế|minh hoạ|hạ tần|substitut|illustrat/i.test((sounds[key].note?.vi || '') + (sounds[key].note?.en || ''));
  const soundBtn = (key, sub) => {
    const s = sounds[key], mk = () => {
      const on = playing === key, b = h('button', { class: 'kp-b ' + (on ? 'kp-b-fill' : 'kp-b-tint') + ' bt-snd', type: 'button', 'aria-pressed': on ? 'true' : 'false' },
        icon(on ? 'stop' : 'play'), t(on ? 'bt.soundStop' : sub ? 'bt.soundSub' : 'bt.sound'));
      b._rebuild = mk;
      b.addEventListener('click', () => { if (playing === key) stop(); else play(key); });
      return b;
    };
    return mk();
  };
  const record = (sp) => {
    const k = sp.kyLuc; if (!k) return null; const yr = k.year ? t('bt.recordYear', { y: k.year }) : k.yearNote || '';
    return h('section', { class: 'kp-grp', 'data-rec': '1' }, h('h3', { class: 'kp-grp-t' }, t('bt.record')),
      h('div', { class: 'bt-rec' }, h('b', null, S.lang === 'vi' ? k.value : k.en, k.disputed ? h('span', { class: 'bt-dis' }, t('bt.recordDisputed')) : null), yr ? h('small', null, yr) : null,
        k.note && S.lang === 'vi' ? h('small', null, k.note) : null, srcList(k.sources)));
  };
  const migration = (sp) => {
    const m = sp.migration; if (!m) return null;
    return h('section', { class: 'kp-grp' }, h('h3', { class: 'kp-grp-t' }, t('bt.migration')), h('div', { class: 'bt-rec' }, h('b', null, tr(m.route)),
      h('small', null, `${t('bt.migKm')}: ${m.km ? num(m.km, 0) + ' km' : ''}${m.kmNote ? (m.km ? ' · ' : '') + tr(m.kmNote) : ''}`), srcList(m.sources)));
  };
  const play = (key) => { const s = sounds[key]; stop(); audio = new Audio('audio/' + s.file); route(audio, 0.85); audio.loop = (s.durS || 99) < 12; playing = key;
    audio.addEventListener('ended', stop); announcePlay('bt-species'); window.dispatchEvent(new CustomEvent('bt:voice', { detail: { on: true } })); audio.play().catch(stop); refresh(); };
  return {
    stop, has: (sp) => !!sounds[soundKey(sp)],
    // phim: nút "Tiếng thật" (chỉ tiếng đúng loài) và ghi công mô hình/ảnh của phim
    real: (sp) => !!sounds[soundKey(sp)] && !isSub(sp, soundKey(sp)), sounding: () => !!playing,
    toggle(sp) { if (playing) stop(); else play(soundKey(sp)); },
    setFilmCredits(list) { film = list; },
    afterTiles(sp) {
      const L = wingM(sp), mx = Math.max(L, PERSON_M), name = tr(sp.name), id = modelId(sp), m = id ? store.meta[id] : null, snd = sounds[soundKey(sp)];
      const row = (label, v, cls) => h('div', { class: 'bt-cmp-row' }, h('span', { class: 'bt-cmp-l' }, label), h('span', { class: 'bt-cmp-bar' }, h('i', { class: cls,
        style: `width:${Math.max(2, (v / mx) * 100)}%` })),
        h('span', { class: 'bt-cmp-v' }, fmtLen(v)));
      return [
        h('p', { class: 'bt-act' }, `${t('bt.act')}: ${t('bt.act' + sp.active)} · ${t('bt.zone')}: ${zoneName(zoneAt(sp.altitude.min).id)}${sp.speed ? ' · ' + t('bt.kmh', { n: sp.speed }) : ''}`),
        h('section', { class: 'kp-grp bt-cmp', role: 'img', 'aria-label': t('bt.cmpAlt', { name, len: fmtLen(L) }) }, h('h3', { class: 'kp-grp-t' }, t('bt.compare')),
          row(t('bt.person'), PERSON_M, 'bt-person'), row(name, L, 'bt-sp')),
        narr?.has('sp-' + sp.id) ? h('div', { class: 'bt-snd-wrap' }, narr.button('sp-' + sp.id)) : null,
        record(sp), migration(sp),
        sp.modelNote ? h('p', { class: 'bt-model-line' }, tr(sp.modelNote)) : (!m ? h('p', { class: 'bt-model-line' }, t('bt.noModel')) : null),
        sp.gliderNote ? h('p', { class: 'bt-act' }, tr(sp.gliderNote)) : null,
        snd ? h('div', { class: 'bt-snd-wrap' }, soundBtn(soundKey(sp), isSub(sp, soundKey(sp))), h('p', { class: 'bt-snd-note' }, tr(snd.note || ''))) : null
      ].filter(Boolean);
    },
    afterSources(sp) {
      const id = modelId(sp), m = id ? store.meta[id] : null, s = sounds[soundKey(sp)], items = [];
      const own = film?.(sp) || [];
      if (own.length) items.push(...own.map((x) => credit(x, t(x.label)))); else if (m) items.push(credit(m, t('bt.model3d')));
      if (m?.reference) items.push(credit(m.reference, t('bt.refPhoto')));
      if (s && s.sourceUrl) items.push(credit(s, t('bt.audio')));
      return items.length ? [h('section', { class: 'kp-grp' }, h('h3', { class: 'kp-grp-t' }, t('bt.credits')), h('ul', { class: 'kp-srcs' }, items))] : [];
    },
    ambientFile: () => sounds['nen-gio-tren-cao']?.file || null
  };
}
