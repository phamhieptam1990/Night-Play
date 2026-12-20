// Cực quang: (1) từ quỹ đạo - vòng cực quang quanh cực từ nhảy múa, sáng ở phía đêm; (2) đứng ở Na Uy / Iceland - rèm xanh lục-tím trên trời đêm có sao thật, phản chiếu mặt nước.
// Chỉ số Kp lấy thật từ NOAA SWPC (JSON công cộng); không tải được thì dùng Kp mô phỏng và ghi rõ.
import { fx } from './vt-fx.js';
import { THREE, createView, geoVec, bindOrbit, orbitPlace, fitDist, llToLocal } from './vt-fx-view.js';
import { createGlobe } from './vt-fx-globe.js';
import { createStars } from './vt-fx-stars.js';
import { createGround } from './vt-fx-ground.js';
import { L, fmtUTC } from './vt-fx-i18n.js';

const PLACES = {
  tromso: { name: { vi: 'Tromsø, Na Uy', en: 'Tromsø, Norway' }, lat: 69.65, lon: 18.96 },
  reykjavik: { name: { vi: 'Reykjavík, Iceland', en: 'Reykjavík, Iceland' }, lat: 64.15, lon: -21.9 }
};
let S = null,
  kpInfo = null;
export async function getKp() {
  if (kpInfo) return kpInfo;
  try {
    const ac = new AbortController(),
      to = setTimeout(() => ac.abort(), 4500),
      r = await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json', { signal: ac.signal });
    clearTimeout(to);
    const j = await r.json(),
      last = j[j.length - 1];
    const kp = parseFloat(Array.isArray(last) ? last[1] : last.Kp);
    if (isNaN(kp)) throw new Error('kp');
    kpInfo = { kp: Math.max(0, Math.min(9, kp)), time: Array.isArray(last) ? last[0] : last.time_tag, real: true };
  } catch (e) {
    kpInfo = { kp: 5, time: null, real: false };
  }
  return kpInfo;
}
const night = (now) => {
  const d = new Date(now);
  d.setUTCHours(21, 0, 0, 0);
  if (d < now - 6 * 3600000) d.setUTCDate(d.getUTCDate() + 1);
  return d;
};
fx.register('cuc-quang', {
  group: 'sky',
  real: true,
  title: { vi: 'Cực quang', en: 'Aurora' },
  blurb: {
    vi: 'Vòng cực quang nhìn từ quỹ đạo và rèm cực quang đứng ở Na Uy / Iceland, theo chỉ số Kp thật của NOAA khi có mạng.',
    en: "The auroral oval from orbit, and curtains over Norway / Iceland, driven by NOAA's live Kp index when online."
  },
  async items() {
    const k = await getKp();
    const kt = {
      vi: k.real ? 'Kp thật hiện tại: ' + k.kp.toFixed(1) + ' (NOAA)' : 'Kp mô phỏng (không có mạng)',
      en: k.real ? 'Live Kp: ' + k.kp.toFixed(1) + ' (NOAA)' : 'Simulated Kp (offline)'
    };
    return [
      { title: { vi: 'Từ quỹ đạo', en: 'From orbit' }, sub: kt, opts: { view: 'orbit' } },
      { title: PLACES.tromso.name, sub: kt, opts: { view: 'ground-tromso' } },
      { title: PLACES.reykjavik.name, sub: kt, opts: { view: 'ground-reykjavik' } }
    ];
  },
  views: () => [
    { id: 'orbit', label: { vi: 'Quỹ đạo', en: 'Orbit' } },
    { id: 'ground-tromso', label: { vi: 'Na Uy', en: 'Norway' } },
    { id: 'ground-reykjavik', label: { vi: 'Iceland', en: 'Iceland' } }
  ],
  setView(id, ctx) {
    build(ctx, id);
  },
  async enter(ctx, opts) {
    S = { kp: await getKp(), t: 0 };
    await build(ctx, opts.view || 'orbit');
  },
  update(dt, t, ctx, clock) {
    if (!S) return;
    S.t += dt;
    const kv = Math.max(S.kp.kp, 3),
      d = clock.date;
    if (S.g) {
      S.g.ground.U.uTime.value = S.t;
      S.g.ground.U.uKp.value = kv;
      S.g.ground.setSky(d, 1);
      S.g.ground.stars.tick(S.t);
    } else if (S.o) {
      const a = window.Astronomy,
        o = S.o;
      o.globe.setTime(d, geoVec(a.Body.Sun, d));
      o.globe.U.uTime.value = S.t;
      o.globe.U.uKp.value = kv;
      o.stars.tick(S.t);
      const st = o.st;
      if (!st.user) st.yaw += dt * 0.05;
      const sd = o.globe.U.uSunDir.value,
        pl = o.globe.U.uPole.value;
      const dir = pl.clone().addScaledVector(sd, -0.33).normalize();
      st.pitch += (Math.asin(dir.y) - st.pitch) * Math.min(1, dt * 1.5);
      if (!st.user && !S.set) {
        st.yaw = Math.atan2(dir.x, dir.z);
        S.set = true;
      }
      orbitPlace(o.view.camera, st);
    }
  },
  render() {
    if (!S) return false;
    return S.g ? S.g.ground.render() : S.o ? S.o.view.render() : false;
  },
  status() {
    if (!S) return '';
    const k = S.kp,
      kt = k.real
        ? {
            vi:
              'Kp thật ' +
              k.kp.toFixed(1) +
              ' (NOAA SWPC, ' +
              String(k.time).slice(0, 16) +
              ' UTC)' +
              (k.kp < 3 ? ' · hiển thị tăng cường để dễ nhìn' : ''),
            en:
              'Live Kp ' +
              k.kp.toFixed(1) +
              ' (NOAA SWPC, ' +
              String(k.time).slice(0, 16) +
              ' UTC)' +
              (k.kp < 3 ? ' · enhanced for visibility' : '')
          }
        : { vi: 'Kp MÔ PHỎNG 5 (không tải được NOAA)', en: 'SIMULATED Kp 5 (NOAA unavailable)' };
    const w = S.g ? L(S.g.where.name) + ' · ' + fmtUTC(fx.clock.date) + ' · ' : '';
    return w + L(kt);
  },
  exit() {
    if (!S) return;
    clean();
    S = null;
  }
});
function clean() {
  if (S.g) {
    S.g.ground.dispose();
    S.g = null;
  }
  if (S.o) {
    S.o.off();
    S.o.globe.dispose();
    S.o.view.dispose();
    S.o = null;
  }
}
async function build(ctx, id) {
  clean();
  S.set = false;
  const now = new Date();
  if (id === 'orbit') {
    const view = createView(ctx, 40, 0.05, 3e5),
      globe = await createGlobe({ aurora: true }),
      stars = createStars({ milky: true });
    view.scene.add(stars.group);
    view.scene.add(globe.group);
    const st = { yaw: 0, pitch: 0.8, dist: fitDist(ctx, 3.0), minD: 1.5, maxD: 10, user: false };
    S.o = { view, globe, stars, st, off: bindOrbit(ctx.canvas, st) };
    Object.assign(fx.clock, { min: null, max: null, date: now, rate: 900, playing: true });
  } else {
    const p = PLACES[id.replace('ground-', '')] || PLACES.tromso,
      g = createGround(ctx, { lat: p.lat, lon: p.lon, aurora: true, fov: 80 });
    g.bindLook(ctx.canvas);
    g.look.az = 0;
    g.look.alt = 26;
    g.look.fov = ctx.R.size.w / ctx.R.size.h < 0.85 ? 92 : 75;
    g.U.uDay.value = 0;
    g.U.uSunVis.value = 0;
    S.g = { ground: g, where: p };
    Object.assign(fx.clock, { min: null, max: null, date: night(now), rate: 240, playing: true });
  }
}
fx.dbgAur = () => S;
