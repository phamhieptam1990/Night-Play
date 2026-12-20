// Hiện tượng "Bốn mùa": trục Trái Đất nghiêng 23,4° theo ngày thật, ranh ngày/đêm đổi góc, băng tuyết tiến/lùi theo mùa. Thanh thời gian = một năm; nút nhảy tới Đông chí / Xuân phân / Hạ chí / Thu phân.
import { THREE, geoVec } from './vt-fx-view.js';
import { fx } from './vt-fx.js';
import { createGlobeScene, dayStart } from './vt-fx-season-globe.js';
import { createSnowCover, winterN } from './vt-fx-season-snow.js';
import { L, fmtDate } from './vt-fx-i18n.js';
import { stampEvent } from './vt-fx-weather-ui.js';

let S = null;
const A = () => window.Astronomy;
const seasonsOf = (y) => { const s = A().Seasons(y); return { dec: s.dec_solstice.date, mar: s.mar_equinox.date, jun: s.jun_solstice.date, sep: s.sep_equinox.date }; };
const VIEWS = [['dec', { vi: 'Đông chí', en: 'Dec solstice' }], ['mar', { vi: 'Xuân phân', en: 'March equinox' }], ['jun', { vi: 'Hạ chí', en: 'June solstice' }], ['sep', { vi: 'Thu phân',
  en: 'Sept equinox' }]];
const NAME = (wn) => (Math.abs(wn) < 0.35 ? { vi: 'chuyển mùa (xuân/thu)', en: 'transition (spring/autumn)' } : wn > 0 ? { vi: 'đông ở Bắc bán cầu, hè ở Nam',
  en: 'winter in the north, summer in the south' } : { vi: 'hè ở Bắc bán cầu, đông ở Nam', en: 'summer in the north, winter in the south' });

fx.register('bon-mua', {
  group: 'weather', real: true, title: { vi: 'Bốn mùa', en: 'The four seasons' },
  blurb: { vi: 'Kéo thanh thời gian qua một năm: trục Trái Đất nghiêng, ranh ngày/đêm đổi góc, băng tuyết tiến lùi theo mùa. Phần băng là ước lượng (mô phỏng).',
    en: 'Scrub through a year: the tilted axis, the day/night line changing angle, snow and ice advancing and retreating. Ice cover is an estimate (simulated).' },
  views: () => VIEWS.map(([id, label]) => ({ id, label })),
  setView(id) { if (!S) return; const d = seasonsOf(S.year)[id]; fx.clock.date = d; fx.clock.playing = false; },
  async enter(ctx, opts) {
    const y = new Date().getUTCFullYear(); S = { year: y, ctx, seen: 0, lastBase: null };
    S.g = await createGlobeScene(ctx, { dist: 4.2, pitch: 0.42 }); S.snow = await createSnowCover(S.g.globe);
    fx.clock.min = Date.UTC(y, 0, 1); fx.clock.max = Date.UTC(y, 11, 31, 23); fx.clock.rate = 86400 * 6; fx.clock.playing = false; fx.clock.date = new Date(opts.at ? +opts.at : Date.now());
  },
  update(dt, t, ctx, clock) {
    if (!S) return; const g = S.g, dd = new Date(dayStart(clock.date.getTime())); g.setDate(dd);
    const sun = geoVec(A().Body.Sun, dd).normalize(), wn = winterN(dd); S.snow.set(wn, -wn, sun);
    const perp = new THREE.Vector3(-sun.z, 0, sun.x).normalize(), c = sun.clone().multiplyScalar(0.7).addScaledVector(perp, 0.714).normalize(), base = Math.atan2(c.x, c.z);
    if (S.lastBase == null) g.st.yaw = base; else g.st.yaw += Math.atan2(Math.sin(base - S.lastBase), Math.cos(base - S.lastBase)); S.lastBase = base;
      S.dec = Math.asin(sun.y) * 180 / Math.PI; S.wn = wn;
    g.update(dt); S.seen += dt; if (S.seen > 10 && !S.st) { S.st = 1; stampEvent('bon-mua', 'Bốn mùa', 'The four seasons', 'globe'); }
  },
  render() { return S ? S.g.render() : false; },
  status() { if (!S) return ''; const d = fx.clock.date, dec = S.dec, ns = dec >= 0 ? 'N' : 'S';
    return L({ vi: fmtDate(d, { day: 'numeric', month: 'long' }) + ' · Mặt Trời chiếu thẳng ở ' + Math.abs(dec).toFixed(1).replace('.',
      ',') + '° ' + (dec >= 0 ? 'Bắc' : 'Nam') + ' · ' + L(NAME(S.wn)) + ' · băng tuyết là ước lượng',
      en: fmtDate(d, { day: 'numeric', month: 'long' }) + ' · Sun overhead at ' + Math.abs(dec).toFixed(1) + '°' + ns + ' · ' + L(NAME(S.wn)) + ' · ice cover is an estimate' }); },
  exit() { if (!S) return; S.snow.dispose(); S.g.dispose(); S = null; }
});
