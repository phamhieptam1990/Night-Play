// Lời kể (mp3 vi/en): intro, zone-<id> (5 tầng), area-<khu>, fly, sp-<id>, kid-* cho chế độ bé. Phát qua ld-audio (GainNode) + vt:media-play (dừng tiếng khác).
// Không tự phát: chỉ phát khi bấm nút. Lần đầu bấm nút lời kể thì kể lời mở đầu (intro) trước. Tắt "Âm thanh" trong Cài đặt thì ẩn nút và dừng lời kể.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { S, t } from '../../kham-pha/engine/js/kp-state.js';
import { announcePlay, onOtherPlay } from '../../kham-pha/engine/js/kp-bus.js';
import { route } from './ld-audio.js';
import { audioPrep, audioUrl, audioFallback } from './ld-audio-url.js';

const SEEN = 'ld-narr-intro';
export function createNarration() {
  const items = { vi: {}, en: {} };
  let audio = null,
    queue = [],
    cur = '';
  const load = Promise.all(
    ['vi', 'en'].map((l) =>
      fetch(`data/narration-${l}.json`)
        .then((r) => r.json())
        .then((d) => {
          for (const i of d.items) items[l][i.id] = i;
        })
        .catch(() => {})
    )
  ).then(audioPrep);
  const item = (id) => items[S.lang]?.[id] || items.vi[id];
  const sync = () =>
    document.querySelectorAll('.ld-narr').forEach((b) => {
      const on = b.dataset.id === cur;
      b.hidden = S.sound === false;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('kp-b-fill', on);
      b.classList.toggle('kp-b-tint', !on);
      b.replaceChildren(icon(on ? 'stop' : 'play'), t(on ? 'ld.narrStop' : 'ld.narr'));
    });
  function stop() {
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio = null;
    }
    queue = [];
    cur = '';
    sync();
    window.dispatchEvent(new CustomEvent('ld:voice', { detail: { on: false } }));
  }
  onOtherPlay('ld-voice', () => {
    if (audio) stop();
  });
  addEventListener('kp:settings', () => {
    if (S.sound === false && audio) stop();
    else sync();
  });
  // ids = các mục kể liên tiếp; nút hiện "đang kể" theo id được bấm
  function play(ids, pressed) {
    stop();
    queue = ids.filter(item);
    if (!queue.length) return;
    cur = pressed;
    const next = () => {
      const id = queue.shift();
      if (!id) {
        stop();
        return;
      }
      const file = item(id).file,
        a = new Audio(audioUrl(file));
      audio = a;
      route(a, 1);
      let retried = false;
      a.addEventListener('error', () => {
        if (audio !== a) return;
        if (!retried && audioUrl(file) !== audioFallback(file)) {
          retried = true;
          a.src = audioFallback(file);
          a.play().catch(stop);
        } else stop();
      });
      a.addEventListener('ended', () => {
        if (audio === a) next();
      });
      announcePlay('ld-voice');
      window.dispatchEvent(new CustomEvent('ld:voice', { detail: { on: true } }));
      a.play().catch(stop);
    };
    sync();
    next();
  }
  const kidId = (id) => (S.kid && item('kid-' + id) ? 'kid-' + id : id);
  function press(id) {
    if (cur === id) {
      stop();
      return;
    }
    const seen = (() => {
      try {
        return localStorage.getItem(SEEN);
      } catch (e) {
        return '1';
      }
    })();
    const ids = [];
    if (!seen) {
      ids.push(kidId('intro'));
      try {
        localStorage.setItem(SEEN, '1');
      } catch (e) {
        /* bỏ qua */
      }
    }
    ids.push(kidId(id));
    play(ids, id);
  }
  return {
    ready: load,
    stop,
    has: (id) => !!item(id),
    text: (id) => item(kidId(id))?.text || '',
    stopIf: (prefix) => {
      if (cur.startsWith(prefix)) stop();
    },
    button(id) {
      const b = h(
        'button',
        { class: 'kp-b kp-b-tint ld-narr', type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => press(id) },
        icon('play'),
        t('ld.narr')
      );
      queueMicrotask(sync);
      return b;
    }
  };
}
