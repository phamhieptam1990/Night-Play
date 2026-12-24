// Lời kể (mp3 vi/en, giọng mặc định): intro, zone-<id>, sp-<id>, kid-* cho chế độ bé. Phát qua dd-audio (GainNode) + vt:media-play (dừng tiếng khác).
// Trong thẻ chỉ phát khi bấm nút; phim từng loài (js/cine) gọi play() ngay trong cử chỉ mở phim. Lần đầu bấm nút lời kể thì kể lời mở đầu (intro) trước rồi tới mục được bấm.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { S, t } from '../../kham-pha/engine/js/kp-state.js';
import { announcePlay, onOtherPlay } from '../../kham-pha/engine/js/kp-bus.js';
import { route } from './dd-audio.js';
import { audioPrep, audioUrl, audioFallback } from './dd-audio-url.js';

export const ZONE_KEY = { sunlit: 'sang', twilight: 'chang-vang', midnight: 'nua-dem', abyss: 'vuc-tham', hadal: 'ranh' };
const SEEN = 'dd-narr-intro';
export function createNarration() {
  const items = { vi: {}, en: {} }; let audio = null, queue = [], cur = '', primed = null;
  const timing = {}; // thư mục mp3 → manifest mốc câu {id: {d, m, p}}
  const load = Promise.all(['vi', 'en'].map((l) => fetch(`data/narration-${l}.json`).then((r) => r.json()).then((d) => { for (const i of d.items) items[l][i.id] = i; }).catch(() => {}))).then(audioPrep).then(loadTiming);
  // manifest nằm cạnh mp3 của giọng đang dùng (audio/<lang>/ hay audio/ke/<lang>/ sau này)
  function loadTiming() {
    const dirs = new Set(Object.values(items).flatMap((l) => Object.values(l).map((i) => i.file.replace(/[^/]*$/, ''))));
    return Promise.all([...dirs].map((d) => fetch(d + 'manifest.json').then((r) => (r.ok ? r.json() : {})).then((m) => { timing[d] = m; }).catch(() => {})));
  }
  const item = (id) => items[S.lang]?.[id] || items.vi[id];
  const sync = () => document.querySelectorAll('.dd-narr').forEach((b) => { const on = b.dataset.id === cur;
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.replaceChildren(icon(on ? 'stop' : 'play'), t(on ? 'dd.narrStop' : 'dd.narr')); });
  function stop() {
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio = null; }
    queue = []; cur = ''; sync(); window.dispatchEvent(new CustomEvent('dd:voice', { detail: { on: false } }));
  }
  onOtherPlay('dd-voice', () => { if (audio) stop(); });
  // mp3 trên R2 (khác gốc) phải xin CORS, nếu không GainNode phát ra im lặng
  const make = (url) => { const a = new Audio(); if (/^https?:/.test(url) && !url.startsWith(location.origin)) a.crossOrigin = 'anonymous'; a.src = url; return a; };
  // iOS: mở khoá thẻ audio (và AudioContext qua route) NGAY trong cử chỉ bấm, phát thật sau khi tiêu đề tan
  function prime(id) {
    if (!item(id) || primed?.file === item(id).file) return;
    const file = item(id).file, a = make(audioUrl(file)), mine = { file, a };
    route(a, 1); a.muted = true; primed = mine;
    a.play()?.then(() => { if (primed === mine) { a.pause(); a.currentTime = 0; } }, () => {});
  }
  // ids = các mục kể liên tiếp; nút hiện "đang kể" theo id cuối (mục được bấm). Trả về Promise<boolean>: trình duyệt có cho phát không.
  function play(ids, pressed) {
    stop(); queue = ids.filter(item); if (!queue.length) return Promise.resolve(false); cur = pressed;
    let started = Promise.resolve(false);
    const next = () => {
      const id = queue.shift(); if (!id) { stop(); return; }
      const file = item(id).file, ready = primed && primed.file === file && !primed.a.error ? primed.a : null;
      const a = ready || make(audioUrl(file)); audio = a;
      if (ready) { primed = null; a.pause(); a.muted = false; a.currentTime = 0; } else route(a, 1);
      let retried = false;
      a.addEventListener('error', () => { if (audio !== a) return; if (!retried && audioUrl(file) !== audioFallback(file)) { retried = true; a.src = audioFallback(file); a.play().catch(stop); } else stop(); });
      a.addEventListener('ended', () => { if (audio === a) next(); });
      announcePlay('dd-voice'); window.dispatchEvent(new CustomEvent('dd:voice', { detail: { on: true } }));
      started = a.play().then(() => true, () => { if (audio === a) stop(); return false; });
    };
    sync(); next();
    return started;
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
    stopIf: (prefix) => { if (cur.startsWith(prefix)) stop(); },
    textIn: (lang, id) => items[lang]?.[kidId(id)]?.text || '',
    // mốc câu của đúng tệp đang phát ở ngôn ngữ hiện tại (null nếu chưa đo)
    marks(id) { const it = item(kidId(id)); return (it && timing[it.file.replace(/[^/]*$/, '')]?.[it.id]) || null; },
    prime: (id) => prime(kidId(id)),
    // phim từng loài: phát thẳng mục được chọn (không chèn lời mở đầu), đọc tiến độ để khớp phụ đề
    play: (id) => play([kidId(id)], id),
    playing: (id) => cur === id && !!audio,
    progress: () => (audio && audio.duration > 0 ? { t: audio.currentTime, d: audio.duration } : null),
    button(id) { const b = h('button', { class: 'kp-b kp-b-tint dd-narr', type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => press(id) }, icon('play'), t('dd.narr'));
      queueMicrotask(sync); return b; }
  };
}
