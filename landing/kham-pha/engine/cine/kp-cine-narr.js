// Bộ lời kể cho PHIM từng loài của khu dùng kp-narr (Rừng Xanh, Bầu Trời, Lòng Đất): đúng giao diện kp-cine-story cần
// (has, text, textIn, marks, prime, play → Promise, playing, progress, stopIf). Không tự hiện phụ đề (phim vẽ phụ đề riêng).
// Cùng dữ liệu data/narration-{vi,en}.json và manifest mốc câu cạnh mp3 của mỗi giọng. Phát qua GainNode + vt:media-play.
import { S } from '../js/kp-state.js';
import { announcePlay, onOtherPlay } from '../js/kp-bus.js';
import { playList } from '../js/kp-voice.js';
import { GIONG, dangChon, onDoi, giongUrl } from '../../../giong-ke/giong-ke.js';

// ns: tiền tố khu ('rx'…, sự kiện ns:voice để âm nền nhỏ lại); route = nối GainNode; audio = { audioPrep, audioList }
export function createFilmNarr({ ns, route, audio: src }) {
  const items = { vi: {}, en: {} }, timing = {}, key = ns + '-film-voice';
  let el = null, cur = '', primed = null, heard = '', settle = null;
  const dirOf = (file, giong) => giongUrl(file, giong).replace(/[^/]*$/, '');
  const load = Promise.all(['vi', 'en'].map((l) => fetch(`data/narration-${l}.json`).then((r) => r.json()).then((d) => {
    for (const i of d.items) items[l][i.id] = i;
  }).catch(() => {}))).then(src.audioPrep).then(() => {
    const dirs = new Set(Object.values(items).flatMap((l) => Object.values(l).flatMap((i) => GIONG.map((g) => dirOf(i.file, g)))));
    return Promise.all([...dirs].map((d) => fetch(d + 'manifest.json').then((r) => (r.ok ? r.json() : {})).then((m) => { timing[d] = m; }).catch(() => {})));
  });
  const item = (id) => items[S.lang]?.[id] || items.vi[id];
  const kidId = (id) => (S.kid && item('kid-' + id) ? 'kid-' + id : id);
  const voice = (on) => window.dispatchEvent(new CustomEvent(ns + ':voice', { detail: { on } }));
  function stop() {
    const was = cur; heard = ''; cur = ''; settle?.(false); settle = null;
    if (el) { el.pause(); el.removeAttribute('src'); el = null; }
    if (was) voice(false);
  }
  onOtherPlay(key, () => { if (el) stop(); });
  // mp3 trên R2 (khác gốc) phải xin CORS, nếu không GainNode phát ra im lặng
  const make = (url) => { const a = new Audio(); if (/^https?:/.test(url) && !url.startsWith(location.origin)) a.crossOrigin = 'anonymous'; a.src = url; return a; };
  // iOS: mở khoá thẻ audio NGAY trong cử chỉ bấm, phát thật sau khi tiêu đề tan
  function prime(raw) {
    const id = kidId(raw); if (!item(id)) return;
    const url = src.audioList(item(id).file)[0].url;
    if (primed?.url === url) return;
    const a = make(url), mine = { url, a };
    route(a, 1); a.muted = true; primed = mine;
    a.play()?.then(() => { if (primed === mine) { a.pause(); a.currentTime = 0; } }, () => {});
  }
  function play(raw) {
    stop(); const id = kidId(raw); if (!item(id)) return Promise.resolve(false);
    const list = src.audioList(item(id).file), ready = primed && primed.url === list[0].url && !primed.a.error ? primed.a : null;
    const a = ready || new Audio();
    if (ready) { primed = null; a.pause(); a.muted = false; a.currentTime = 0; } else route(a, 1);
    el = a; cur = raw;
    a.onended = () => { if (el === a) stop(); };
    announcePlay(key); voice(true);
    return new Promise((res) => {
      settle = res;
      playList(a, list, { alive: () => el === a, ok: (g) => { heard = g; res(true); }, hong: () => { stop(); res(false); }, chan: () => { stop(); res(false); } });
    });
  }
  onDoi(() => { if (cur) play(cur); });   // đổi giọng khi đang kể: đọc lại bằng giọng mới
  return {
    ready: load, stop, prime, play, has: (id) => !!item(id), text: (id) => item(kidId(id))?.text || '',
    textIn: (lang, id) => items[lang]?.[kidId(id)]?.text || '',
    // mốc câu của đúng tệp sẽ/đang phát ở ngôn ngữ hiện tại (null nếu chưa đo)
    marks(id) {
      const it = item(kidId(id)); if (!it) return null;
      const first = heard || dangChon(), of = (g) => timing[dirOf(it.file, g)]?.[it.id];
      return of(first) || (heard ? null : GIONG.map(of).find(Boolean)) || null;
    },
    playing: (id) => cur === id && !!el,
    progress: () => (el && el.duration > 0 ? { t: el.currentTime, d: el.duration } : null),
    stopIf: (prefix) => { if (cur.startsWith(prefix)) stop(); }
  };
}
