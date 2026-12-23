// Phần riêng của Đại Dương trong thẻ loài: thanh so sánh kích thước với thợ lặn, nút phát tiếng thật (sounds.json, qua vt:media-play), dòng ghi công CC BY.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { S, t, tr } from '../../kham-pha/engine/js/kp-state.js';
import { announcePlay, onOtherPlay } from '../../kham-pha/engine/js/kp-bus.js';
import { route } from './dd-audio.js';
import { aliasOf, lengthM, DIVER_M } from './dd-alias.js';

const fmtLen = (m) => { const f = (n) => n.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 1 }); return m < 1 ? f(m * 100) + ' cm' : f(m) + ' m'; };
const credit = (m, label, linkText) => h('li', null, h('b', null, label + ': '), `“${m.title}” — ${m.author}, ${m.license}. `, h('a', { href: m.sourceUrl, target: '_blank',
  rel: 'noopener' }, linkText || 'nguồn'));
export async function createCardExtras(store, narr) {
  let sounds = {};
  try { for (const s of await (await fetch('audio/sounds.json')).json()) sounds[s.speciesId] = s; } catch (e) { sounds = {}; }
  let audio = null, playing = null;
  const stop = () => { if (audio) { audio.pause(); audio = null; } playing = null; document.querySelectorAll('.dd-snd').forEach((b) => b.replaceWith(b._rebuild()));
    window.dispatchEvent(new CustomEvent('dd:voice', { detail: { on: false } })); };
  onOtherPlay('dd-species', () => { if (audio) stop(); });
  function soundBtn(id) {
    const s = sounds[id], mk = () => {
      const on = playing === id;
      const b = h('button', { class: 'kp-b ' + (on ? 'kp-b-fill' : 'kp-b-tint') + ' dd-snd', type: 'button',
        'aria-pressed': on ? 'true' : 'false' }, icon(on ? 'stop' : 'play'), t(on ? 'dd.soundStop' : 'dd.sound'));
      b._rebuild = mk;
      b.addEventListener('click', () => {
        if (playing === id) { stop(); return; }
        stop(); const src = 'audio/' + s.file; audio = new Audio(src); route(audio, 0.8); audio.loop = s.durS < 12; playing = id; audio.addEventListener('ended', stop);
        announcePlay('dd-species'); window.dispatchEvent(new CustomEvent('dd:voice', { detail: { on: true } }));
        audio.play().catch(stop); document.querySelectorAll('.dd-snd').forEach((x) => x.replaceWith(x._rebuild()));
      });
      return b;
    };
    return mk();
  }
  return {
    stop, has: (sp) => !!sounds[aliasOf(sp).sound],
    afterTiles(sp) {
      const al = aliasOf(sp), L = lengthM(sp, store.meta[al.model]), mx = Math.max(L, DIVER_M), name = tr(sp.name), snd = sounds[al.sound];
      const row = (label, v, cls) => h('div', { class: 'dd-cmp-row' }, h('span', { class: 'dd-cmp-l' }, label),
        h('span', { class: 'dd-cmp-bar' }, h('i', { class: cls, style: `width:${Math.max(2, (v / mx) * 100)}%` })),
        h('span', { class: 'dd-cmp-v' }, fmtLen(v)));
      return [
        h('section', { class: 'kp-grp dd-cmp', role: 'img', 'aria-label': t('dd.cmpAlt', { name, len: fmtLen(L) }) }, h('h3', { class: 'kp-grp-t' }, t('dd.compare')), row(t('dd.diver'),
          DIVER_M, 'dd-diver'), row(name, L, 'dd-sp')),
        narr?.has('sp-' + sp.id) ? h('div', { class: 'dd-snd-wrap' }, narr.button('sp-' + sp.id)) : null,
        snd ? h('div', { class: 'dd-snd-wrap' }, soundBtn(al.sound), h('p', { class: 'dd-snd-note' }, tr(snd.note))) : null
      ];
    },
    afterSources(sp) {
      const al = aliasOf(sp), m = store.meta[al.model], s = sounds[al.sound], items = [];
      if (m) items.push(credit(m, t('dd.model3d')));
      if (s) items.push(credit(s, t('dd.audio')));
      return items.length ? [h('section', { class: 'kp-grp' }, h('h3', { class: 'kp-grp-t' }, t('dd.credits')), m && sp.modelNote ? h('p', { class: 'dd-model-note' }, tr(sp.modelNote)) : null, h('ul', { class: 'kp-srcs' }, items))] : [];
    }
  };
}
