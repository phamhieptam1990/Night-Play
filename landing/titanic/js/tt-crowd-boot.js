// Nối W4 vào cảnh: theo dõi khu nội thất đang mở (scene.nav.host), dựng/dọn đám đông và âm thanh đám đông theo giờ. Một dòng nối ở tt-main.js: bindCrowd(scene).
// Nấc thấp ('off'/'low') và Tiết kiệm pin không dựng người. ?crowdh=<giờ> ép giờ để thử. window.TTCrowd.status() để kiểm.
import { S } from './tt-state.js';
import { clock } from './tt-night-clock.js';
import { ZONES, density, countFor, hourNow, hasCrowd } from './tt-crowd-data.js';
import { createLiveCrowd, spotsOf } from './tt-crowd-live.js';
import { isEvening } from './tt-crowd-cast.js';
import { setCrowdSound } from './tt-crowd-audio.js';
import { SOURCES } from './tt-crowd-i18n.js';

export function bindCrowd(scene) {
  let cur = null, zid = null, last = 0, wasEve = false;
  const reduce = () => document.documentElement.dataset.ttMotion === 'reduce';
  const on = () => !S.battery && !['off', 'low'].includes(scene.q.tier);
  const drop = () => { cur?.dispose(); cur = null; zid = null; setCrowdSound(0); };
  function refresh() {
    const host = scene.nav?.host, id = host?.active(), res = host?.res();
    const W = scene.nav?.walk;
    if (id && !W?.state.rects.length) return;                                                                   // chờ đi bộ bắt đầu (đã có vùng đi được)
    const eve = isEvening(hourNow(S.tod));
    if (id !== zid || (cur && (!cur.group.parent || eve !== wasEve))) {   // sang tối: thay trang phục
      cur?.dispose(); cur = null; zid = id; wasEve = eve;
      // khu có lịch người, hoặc khu chỉ có chỗ đứng dựng sẵn (bến cảng, hầm trục chân vịt)
      if (id && res?.group && on() && (hasCrowd(id) || spotsOf(res.group).length)) {
        const z = ZONES[id] || ['deck', 0, 'g', 0.5], rects = W.state.rects;
        cur = createLiveCrowd({ id, kind: z[2], fem: z[3], count: hasCrowd(id) ? countFor(id, 1, scene.q.mobile) + 1 : 0 },
          { rects, doors: res.doors, spawn: res.spawn, fits: W.fits, group: res.group, mobile: scene.q.mobile, quality: scene.q.tier,
            camera: scene.cam, zone: z[0], hour: hourNow(S.tod) });
      }
    }
    if (!cur) { setCrowdSound(0); return; }
    if (!hasCrowd(id)) { cur.setCount(1); setCrowdSound(0); return; }
    const d = density(id, hourNow(S.tod), clock.T); cur.setCount(countFor(id, d, scene.q.mobile)); setCrowdSound(cur.shown() ? d : 0, ZONES[id][0]);   // người đi hết thì tắt tiếng đông
  }
  scene.prepareCrowd = () => { refresh(); return cur?.ready; };                  // tt-travel.js gọi lúc màn còn tối: người và shader nạp xong mới sáng màn
  setInterval(() => { if (!document.hidden) refresh(); }, 1000);
  const frame = (now) => {                                                                                     // cập nhật mỗi khung để bước chân mượt
    requestAnimationFrame(frame); if (!cur || document.hidden) return;
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; cur.update(now / 1000, dt, reduce());
  };
  requestAnimationFrame(frame);
  window.TTCrowd = { walk: () => scene.nav?.walk, people: () => cur?.debug?.() || [], renderer: scene.renderer, group: () => cur?.group,
    status: () => ({ zone: zid, total: cur?.total || 0, shown: cur?.shown() || 0, hour: hourNow(S.tod), src: SOURCES[S.lang === 'en' ? 'en' : 'vi'] }), refresh, drop };
}
