// Keo nối: khu nội thất (tt-zones) + đi bộ (tt-walk) + dịch chuyển (tt-travel) + giao diện (tt-walk-ui) vào cảnh 3D và sheet Bản đồ.
import { createWalk } from './tt-walk.js';
import { createWalkUi } from './tt-walk-ui.js';
import { createTravel } from './tt-travel.js';
import { createZoneHost, loadZones } from './tt-zones.js';
import { pick, loadPlaces } from './tt-places.js';
import { S, onChange } from './tt-state.js';
import { t } from './tt-i18n.js';

export async function initNav({ root, canvas, scene, closeSheet, navt }) {
  let zones = [], places = []; loadZones().then((z) => { zones = z; }); loadPlaces().then((p) => { places = p; });
  const reduce = () => document.documentElement.dataset.ttMotion === 'reduce';
  const host = createZoneHost(scene.scene, { ship: scene.ship, smoke: scene.smoke, lights: scene.lights }, { mobile: matchMedia('(pointer: coarse)').matches || innerWidth < 700 });
  let tr = null, curZone = null, act = null;
  const ui = createWalkUi(root, { onAxis: (x, y) => walk.axis(x, y), onExit: () => curZone && tr.exit(curZone), onCtx: () => act?.(), onSkip: () => tr.skip(), analog: true, speed: true });
  ui.soon = () => t('wk.soon'); ui.loading = () => t('wk.loading');
  const zname = (z) => pick(z.name, S.lang);
  const walk = createWalk({ cam: scene.cam, canvas, scene, reduce, onExit: () => curZone && tr.exit(curZone) });
  const title = (v) => { navt.style.display = v ? 'none' : ''; };
  tr = createTravel({ scene, ui, host, walk, zones: () => zones, tod: () => S.tod, reduce, closeSheet, pickName: (z) => { curZone = z; return zname(z); }, onTitle: (v) => { title(v); if (!v) curZone = null; } });
  scene.ext.after = host.after;
  // doors[].to: id khu, hoặc id địa điểm (thuộc khu nào đó / ngoại thất = ra boong / chưa có khu = sắp có)
  const resolve = (to) => {
    const z = zones.find((q) => q.id === to) || zones.find((q) => q.places?.includes(to)); if (z && z.id !== curZone?.id) return { zone: z };
    const p = places.find((q) => q.id === to); if (!p || p.group === 'ngoai-that' || z) return { out: true };
    return { soon: pick(p.name, S.lang) };
  };
  let acc = 0; const ext = scene.ext, prevTick = ext.tick;
  ext.tick = (dt, r) => {
    prevTick(dt, r); acc += dt; if (acc < 0.2) return; acc = 0;
    let label = null; act = null;
    if (walk.on() && curZone) {
      const res = host.res(), p = walk.pos();
      const d = (res?.doors || []).find((o) => Math.hypot(o.x - p.x, o.z - p.z) < 2.4 && Math.abs((o.y ?? p.y) - p.y) < 2.5);
      if (d) {
        const rt = resolve(d.to), from = curZone;                                    // khu khác | ra boong | địa điểm chưa có khu
        label = rt.zone ? t('wk.to') + ' ' + zname(rt.zone) : rt.soon ? t('wk.to') + ' ' + rt.soon : t('wk.out');
        act = () => (rt.zone ? tr.goZone(rt.zone, from) : rt.soon ? ui.toast(t('wk.soon')) : tr.exit(curZone));
      }
    } else if (!tr.busy() && root.dataset.sheet !== '1' && scene.st.dist < 150) {
      const z = zones.find((q) => Math.hypot(q.entry.x - scene.target.x, q.entry.y - scene.target.y, q.entry.z - scene.target.z) < 22);
      if (z) { label = t('wk.enter') + ': ' + zname(z); act = () => tr.goZone(z); }
    }
    ui.ctx(label);
  };
  onChange((p) => { if ('tod' in p) host.setTod(p.tod); if ('lang' in p) { ui.texts(); if (curZone) ui.title(zname(curZone)); } });
  const dbgZone = new URLSearchParams(location.search).get('walkdbg');                  // ?walkdbg=<id khu>: vào thẳng khu để chụp/kiểm
  if (dbgZone) loadZones().then((zs) => tr.goZone(zs.find((z) => z.id === dbgZone) || { id: dbgZone, name: { vi: dbgZone, en: dbgZone }, entry: { x: 32, y: 18.4, z: 8 }, places: [] }));
  return { walk, host, travel: tr, ui };
}
