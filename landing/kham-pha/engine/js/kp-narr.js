// Lời kể dùng chung cho Rừng Xanh, Bầu Trời, Lòng Đất (mp3 vi/en, hai giọng): intro, zone-<id>, area-<khu>, sp-<id>, kid-* cho chế độ bé.
// Không tự phát: chỉ phát khi bấm nút. Lần đầu bấm nút lời kể thì kể lời mở đầu (intro) trước. Tắt "Âm thanh" thì ẩn nút và dừng.
// Đổi giọng khi đang kể: đọc lại mục đó bằng giọng mới. Thiếu tệp: giọng kia → vẫn thiếu thì chỉ hiện phụ đề.
import { h, icon } from './kp-dom.js';
import { S, t } from './kp-state.js';
import { announcePlay, onOtherPlay } from './kp-bus.js';
import { registerVoice, playList, makePreview } from './kp-voice.js';
import { showSubs, hideSubs } from './kp-narr-subs.js';
import { CPS } from './kp-subs.js';
import { GIONG, onDoi, mocCau } from '../../../giong-ke/giong-ke.js';

// ns = tiền tố trang ('rx'…): lớp nút ns-narr, chữ ns.narr / ns.narrStop, sự kiện ns:voice. route = nối GainNode; audio = { audioPrep, audioList }.
export function createNarrator({ ns, route, audio: src }) {
  const items = { vi: {}, en: {} }, SEEN = ns + '-narr-intro', src0 = ns + '-voice';
  let el = null, queue = [], cur = '', now = '', timer = 0;
  const load = Promise.all(['vi', 'en'].map((l) => fetch(`data/narration-${l}.json`).then((r) => r.json()).then((d) => {
    for (const i of d.items) items[l][i.id] = i;
  }).catch(() => {}))).then(src.audioPrep);
  const item = (id) => items[S.lang]?.[id] || items.vi[id];
  const sync = () => document.querySelectorAll(`.${ns}-narr`).forEach((b) => { const on = b.dataset.id === cur; b.hidden = S.sound === false;
    b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('kp-b-fill', on); b.classList.toggle('kp-b-tint', !on);
    b.replaceChildren(icon(on ? 'stop' : 'play'), t(on ? ns + '.narrStop' : ns + '.narr')); });
  const voiceEvent = (on) => window.dispatchEvent(new CustomEvent(ns + ':voice', { detail: { on } }));
  function stop() {
    const a = el; el = null; clearTimeout(timer); hideSubs();
    if (a) { a.pause(); a.removeAttribute('src'); }
    const was = cur; queue = []; cur = ''; now = ''; sync(); if (was) voiceEvent(false);
  }
  onOtherPlay(src0, () => { if (cur) stop(); });
  addEventListener('kp:settings', () => { if (S.sound === false && cur) stop(); else sync(); });

  const texts = (id) => { const l2 = S.lang === 'vi' ? 'en' : 'vi'; return { text: item(id).text, other: items[l2]?.[id]?.text || '' }; };
  // ids = các mục kể liên tiếp; nút hiện "đang kể" theo id được bấm. Một thẻ audio cho cả hàng đợi (iOS đã mở khoá trong cử chỉ bấm).
  function play(ids, pressed) {
    stop(); queue = ids.filter(item); if (!queue.length) return; cur = pressed;
    const a = new Audio(); el = a; route(a, 1);
    const next = () => {
      clearTimeout(timer); hideSubs();
      const id = queue.shift(); if (!id) { stop(); return; }
      now = id;
      const file = item(id).file, alive = () => el === a && now === id;
      a.onended = () => { if (alive()) next(); };
      GIONG.forEach((g) => mocCau(file, g));   // tải trước mốc câu: câu đầu hiện đúng lúc
      announcePlay(src0); voiceEvent(true);
      playList(a, src.audioList(file), {
        alive, chan: stop,
        ok: async (giong) => { const moc = await mocCau(file, giong); if (alive()) showSubs({ ...texts(id), moc, d: a.duration, clock: () => a.currentTime }); },
        // không có tệp nào: chỉ phụ đề, chạy theo đồng hồ thật
        hong: () => { const d = Math.max(2, item(id).text.length / CPS), t0 = performance.now();
          showSubs({ ...texts(id), moc: null, d, clock: () => (performance.now() - t0) / 1000 });
          timer = setTimeout(() => { if (alive()) next(); }, d * 1000 + 300); }
      });
    };
    sync(); next();
  }
  onDoi(() => { if (cur && now) play([now, ...queue], cur); });

  const kidId = (id) => (S.kid && item('kid-' + id) ? 'kid-' + id : id);
  function press(id) {
    if (cur === id) { stop(); return; }
    const want = kidId(id), seen = (() => { try { return localStorage.getItem(SEEN); } catch (e) { return '1'; } })();
    const ids = []; if (!seen) { ids.push(kidId('intro')); try { localStorage.setItem(SEEN, '1'); } catch (e) { /* bỏ qua */ } }
    ids.push(want); play(ids, id);
  }
  const preview = makePreview((giong) => (item('intro') ? src.audioList(item('intro').file, { giong, chiGiong: true }) : []), route, stop);
  registerVoice({ ...preview, subs: true });
  return {
    ready: load, stop, has: (id) => !!item(id), text: (id) => item(kidId(id))?.text || '',
    // phát một mục MỘT lần duy nhất (vd lời kể đêm); chỉ gọi từ một cử chỉ của người dùng (iOS không cho phát tự động)
    once(id) { const k = ns + '-narr-' + id; try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) { return; } if (item(kidId(id))) play([kidId(id)], id); },
    stopIf: (prefix) => { if (cur.startsWith(prefix)) stop(); },
    button(id) { const b = h('button', { class: `kp-b kp-b-tint ${ns}-narr`, type: 'button', 'data-id': id, 'aria-pressed': 'false', onclick: () => press(id) }, icon('play'), t(ns + '.narr'));
      queueMicrotask(sync); return b; }
  };
}
