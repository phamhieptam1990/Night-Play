// Câu ngắn cho bé (báo trước tiếng con vật, trấn an khi vào vùng tối): một thẻ audio mở khoá sẵn từ cú chạm đầu, phụ đề khớp mốc câu thật.
// createKidVoice({ mixer, item: (lang, id) => {text, file} | undefined, audioList }) → say(id) Promise xong khi nói hết / bị ngắt / không phát được.
import { S } from '../js/kp-state.js';
import { announcePlay, onOtherPlay } from '../js/kp-bus.js';
import { playList } from '../js/kp-voice.js';
import { showSubs, hideSubs } from '../js/kp-narr-subs.js';
import { CPS } from '../js/kp-subs.js';
import { GIONG, mocCau } from '../../../giong-ke/giong-ke.js';

const SRC = 'kp-kid';
export function createKidVoice({ mixer, item, audioList }) {
  let el = null, finish = null, timer = 0, said = '';
  const node = () => { if (!el) { el = new Audio(); mixer.route(el, 'voice', 1, { duck: true }); } return el; };
  function stop() {
    const f = finish; if (!f) return;
    finish = null; said = ''; clearTimeout(timer); hideSubs();
    el.onended = el.onerror = el.onplaying = null; el.pause(); f();
  }
  onOtherPlay(SRC, stop);
  // mở khoá thẻ audio trong chính cử chỉ đầu tiên (iOS)
  const EV = ['pointerup', 'touchend', 'click', 'keydown'];
  const unlock = () => {
    EV.forEach((e) => removeEventListener(e, unlock, true));
    if (finish) return;
    const a = node(), x = item('vi', 'intro'); if (!x) return;
    a.muted = true; a.src = audioList(x.file)[0].url;
    a.play()?.then(() => { if (!finish) a.pause(); a.muted = false; }, () => { a.muted = false; });
  };
  EV.forEach((e) => addEventListener(e, unlock, true));
  // quiet: không báo vt:media-play (khi tiếng con vật đang chờ sau câu này)
  function say(id, { quiet = false } = {}) {
    stop();
    const lang = S.lang === 'en' ? 'en' : 'vi', it = item(lang, id);
    if (!it) return Promise.resolve();
    if (!quiet) announcePlay(SRC);
    const other = item(lang === 'vi' ? 'en' : 'vi', id)?.text || '';
    return new Promise((res) => {
      finish = res; said = id;
      const a = node(), end = () => { if (finish === res) stop(); };
      const silent = () => {   // tắt âm thanh / thiếu tệp / bị chặn: chỉ phụ đề rồi đi tiếp
        const d = Math.max(2, it.text.length / CPS), t0 = performance.now();
        showSubs({ text: it.text, other, moc: null, d, clock: () => (performance.now() - t0) / 1000 });
        timer = setTimeout(end, d * 1000);
      };
      if (S.sound === false) { silent(); return; }
      a.muted = false; GIONG.forEach((g) => mocCau(it.file, g)); a.onended = end;
      playList(a, audioList(it.file), {
        alive: () => finish === res, chan: silent, hong: silent,
        ok: async (giong) => { const moc = await mocCau(it.file, giong); if (finish === res) showSubs({ text: it.text, other, moc, d: a.duration, clock: () => a.currentTime }); }
      });
    });
  }
  return { say, stop, saying: () => said };
}
