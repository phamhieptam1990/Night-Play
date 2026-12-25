// Nối W4 vào cảnh: theo dõi khu nội thất đang mở (scene.nav.host), dựng/dọn đám đông và âm thanh đám đông theo giờ. Một dòng nối ở tt-main.js: bindCrowd(scene).
// Nấc thấp ('off'/'low') và Tiết kiệm pin không dựng người. ?crowdh=<giờ> ép giờ để thử. window.TTCrowd.status() để kiểm.
import { S } from './tt-state.js';
import { clock } from './tt-night-clock.js';
import { ZONES, density, countFor, hourNow, hasCrowd } from './tt-crowd-data.js';
import { createCrowd } from './tt-crowd-mesh.js';
import { createLiveCrowd, hideStatic, LIVE_ZONES } from './tt-crowd-live.js';
import { setCrowdSound } from './tt-crowd-audio.js';
import { SOURCES } from './tt-crowd-i18n.js';

export function bindCrowd(scene) {
  let cur = null, zid = null, last = 0, snd = null;
  const reduce = () => document.documentElement.dataset.ttMotion === 'reduce';
  const on = () => !S.battery && !['off', 'low'].includes(scene.q.tier);
  const drop = () => { cur?.dispose(); cur = null; zid = null; setCrowdSound(0); };
  function refresh() {
    const host = scene.nav?.host, id = host?.active(), res = host?.res();
    const W = scene.nav?.walk;
    if (id && !W?.state.rects.length) return;                                                                   // chờ đi bộ bắt đầu (đã có vùng đi được)
    if (id !== zid || (cur && !cur.group.parent)) {
      cur?.dispose(); cur = null; zid = id;
      if (res?.group && LIVE_ZONES.has(id)) hideStatic(res.group);                 // hai khu này không còn người gỗ, kể cả khi tắt đám đông
      if (id && res?.group && hasCrowd(id) && on()) {
        const z = ZONES[id], d = density(id, hourNow(S.tod), clock.T), rects = W.state.rects;
        const make = LIVE_ZONES.has(id) ? createLiveCrowd : createCrowd;       // khu đã có người 3D; khu khác giữ như cũ tới pha sau
        cur = make({ id, kind: z[2], fem: z[3], count: countFor(id, 1, scene.q.mobile) + 1 }, { rects, doors: res.doors, spawn: res.spawn, fits: W.fits,
          group: res.group, mobile: scene.q.mobile, quality: scene.q.tier, camera: scene.cam });
        cur?.setCount(countFor(id, d, scene.q.mobile));
      }
    }
    if (!cur) { setCrowdSound(0); return; }
    const d = density(id, hourNow(S.tod), clock.T); cur.setCount(countFor(id, d, scene.q.mobile)); setCrowdSound(d, ZONES[id][0]);
  }
  setInterval(() => { if (!document.hidden) refresh(); }, 1000);
  setInterval(() => { if (!cur || cur.smooth || document.hidden) return; const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000 || 0.05);
    last = now; cur.update(now / 1000, dt, reduce()); }, 60);
  const frame = (now) => {                                                                                     // người 3D: cập nhật mỗi khung để bước chân mượt
    requestAnimationFrame(frame); if (!cur?.smooth || document.hidden) return;
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; cur.update(now / 1000, dt, reduce());
  };
  requestAnimationFrame(frame);
  window.TTCrowd = { walk: () => scene.nav?.walk, people: () => cur?.debug?.() || [], renderer: scene.renderer,
    status: () => ({ zone: zid, total: cur?.total || 0, shown: cur?.shown() || 0, hour: hourNow(S.tod), src: SOURCES[S.lang === 'en' ? 'en' : 'vi'] }), refresh, drop };
}
