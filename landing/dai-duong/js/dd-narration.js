// Lời kể (mp3 vi/en, giọng mặc định): intro, zone-<id>, sp-<id>, kid-* cho chế độ bé. Phát qua dd-audio (GainNode) + vt:media-play (dừng tiếng khác).
// Trong thẻ chỉ phát khi bấm nút; phim từng loài (js/cine) gọi play() ngay trong cử chỉ mở phim. Lần đầu bấm nút lời kể thì kể lời mở đầu (intro) trước rồi tới mục được bấm.
import { h, icon } from '../../kham-pha/engine/js/kp-dom.js';
import { S, t } from '../../kham-pha/engine/js/kp-state.js';
import { announcePlay, onOtherPlay } from '../../kham-pha/engine/js/kp-bus.js';
import { route } from './dd-audio.js';
import { audioPrep, audioList } from './dd-audio-url.js';
import { registerVoice, playList, makePreview } from '../../kham-pha/engine/js/kp-voice.js';
import { GIONG, dangChon, onDoi, giongUrl } from '../../giong-ke/giong-ke.js';

export const ZONE_KEY = { sunlit: 'sang', twilight: 'chang-vang', midnight: 'nua-dem', abyss: 'vuc-tham', hadal: 'ranh' };
const SEEN = 'dd-narr-intro';
export function createNarration() {
  const items = { vi: {}, en: {} }; let audio = null, queue = [], cur = '', primed = null;
  const timing = {}; // thư mục mp3 → manifest mốc câu {id: {d, m, p}}
  const load = Promise.all(['vi', 'en'].map((l) => fetch(`data/narration-${l}.json`).then((r) => r.json()).then((d) => { for (const i of d.items) items[l][i.id] = i; }).catch(() => {}))).then(audioPrep).then(loadTiming);
  // manifest mốc câu nằm cạnh mp3 của mỗi giọng (audio/<lang>/, audio/ke/<lang>/): nạp cả hai để đổi giọng là có mốc ngay
  const dirOf = (file, giong) => giongUrl(file, giong).replace(/[^/]*$/, '');
  function loadTiming() {
    const dirs = new Set(Object.values(items).flatMap((l) => Object.values(l).flatMap((i) => GIONG.map((g) => dirOf(i.file, g)))));
    return Promise.all([...dirs].map((d) => fetch(d + 'manifest.json').then((r) => (r.ok ? r.json() : {})).then((m) => { timing[d] = m; }).catch(() => {})));
  }
  const item = (id) => items[S.lang]?.[id] || items.vi[id];
  const sync = () => document.querySelectorAll('.dd-narr').forEach((b) => { const on = b.dataset.id === cur;
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.replaceChildren(icon(on ? 'stop' : 'play'), t(on ? 'dd.narrStop' : 'dd.narr')); });
  let heard = '';   // giọng đang phát thật (có thể đã lùi sang giọng kia vì thiếu tệp)
  let settle = null;   // bị dừng trước khi có tiếng thì promise của play() trả false
  function stop() {
    heard = ''; now = ''; settle?.(false); settle = null;
    if (audio) { audio.pause(); audio.removeAttribute('src'); audio = null; }
    queue = []; cur = ''; sync(); window.dispatchEvent(new CustomEvent('dd:voice', { detail: { on: false } }));
  }
  onOtherPlay('dd-voice', () => { if (audio) stop(); });
  // mp3 trên R2 (khác gốc) phải xin CORS, nếu không GainNode phát ra im lặng
  const make = (url) => { const a = new Audio(); if (/^https?:/.test(url) && !url.startsWith(location.origin)) a.crossOrigin = 'anonymous'; a.src = url; return a; };
  let now = '';   // mục đang đọc trong hàng đợi (để đổi giọng thì đọc lại từ mục này)
  // iOS: mở khoá thẻ audio (và AudioContext qua route) NGAY trong cử chỉ bấm, phát thật sau khi tiêu đề tan
  function prime(id) {
    if (!item(id)) return;
    const file = item(id).file, url = audioList(file)[0].url;
    if (primed?.url === url) return;
    const a = make(url), mine = { url, a };
    route(a, 1); a.muted = true; primed = mine;
    a.play()?.then(() => { if (primed === mine) { a.pause(); a.currentTime = 0; } }, () => {});
  }
  // ids = các mục kể liên tiếp; nút hiện "đang kể" theo id cuối (mục được bấm). Trả về Promise<boolean>: trình duyệt có cho phát không.
  function play(ids, pressed) {
    stop(); queue = ids.filter(item); if (!queue.length) return Promise.resolve(false); cur = pressed;
    let started = Promise.resolve(false);
    const next = () => {
      const id = queue.shift(); if (!id) { stop(); return; }
      now = id; heard = '';
      const list = audioList(item(id).file), ready = primed && primed.url === list[0].url && !primed.a.error ? primed.a : null;
      // một thẻ audio cho cả hàng đợi (iOS đã mở khoá trong cử chỉ bấm)
      const a = ready || audio || new Audio();
      if (ready) { primed = null; if (audio && audio !== a) audio.pause(); a.pause(); a.muted = false; a.currentTime = 0; }
      if (!ready && !audio) route(a, 1);   // thẻ đã mở khoá thì đã nối từ prime()
      audio = a;
      a.onended = () => { if (audio === a && now === id) next(); };
      announcePlay('dd-voice'); window.dispatchEvent(new CustomEvent('dd:voice', { detail: { on: true } }));
      let done = null; const first = new Promise((res) => { done = res; settle = res; });
      playList(a, list, { alive: () => audio === a && now === id, ok: (g) => { heard = g; done(true); },
        hong: () => { stop(); done(false); }, chan: () => { stop(); done(false); } });
      started = first;
    };
    sync(); next();
    return started;
  }
  // đổi giọng khi đang kể: đọc lại mục đó bằng giọng mới
  onDoi(() => { if (audio && now) play([now, ...queue], cur); });
  const kidId = (id) => (S.kid && item('kid-' + id) ? 'kid-' + id : id);
  registerVoice(makePreview((giong) => (item('intro') ? audioList(item('intro').file, { giong, chiGiong: true }) : []), route, stop));
  function press(id) {
    if (cur === id) { stop(); return; }
    const want = kidId(id), seen = (() => { try { return localStorage.getItem(SEEN); } catch (e) { return '1'; } })();
    const ids = []; if (!seen) { ids.push(kidId('intro')); try { localStorage.setItem(SEEN, '1'); } catch (e) { /* bỏ qua */ } }
    ids.push(want); play(ids, id);
  }
  return {
    ready: load, stop, item: (lang, id) => items[lang]?.[id], has: (id) => !!item(id) && !!item(kidId(id)), text: (id) => item(kidId(id))?.text || '',
    stopIf: (prefix) => { if (cur.startsWith(prefix)) stop(); },
    textIn: (lang, id) => items[lang]?.[kidId(id)]?.text || '',
    // mốc câu của đúng tệp đang phát ở ngôn ngữ hiện tại (null nếu chưa đo)
    marks(id) {
      const it = item(kidId(id)); if (!it) return null;
      // giọng đang phát; chưa phát thì giọng sẽ phát (giọng chọn, thiếu clip thì giọng kia)
      const first = heard || dangChon(), of = (g) => timing[dirOf(it.file, g)]?.[it.id];
      return of(first) || (heard ? null : GIONG.map(of).find(Boolean)) || null;
    },
    prime: (id) => prime(kidId(id)),
    // phim từng loài: phát thẳng mục được chọn (không chèn lời mở đầu), đọc tiến độ để khớp phụ đề
    play: (id) => play([kidId(id)], id),
    playing: (id) => cur === id && !!audio,
    talking: () => !!audio,   // đang đọc bất kỳ mục nào
    progress: () => (audio && audio.duration > 0 ? { t: audio.currentTime, d: audio.duration } : null),
    button(id) { const b = h('button', { class: 'kp-b kp-b-tint dd-narr', type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => press(id) }, icon('play'), t('dd.narr'));
      queueMicrotask(sync); return b; }
  };
}
