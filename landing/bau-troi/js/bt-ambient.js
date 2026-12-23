// Âm nền gió trên cao (nen-gio-tren-cao trong audio/sounds.json): nhỏ dần về 0 dưới 1.500 m, to dần tới 4.000 m; qua GainNode (iOS bỏ qua volume).
// Chỉ phát sau cử chỉ đầu tiên, nhường chỗ khi nghe tiếng loài (bt:voice) hoặc nguồn khác phát; bật/tắt ở Cài đặt (S.ambient). Không có tệp thì im lặng.
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { route } from './bt-audio.js';
import { sm } from './bt-zones.js';

export function createAmbient(file) {
  let clip = null, h = 0, ducked = false, gesture = false;
  const get = () => clip || (clip = (() => { const a = new Audio('audio/' + file); a.loop = true; a.preload = 'none'; return { el: a, gain: route(a, 0), on: 0 }; })());
  function sync() {
    if (!file) return;
    const v = S.ambient !== false && S.sound !== false && !ducked && !document.hidden && gesture ? 0.45 * sm(1500, 4000, h) : 0;
    if (v > 0) { const c = get(); c.gain(v); c.on = 1; if (c.el.paused) c.el.play().catch(() => {}); }
    else if (clip && clip.on) { clip.on = 0; clip.gain(0); setTimeout(() => { if (!clip.on) clip.el.pause(); }, 900); }
  }
  const first = () => { gesture = true; sync(); removeEventListener('pointerdown', first); removeEventListener('keydown', first); };
  addEventListener('pointerdown', first); addEventListener('keydown', first);
  addEventListener('bt:voice', (e) => { ducked = !!e.detail.on; sync(); });
  addEventListener('vt:media-play', (e) => { if (e.detail?.src !== 'bt-ambient' && e.detail?.src !== 'bt-species') { ducked = true; sync(); } });
  addEventListener('kp:settings', sync); document.addEventListener('visibilitychange', sync);
  return { set(m) { h = m; sync(); } };
}
