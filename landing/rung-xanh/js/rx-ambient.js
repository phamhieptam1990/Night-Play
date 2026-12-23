// Âm nền rừng: ngày = nen-rung-ngay, khu Amazon = nen-rung-amazon, đêm = ghép dế + ếch + cú (minh hoạ, vì chưa có bản ghi nền đêm). Qua GainNode, đổi bài mượt.
// Chỉ bắt đầu sau cử chỉ đầu tiên; nhường chỗ khi đang phát tiếng loài ở thẻ (rx:voice) hoặc nguồn khác phát (vt:media-play); bật/tắt ở Cài đặt (S.ambient).
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { route } from './rx-audio.js';

const SETS = { day: [['nen-rung-ngay', 0.5]], amazon: [['nen-rung-amazon', 0.5]], night: [['de-mem', 0.2], ['ech-cay', 0.2], ['cu-meo-rung', 0.12]] };
export function createAmbient() {
  const clips = {};   // key → { el, gain }
  let mode = 'day', ducked = false, gesture = false;
  const want = () => (S.ambient && S.sound !== false && !ducked && !document.hidden && gesture ? Object.fromEntries(SETS[mode]) : {});
  const get = (key) => clips[key] || (clips[key] = (() => { const a = new Audio(`audio/${key}.m4a`); a.loop = true; a.preload = 'none'; return { el: a, gain: route(a, 0), on: 0 }; })());
  function sync() {
    const w = want();
    for (const [key, v] of Object.entries(w)) { const c = get(key); c.gain(v); if (c.el.paused) c.el.play().catch(() => {}); c.on = 1; }
    for (const [key, c] of Object.entries(clips)) if (!(key in w) && c.on) { c.on = 0; c.gain(0); setTimeout(() => { if (!c.on) c.el.pause(); }, 900); }
  }
  const first = () => { gesture = true; sync(); removeEventListener('pointerdown', first); removeEventListener('keydown', first); };
  addEventListener('pointerdown', first); addEventListener('keydown', first);
  addEventListener('rx:voice', (e) => { ducked = !!e.detail.on; sync(); });
  addEventListener('vt:media-play', (e) => { if (e.detail?.src !== 'rx-ambient' && e.detail?.src !== 'rx-species') { ducked = true; sync(); } });
  addEventListener('kp:settings', sync); document.addEventListener('visibilitychange', sync);
  return { set(night, region) { mode = night ? 'night' : region === 'amazon' ? 'amazon' : 'day'; sync(); }, get mode() { return mode; } };
}
