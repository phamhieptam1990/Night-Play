// Âm nền vùng sáng (tôm gõ + cá rạn): hai bản lặp, nhỏ dần tới 0 ở 200 m; bật/tắt trong Cài đặt (S.ambient).
// Chỉ bắt đầu sau cử chỉ đầu tiên (luật tự phát của trình duyệt).
// Nhường chỗ khi đang phát tiếng loài ở thẻ (sự kiện dd:voice) hoặc nguồn khác phát (vt:media-play).
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { route } from './dd-audio.js';

const CLIPS = [['audio/ran-san-ho.m4a', 0.3], ['audio/tom-go.m4a', 0.16]];
export function createAmbient() {
  let els = null, gains = [], depth = 12, ducked = false, gesture = false;
  const level = () => (S.ambient && !ducked && !document.hidden && gesture ? Math.max(0, 1 - depth / 200) : 0);
  function sync() {
    const k = level();
    if (k <= 0.02) { els?.forEach((a) => a.pause()); return; }
    if (!els) els = CLIPS.map(([src]) => { const a = new Audio(src); a.loop = true; a.preload = 'none'; gains.push(route(a, 0)); return a; });
    els.forEach((a, i) => { gains[i](CLIPS[i][1] * k); if (a.paused) a.play().catch(() => {}); });   // GainNode, không dùng element.volume (iOS bỏ qua)
  }
  const first = () => { gesture = true; sync(); removeEventListener('pointerdown', first); removeEventListener('keydown', first); };
  addEventListener('pointerdown', first); addEventListener('keydown', first);
  addEventListener('dd:voice', (e) => { ducked = !!e.detail.on; sync(); });
  addEventListener('vt:media-play', (e) => { if (e.detail?.src !== 'dd-ambient') { ducked = true; sync(); } });
  addEventListener('kp:settings', sync); document.addEventListener('visibilitychange', sync);
  return { setDepth(d) { depth = d; sync(); } };
}
