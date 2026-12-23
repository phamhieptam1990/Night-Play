// Lời kể (mp3 vi/en, giọng mặc định): intro, zone-<id> (5 tầng), night, area-<khu>, sp-<id>, kid-* cho chế độ bé. Phát qua rx-audio (GainNode) + vt:media-play (dừng tiếng khác).
// Không tự phát: chỉ phát khi bấm nút. Lần đầu bấm nút lời kể thì kể lời mở đầu (intro) trước rồi tới mục được bấm.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { S, t } from '../../kham-pha/engine/js/kp-state.js';
import { announcePlay, onOtherPlay } from '../../kham-pha/engine/js/kp-bus.js';
import { route } from './rx-audio.js';
import { audioPrep, audioUrl, audioFallback } from './rx-audio-url.js';

const SEEN = 'rx-narr-intro';
export function createNarration() {
  const items = { vi: {}, en: {} }; let audio = null, queue = [], cur = '';
  const load = Promise.all(['vi', 'en'].map((l) => fetch(`data/narration-${l}.json`).then((r) => r.json()).then((d) => {
    for (const i of d.items) items[l][i.id] = i;
  }).catch(() => {}))).then(audioPrep);
  const item = (id) => items[S.lang]?.[id] || items.vi[id];
  const sync = () => document.querySelectorAll('.rx-narr').forEach((b) => { const on = b.dataset.id === cur;
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.replaceChildren(icon(on ? 'stop' : 'play'), t(on ? 'rx.narrStop' : 'rx.narr')); });
  function stop() {
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio = null; }
    queue = []; cur = ''; sync(); window.dispatchEvent(new CustomEvent('rx:voice', { detail: { on: false } }));
  }
  onOtherPlay('rx-voice', () => { if (audio) stop(); });
  // ids = các mục kể liên tiếp; nút hiện "đang kể" theo id cuối (mục được bấm)
  function play(ids, pressed) {
    stop(); queue = ids.filter(item); if (!queue.length) return; cur = pressed;
    const next = () => {
      const id = queue.shift(); if (!id) { stop(); return; }
      const file = item(id).file, a = new Audio(audioUrl(file)); audio = a; route(a, 1);
      let retried = false;
      a.addEventListener('error', () => { if (audio !== a) return; if (!retried && audioUrl(file) !== audioFallback(file)) {
        retried = true; a.src = audioFallback(file); a.play().catch(stop); } else stop(); });
      a.addEventListener('ended', () => { if (audio === a) next(); });
      announcePlay('rx-voice'); window.dispatchEvent(new CustomEvent('rx:voice', { detail: { on: true } })); a.play().catch(stop);
    };
    sync(); next();
  }
  const kidId = (id) => (S.kid && item('kid-' + id) ? 'kid-' + id : id);
  function press(id) {
    if (cur === id) { stop(); return; }
    const want = kidId(id), seen = (() => { try { return localStorage.getItem(SEEN); } catch (e) { return '1'; } })();
    const ids = []; if (!seen) { ids.push(kidId('intro')); try { localStorage.setItem(SEEN, '1'); } catch (e) { /* bỏ qua */ } }
    ids.push(want); play(ids, id);
  }
  return {
    ready: load, stop, has: (id) => !!item(id) && !!item(kidId(id)), text: (id) => item(kidId(id))?.text || '',
    // phát một mục MỘT lần duy nhất (vd lời kể đêm); chỉ gọi từ một cử chỉ của người dùng (iOS không cho phát tự động)
    once(id) { const k = 'rx-narr-' + id; try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) { return; } if (item(kidId(id))) play([kidId(id)], id); },
    stopIf: (prefix) => { if (cur.startsWith(prefix)) stop(); },
    button(id) { const b = h('button', { class: 'kp-b kp-b-tint rx-narr', type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => press(id) }, icon('play'), t('rx.narr'));
      queueMicrotask(sync); return b; }
  };
}
