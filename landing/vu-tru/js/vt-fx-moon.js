// Tuần trăng hôm nay + siêu trăng sắp tới. Pha tính từ vị trí Mặt Trời/Mặt Trăng thật; kéo thanh thời gian ±15 ngày để xem tròn-khuyết, kích thước thay đổi theo khoảng cách thật.
import { fx } from './vt-fx.js';
import { createView, geoVec, MOON_R } from './vt-fx-view.js';
import { createMoonMesh } from './vt-fx-moonmesh.js';
import { L, fmtDT, fmtDate } from './vt-fx-i18n.js';

let S = null;
const A = () => window.Astronomy,
  AUKM = 149597870.7,
  MEAN = 384400,
  DAY = 86400000;
const PH = [
  [22.5, { vi: 'Trăng non', en: 'New Moon' }],
  [67.5, { vi: 'Trăng lưỡi liềm đầu tháng', en: 'Waxing crescent' }],
  [112.5, { vi: 'Trăng bán nguyệt đầu tháng', en: 'First quarter' }],
  [157.5, { vi: 'Trăng khuyết đầu tháng', en: 'Waxing gibbous' }],
  [202.5, { vi: 'Trăng tròn', en: 'Full Moon' }],
  [247.5, { vi: 'Trăng khuyết cuối tháng', en: 'Waning gibbous' }],
  [292.5, { vi: 'Trăng bán nguyệt cuối tháng', en: 'Last quarter' }],
  [337.5, { vi: 'Trăng lưỡi liềm cuối tháng', en: 'Waning crescent' }],
  [361, { vi: 'Trăng non', en: 'New Moon' }]
];
const phaseName = (deg) => PH.find((p) => deg < p[0])[1];
const distKm = (d) => A().GeoVector(A().Body.Moon, d, true).Length() * AUKM;
function supermoons(n = 3) {
  const out = [];
  let m = A().SearchMoonPhase(180, new Date(), 40);
  for (let i = 0; i < 40 && out.length < n && m; i++) {
    const d = m.date,
      km = distKm(d);
    if (km <= 360000) out.push({ date: d, km });
    m = A().SearchMoonPhase(180, new Date(d.getTime() + 20 * DAY), 40);
  }
  return out;
}
fx.register('tuan-trang', {
  group: 'sky',
  real: true,
  title: { vi: 'Tuần trăng & siêu trăng', en: 'Moon phases & supermoon' },
  blurb: {
    vi: 'Mặt Trăng hôm nay đúng pha thật; kéo thời gian để xem tròn khuyết và kích thước đổi theo khoảng cách.',
    en: "Today's Moon in its true phase; scrub time to watch phases and size change with distance."
  },
  async items() {
    const now = new Date(),
      nf = A().SearchMoonPhase(180, now, 40),
      out = [
        {
          date: now,
          real: true,
          title: { vi: 'Mặt Trăng hôm nay', en: 'Moon today' },
          sub: { vi: 'Trăng tròn kế tiếp: ' + fmtDate(nf.date), en: 'Next full moon: ' + fmtDate(nf.date) },
          opts: { at: now.getTime() }
        }
      ];
    supermoons(3).forEach((s) =>
      out.push({
        date: s.date,
        real: true,
        title: { vi: 'Siêu trăng', en: 'Supermoon' },
        sub: {
          vi: 'Trăng tròn ở ' + Math.round(s.km / 100) * 100 + ' km, gần hơn trung bình ' + Math.round((1 - s.km / MEAN) * 100) + '%',
          en: 'Full Moon at ' + Math.round(s.km / 100) * 100 + ' km, ' + Math.round((1 - s.km / MEAN) * 100) + '% closer than average'
        },
        opts: { at: s.date.getTime() }
      })
    );
    return out;
  },
  when() {
    return supermoons(3).map((s) => s.date);
  },
  async enter(ctx, opts) {
    const at = opts.at ? +opts.at || new Date(opts.at).getTime() : Date.now(),
      view = createView(ctx, 1, 0.05, 1e4),
      mm = await createMoonMesh({ shadow: false });
    view.scene.add(mm.mesh);
    view.camera.fov = (2 * Math.atan(MOON_R / (60.3 * 0.42)) * 180) / Math.PI;
    S = { v: view, mm, st: {}, base: view.camera.fov };
    Object.assign(fx.clock, { min: at - 15 * DAY, max: at + 15 * DAY, date: new Date(at), rate: DAY / 1.4, playing: opts.play === '1' });
  },
  update(dt, t, ctx, clock) {
    if (!S) return;
    const a = A(),
      d = clock.date,
      M = geoVec(a.Body.Moon, d),
      Sv = geoVec(a.Body.Sun, d);
    S.mm.set(M, Sv);
    S.v.camera.position.set(0, 0, 0);
    S.v.camera.up.set(0, 1, 0);
    S.v.camera.lookAt(M);
    S.st = { deg: a.MoonPhase(d), il: a.Illumination(a.Body.Moon, d).phase_fraction, km: M.length() * 6371 };
  },
  render(ctx) {
    if (!S) return false;
    S.v.camera.fov = S.base * (ctx.R.size.w / ctx.R.size.h < 0.85 ? 1.75 : 1);
    return S.v.render();
  },
  status() {
    if (!S || !S.st.km) return '';
    const s = S.st,
      pc = Math.round((s.km / MEAN - 1) * 100),
      nm = phaseName(s.deg);
    return L({
      vi:
        L(nm) +
        ' · sáng ' +
        Math.round(s.il * 100) +
        '% · cách ' +
        Math.round(s.km / 100) * 100 +
        ' km (' +
        (pc >= 0 ? '+' : '') +
        pc +
        '% so với trung bình) · ' +
        fmtDT(fx.clock.date),
      en:
        nm.en +
        ' · ' +
        Math.round(s.il * 100) +
        '% lit · ' +
        Math.round(s.km / 100) * 100 +
        ' km (' +
        (pc >= 0 ? '+' : '') +
        pc +
        '% vs average) · ' +
        fmtDT(fx.clock.date)
    });
  },
  exit() {
    if (!S) return;
    S.mm.dispose();
    S.v.dispose();
    S = null;
  }
});
