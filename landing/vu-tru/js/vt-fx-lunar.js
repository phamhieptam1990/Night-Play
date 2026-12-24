// Nguyệt thực thật (astronomy-engine): Mặt Trăng chuyển nửa tối -> bóng tối đỏ đồng đúng theo hình học Mặt Trời - Trái Đất - Mặt Trăng;
// góc nhìn từ Trái Đất (Mặt Trăng to) và góc nhìn từ Mặt Trăng (Trái Đất viền đỏ che Mặt Trời).
import { fx } from './vt-fx.js';
import { THREE, createView, geoVec, MOON_R, SUN_R } from './vt-fx-view.js';
import { createMoonMesh } from './vt-fx-moonmesh.js';
import { createMoonEye } from './vt-fx-lunar-view.js';
import { lunarList, lunarInfo, LUNAR_KIND, overlap } from './vt-fx-astro.js';
import { L, fmtDT, fmtT } from './vt-fx-i18n.js';
import { atHour } from './vt-events-time.js';

let S = null;
const A = () => window.Astronomy;
const itemOf = (e, past) => {
  const k = LUNAR_KIND[e.kind] || LUNAR_KIND.partial,
    alt = Math.round(e.vnAlt);
  return {
    date: e.date,
    past: !!past,
    real: true,
    title: { vi: 'Nguyệt thực ' + k.vi, en: 'Lunar eclipse (' + k.en + ')' },
    sub: e.vnVisible
      ? { vi: 'Thấy từ Việt Nam: Mặt Trăng cao ' + alt + '° lúc cực đại', en: 'Visible from Vietnam: Moon ' + alt + '° up at maximum' }
      : { vi: 'Không thấy từ Việt Nam (Mặt Trăng dưới chân trời)', en: 'Not visible from Vietnam (Moon below horizon)' },
    opts: { peak: e.date.getTime(), kind: e.kind, pen: e.sdPen, par: e.sdPar, tot: e.sdTot }
  };
};
const eventsOf = (now = new Date(), n = 3) =>
  lunarList(new Date(now.getTime() - 86400000), n + 1)
    .map((e) => {
      const it = itemOf(e),
        half = e.sdPen * 60000,
        at = e.date,
        h = at.getHours();
      return {
        key: 'nguyet-thuc-' + at.toISOString().slice(0, 10),
        name: it.title,
        at,
        day: atHour(at, 0, 0),
        start: new Date(at.getTime() - half),
        end: new Date(at.getTime() + half),
        night: h >= 17 || h < 6,
        rank: e.kind === 'penumbral' || !e.vnVisible ? 1 : 4,
        icon: 'lunar',
        sub: e.vnVisible
          ? { vi: 'Thấy từ Việt Nam · cực đại ' + fmtT(at), en: 'Visible from Vietnam · maximum ' + fmtT(at) + ' VN time' }
          : { vi: 'Không thấy từ Việt Nam · xem mô phỏng', en: 'Not visible from Vietnam · watch the simulation' },
        detail: it.sub,
        opts: it.opts
      };
    })
    .filter((e) => e.end >= now)
    .slice(0, n);
const optsFrom = (d) => {
  const e = lunarInfo(A().SearchLunarEclipse(d));
  return itemOf(e).opts;
};
const pad = (o) => Math.max(120, (o.pen || 180) + 25);

function setView(id, ctx) {
  if (S.eye) {
    S.eye.dispose();
    S.eye = null;
  }
  S.view = id;
  const o = S.opts,
    w = pad(o);
  if (id === 'moon') S.eye = createMoonEye(ctx);
  fx.clock.min = o.peak - w * 60000;
  fx.clock.max = o.peak + w * 60000;
  fx.clock.date = new Date(o.peak - w * 60000);
  fx.clock.rate = (2 * w * 60) / 34;
  fx.clock.playing = true;
}
fx.register('nguyet-thuc', {
  group: 'sky',
  real: true,
  title: { vi: 'Nguyệt thực', en: 'Lunar eclipse' },
  blurb: {
    vi: 'Nguyệt thực thật: Mặt Trăng trượt vào bóng Trái Đất và đỏ như máu; thử đứng trên Mặt Trăng nhìn Trái Đất che Mặt Trời.',
    en: "Real lunar eclipses: the Moon slides into Earth's shadow and turns blood red; or stand on the Moon and watch Earth cover the Sun."
  },
  async items() {
    const up = eventsOf(new Date(), 5).map((ev) => ({ date: ev.at, ev, real: true, title: ev.name, sub: ev.detail, opts: ev.opts })),
      past = [new Date('2022-10-25'), new Date('2025-09-01')].map((d) => itemOf(lunarInfo(A().SearchLunarEclipse(d)), true));
    return [...up, ...past];
  },
  events: eventsOf,
  when() {
    return eventsOf(new Date(), 5).map((e) => e.at);
  },
  views: () => [
    { id: 'earth', label: { vi: 'Từ Trái Đất', en: 'From Earth' } },
    { id: 'moon', label: { vi: 'Từ Mặt Trăng', en: 'From the Moon' } }
  ],
  setView(id, ctx) {
    setView(id, ctx);
  },
  async enter(ctx, opts) {
    let o = { ...opts };
    if (o.at) o = optsFrom(new Date(new Date(o.at).getTime() - 3 * 86400000));
    else if (!o.peak) o = eventsOf(new Date(), 1)[0].opts;
    o.peak = +o.peak;
    o.pen = +o.pen || 180;
    o.par = +o.par;
    o.tot = +o.tot;
    const view = createView(ctx, 1.2, 0.05, 1e4),
      mm = await createMoonMesh({ shadow: true });
    view.scene.add(mm.mesh);
    view.camera.fov = (2 * Math.atan(MOON_R / (60 * 0.46)) * 180) / Math.PI;
    view.camera.updateProjectionMatrix();
    S = { base: view.camera.fov, opts: o, view: 'earth', v: view, mm, st: {} };
    setView(opts.view === 'moon' ? 'moon' : 'earth', ctx);
  },
  update(dt, t, ctx, clock) {
    if (!S) return;
    const d = clock.date,
      a = A(),
      M = geoVec(a.Body.Moon, d),
      Sv = geoVec(a.Body.Sun, d);
    const toE = M.clone().negate(),
      toS = Sv.clone().sub(M),
      sep = toE.angleTo(toS),
      re = Math.asin(1 / M.length()) * 1.012,
      rs = Math.asin(SUN_R / toS.length());
    S.st = { obsc: overlap(rs, re, sep), umbra: sep <= re - rs, dist: M.length() * 6371 };
    if (S.view === 'moon' && S.eye) {
      S.eye.update(d);
      return;
    }
    S.mm.set(M, Sv);
    S.v.camera.position.set(0, 0, 0);
    S.v.camera.up.set(0, 1, 0);
    S.v.camera.lookAt(M);
  },
  render(ctx) {
    if (!S) return false;
    if (S.view === 'moon') return S.eye ? S.eye.render() : false;
    S.v.camera.fov = S.base * (ctx.R.size.w / ctx.R.size.h < 0.85 ? 1.75 : 1);
    return S.v.render();
  },
  status() {
    if (!S) return '';
    const k = LUNAR_KIND[S.opts.kind] || LUNAR_KIND.partial,
      st = S.st,
      pct = Math.round((st.obsc || 0) * 100);
    const where = st.umbra
      ? { vi: 'tâm Mặt Trăng trong bóng tối', en: 'Moon centre in the umbra' }
      : st.obsc > 0.001
        ? {
            vi: 'tâm Mặt Trăng trong nửa tối (Mặt Trời bị Trái Đất che ' + pct + '%)',
            en: 'Moon centre in penumbra (Sun ' + pct + '% hidden by Earth)'
          }
        : { vi: 'ngoài bóng Trái Đất', en: "outside Earth's shadow" };
    return L({
      vi: 'Nguyệt thực ' + k.vi + ' · ' + fmtDT(fx.clock.date) + ' · ' + where.vi,
      en: 'Lunar eclipse (' + k.en + ') · ' + fmtDT(fx.clock.date) + ' · ' + where.en
    });
  },
  exit() {
    if (!S) return;
    S.mm.dispose();
    if (S.eye) S.eye.dispose();
    S.v.dispose();
    S = null;
  }
});
fx.dbgLun = () => S;
