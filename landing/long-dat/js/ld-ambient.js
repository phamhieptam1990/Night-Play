// Âm nền theo tầng (nen-<tầng> trong data/sounds.json → audio/): chỉ tầng đang đứng phát, các tầng khác tắt dần; qua GainNode; phát sau cử chỉ đầu tiên, nhường chỗ khi nghe tiếng loài (ld:voice)
// hoặc nguồn khác phát; bật/tắt ở Cài đặt (S.ambient). Thiếu tệp thì im lặng, không lỗi.
import { S } from '../../kham-pha/engine/js/kp-state.js';
import { route } from './ld-audio.js';
import { zoneOf } from './ld-zones.js';

export function createAmbient(files) {
  // files: { 'hang-nong': 'nen-hang-nong.m4a', ... }
  const clips = {};
  let pos = 0,
    ducked = false,
    gesture = false;
  const get = (id) =>
    clips[id] ||
    (clips[id] = (() => {
      const a = new Audio('audio/' + files[id]);
      a.loop = true;
      a.preload = 'none';
      a.addEventListener('error', () => {
        clips[id].bad = true;
      });
      return { el: a, gain: route(a, 0), on: 0 };
    })());
  function sync() {
    const zid = zoneOf(pos).id,
      on = S.ambient !== false && S.sound !== false && !ducked && !document.hidden && gesture;
    for (const id of Object.keys(files)) {
      const want = on && id === zid ? 0.5 : 0;
      if (want > 0) {
        const c = get(id);
        if (c.bad) continue;
        c.gain(want);
        c.on = 1;
        if (c.el.paused) c.el.play().catch(() => {});
      } else if (clips[id]?.on) {
        const c = clips[id];
        c.on = 0;
        c.gain(0);
        setTimeout(() => {
          if (!c.on) c.el.pause();
        }, 1200);
      }
    }
  }
  const first = () => {
    gesture = true;
    sync();
    removeEventListener('pointerdown', first);
    removeEventListener('keydown', first);
  };
  addEventListener('pointerdown', first);
  addEventListener('keydown', first);
  addEventListener('ld:voice', (e) => {
    ducked = !!e.detail.on;
    sync();
  });
  addEventListener('vt:media-play', (e) => {
    if (e.detail?.src !== 'ld-species') {
      ducked = true;
      sync();
    }
  });
  addEventListener('kp:settings', sync);
  document.addEventListener('visibilitychange', sync);
  return {
    set(p) {
      pos = p;
      sync();
    }
  };
}
