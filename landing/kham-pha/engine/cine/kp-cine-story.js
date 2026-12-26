// Lời kể của phim: phụ đề bám đồng hồ của chính tệp đang phát (audio.currentTime) và mốc câu đã đo (manifest.json);
// tắt tiếng / bị chặn phát thì chạy theo đồng hồ thật với cùng mốc. Hết lời thì phụ đề tan.
// Loài không có lời kể: các dữ kiện trong species.json chạy một lượt rồi cũng tan. Nhớ bật/tắt tiếng.
import { S } from '../js/kp-state.js';
import { prefs } from '../js/kp-subs.js';
import { cues, sentences } from './kp-cine-subs.js';

const LEAD = 0.1;   // phụ đề hiện sớm hơn tiếng 0,1 s
// nhớ tắt tiếng phim, mỗi thế giới một khoá localStorage
export const createMute = (key) => ({
  muted: () => { try { return localStorage.getItem(key) === '1' || S.sound === false; } catch (e) { return false; } },
  setMuted: (v) => { try { localStorage.setItem(key, v ? '1' : '0'); } catch (e) { /* riêng tư */ } }
});

// narr: bộ lời kể của thế giới; prefix: tiền tố id mục lời kể theo loài
export function createStory(narr, prefix = 'sp-') {
  let sp = null, main = [], other = [], timing = null, run = false, t0 = 0, t = 0, heard = false, list = [], key = '', end = 0;
  const id = () => sp.narr || prefix + sp.id;   // sp.narr: script kiểm mốc dùng để chạy mục bất kỳ
  const has = () => !!sp && narr.has(id());
  const now = () => performance.now() / 1000;
  function build() {
    const l2 = S.lang === 'vi' ? 'en' : 'vi', f = sp.facts || {};
    main = has() ? sentences(narr.textIn(S.lang, id()) || narr.text(id())) : f[S.lang] || f.vi || [];
    other = has() ? sentences(narr.textIn(l2, id())) : f[l2] || [];
    timing = has() ? narr.marks(id()) : null; key = '';
  }
  function layout() {
    const fs = +document.documentElement.dataset.kpFs || 1, wide = innerWidth >= 600 ? 1.4 : 1;
    if (key === fs + ':' + wide) return;
    key = fs + ':' + wide; list = cues(main, other, timing, fs, wide);
    const last = list[list.length - 1];
    end = timing ? timing.d : last ? last.at + Math.max(2.5, last.text.length / 14) + 0.4 : 0;
  }
  return {
    has,
    set(species) { sp = species; run = false; t = 0; build(); },
    rebuild() { if (sp) build(); },
    playing: () => !!sp && narr.playing(id()),
    running: () => run,   // còn đang kể (kể cả lúc tắt tiếng, chỉ chạy phụ đề)
    // mở khoá tiếng ngay trong cử chỉ bấm, phát sau bằng begin()
    prime() { if (has()) narr.prime(id()); },
    begin(sound) { build(); t = 0; t0 = now(); heard = false; run = !!sp; return sound && has() ? narr.play(id()) : Promise.resolve(false); },
    stop() { run = false; narr.stopIf(prefix); },
    // tắt tiếng: phụ đề chạy tiếp từ đúng chỗ
    hush() { narr.stopIf(prefix); heard = false; t0 = now() - t; },
    // phụ đề hiện tại { text, trans, at, t } hoặc null; gọi mỗi khung hình nhưng thời gian luôn đọc từ nguồn âm
    current() {
      if (!run) return null;
      layout();
      if (has() && narr.playing(id())) {
        const p = narr.progress();
        if (!p || !(p.t > 0)) return null;   // đang tải: chưa có tiếng thì chưa hiện
        t = p.t; t0 = now() - t; heard = true;
      } else if (heard) { run = false; return null; }   // lời kể đã xong (hoặc bị tiếng khác ngắt)
      else t = now() - t0;
      if (end > 0 && t > end + 0.2) { run = false; return null; }   // hết một lượt thì tan, để trống cảnh
      if (!prefs.subs) return null;
      let cue = null;
      for (const c of list) if (c.at <= t + LEAD) cue = c; else break;
      return cue && { text: cue.text, trans: prefs.sub2 ? cue.trans : '', at: cue.at, t };
    }
  };
}
