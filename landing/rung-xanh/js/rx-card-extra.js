// Phần riêng của Rừng Xanh trong thẻ loài: giờ hoạt động + tầng, so sánh với người, dòng "Mô hình minh hoạ", nút tiếng thật/tiếng minh hoạ (sounds.json, qua vt:media-play), ghi công CC BY.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { S, t, tr } from '../../kham-pha/engine/js/kp-state.js';
import { announcePlay, onOtherPlay } from '../../kham-pha/engine/js/kp-bus.js';
import { route } from './rx-audio.js';
import { aliasOf, lengthM, PERSON_M } from './rx-alias.js';
import { layerOf } from './rx-layers.js';
import { loadPhotos, photoFigure, photoCredit } from './rx-photos.js';

const fmtLen = (m) => { const f = (n) => n.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 1 }); return m < 1 ? f(m * 100) + ' cm' : f(m) + ' m'; };
const credit = (m, label) => h('li', null, h('b', null, label + ': '), `“${m.title}” — ${m.author}, ${m.license}${m.modified ? ' (' + t('rx.modified') + ')' : ''}. `,
  h('a', { href: m.sourceUrl, target: '_blank', rel: 'noopener' }, t('rx.source')));
export async function createCardExtras(store, narr) {
  let sounds = {};
  try { for (const s of await (await fetch('audio/sounds.json')).json()) sounds[s.speciesId] = s; } catch (e) { sounds = {}; }
  const photos = await loadPhotos();
  let audio = null, playing = null;
  const refresh = () => document.querySelectorAll('.rx-snd').forEach((b) => b.replaceWith(b._rebuild()));
  const stop = () => { if (audio) { audio.pause(); audio = null; } playing = null; refresh(); window.dispatchEvent(new CustomEvent('rx:voice', { detail: { on: false } })); };
  onOtherPlay('rx-species', () => { if (audio) stop(); });
  function toggle(key) {
    const s = sounds[key];
    if (playing === key || !s) { stop(); return; }
    stop(); audio = new Audio('audio/' + s.file); route(audio, 0.85); audio.loop = s.durS < 12; playing = key; audio.addEventListener('ended', stop);
    announcePlay('rx-species'); window.dispatchEvent(new CustomEvent('rx:voice', { detail: { on: true } }));
    audio.play().catch(stop); refresh();
  }
  function soundBtn(key, sub) {
    const s = sounds[key], mk = () => {
      const on = playing === key;
      const b = h('button', { class: 'kp-b ' + (on ? 'kp-b-fill' : 'kp-b-tint') + ' rx-snd', type: 'button', 'aria-pressed': on ? 'true' : 'false' },
        icon(on ? 'stop' : 'play'), t(on ? 'rx.soundStop' : sub ? 'rx.soundSub' : 'rx.sound'));
      b._rebuild = mk;
      b.addEventListener('click', () => toggle(key));
      return b;
    };
    return mk();
  }
  const modelLine = (sp, id, m) => {
    if (!m) return sp.id === 'dom-dom' ? h('p', { class: 'rx-model-line' }, t('rx.fallbackModel')) : h('p', { class: 'rx-model-line' }, t('rx.photoOnly'));
    if (m.built) return h('p', { class: 'rx-model-line' }, S.lang === 'en' ? m.noteEn : m.note);
    if (!/^(Xấp xỉ|Mô hình minh hoạ)/.test(m.note || '')) return null;
    const k = 'modelNote.' + id, txt = t(k) !== k ? t(k) : m.note.replace(/^[^:]*:\s*/, '');
    return h('p', { class: 'rx-model-line' }, t('rx.modelNote', { text: txt }));
  };
  return {
    stop, has: (sp) => !!sounds[aliasOf(sp).sound], sounding: () => !!playing, toggle: (sp) => toggle(aliasOf(sp).sound),
    afterTiles(sp) {
      const al = aliasOf(sp), m = store.meta[al.model], L = lengthM(sp, m), mx = Math.max(L, PERSON_M), name = tr(sp.name), snd = sounds[al.sound];
      const row = (label, v, cls) => h('div', { class: 'rx-cmp-row' }, h('span', { class: 'rx-cmp-l' }, label),
        h('span', { class: 'rx-cmp-bar' }, h('i', { class: cls, style: `width:${Math.max(2, (v / mx) * 100)}%` })), h('span', { class: 'rx-cmp-v' }, fmtLen(v)));
      const sub = al.substitute ? h('p', { class: 'rx-snd-note' }, t('rx.soundSubNote', { who: t('who.' + sp.id) })) : null;
      return [
        al.model ? null : photoFigure(photos[sp.id], name),
        h('p', { class: 'rx-act' }, `${t('rx.act')}: ${t('rx.act' + sp.active)} · ${t('rx.layer')}: ${layerOf(sp)}`),
        h('section', { class: 'kp-grp rx-cmp', role: 'img', 'aria-label': t('rx.cmpAlt', { name, len: fmtLen(L) }) }, h('h3', { class: 'kp-grp-t' }, t('rx.compare')),
          row(t('rx.person'), PERSON_M, 'rx-person'), row(name, L, 'rx-sp')),
        modelLine(sp, al.model, m),
        narr?.has('sp-' + sp.id) ? h('div', { class: 'rx-snd-wrap' }, narr.button('sp-' + sp.id)) : null,
        snd ? h('div', { class: 'rx-snd-wrap' }, soundBtn(al.sound, al.substitute), sub, al.substitute ? null : h('p', { class: 'rx-snd-note' }, tr(snd.note))) : null
      ];
    },
    afterSources(sp) {
      const al = aliasOf(sp), m = store.meta[al.model], s = sounds[al.sound], items = [];
      if (m) items.push(credit(m, t('rx.model3d')));
      if (m?.reference) items.push(credit(m.reference, t('rx.refPhoto')));
      else if (photos[sp.id]) items.push(photoCredit(photos[sp.id]));
      if (s) items.push(credit(s, t('rx.audio')));
      return items.length ? [h('section', { class: 'kp-grp' }, h('h3', { class: 'kp-grp-t' }, t('rx.credits')), h('ul', { class: 'kp-srcs' }, items))] : [];
    }
  };
}
