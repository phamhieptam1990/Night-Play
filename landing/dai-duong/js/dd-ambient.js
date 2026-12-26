// Âm nền vùng sáng (tôm gõ + cá rạn): hai bản lặp, nhỏ dần tới 0 ở 200 m; bật/tắt trong Cài đặt (S.ambient). Đi qua đường "tiếng biển" của bộ trộn.
// Chỉ bắt đầu sau cử chỉ đầu tiên (luật tự phát của trình duyệt).
// Nhường chỗ khi đang phát tiếng loài ở thẻ / lời kể (sự kiện dd:voice) hoặc nguồn khác phát (vt:media-play).
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { mixer } from './dd-audio.js';

const CLIPS = [['audio/ran-san-ho.m4a', 0.3], ['audio/tom-go.m4a', 0.16]];
export function createAmbient() {
  let els = null, sets = [], depth = 12, ducked = false, gesture = false;
  const level = () => (S.ambient && S.sound !== false && !ducked && !document.hidden && gesture ? Math.max(0, 1 - depth / 200) * (S.kid ? 0.6 : 1) : 0);
  function sync() {
    const k = level();
    if (k <= 0.02) { els?.forEach((a) => a.pause()); return; }
    if (!els) els = CLIPS.map(([src]) => { const a = new Audio(src); a.loop = true; a.preload = 'none'; sets.push(mixer.route(a, 'sea', 0)); return a; });
    els.forEach((a, i) => {   // vừa bật (lại) thì vào dần 1 giây
      if (a.paused) { sets[i](0); a.play()?.then(() => sets[i](CLIPS[i][1] * level(), 1)).catch(() => {}); } else sets[i](CLIPS[i][1] * k);
    });
  }
  const EV = ['pointerup', 'touchend', 'click', 'keydown'];
  const first = () => { gesture = true; sync(); EV.forEach((e) => removeEventListener(e, first, true)); };
  EV.forEach((e) => addEventListener(e, first, true));
  addEventListener('dd:voice', (e) => { ducked = !!e.detail.on; sync(); });
  addEventListener('vt:media-play', (e) => { if (e.detail?.src !== 'dd-ambient') { ducked = true; sync(); } });
  addEventListener('kp:settings', sync); document.addEventListener('visibilitychange', sync);
  return { setDepth(d) { depth = d; sync(); } };
}
