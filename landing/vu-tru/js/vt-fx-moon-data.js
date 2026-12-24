// Siêu trăng: trăng tròn nằm trong 90% phía cận điểm của chính vòng quỹ đạo đó, tức (viễn - d) / (viễn - cận) >= 0,9 (cách gọi phổ biến).
// Kèm số thật cho cảnh so sánh: trăng tròn gần/xa nhất năm, giờ mọc/lặn ở Hà Nội và TP. Hồ Chí Minh.
import { VN, obs } from './vt-fx-astro.js';
import { atHour, DAY } from './vt-events-time.js';
import { fmtT } from './vt-fx-i18n.js';

export const MEAN = 384400;
const AUKM = 149597870.7,
  HOUR = 3600000;
const A = () => window.Astronomy;
const distKm = (d) => A().GeoVector(A().Body.Moon, d, true).Length() * AUKM;
const nextFull = (from) => A().SearchMoonPhase(180, from, 40).date;

export function supermoonScore(d) {
  let a = A().SearchLunarApsis(new Date(d.getTime() - 40 * DAY));
  const near = [null, null]; // [cận, viễn] gần thời điểm d nhất
  while (a.time.date.getTime() < d.getTime() + 40 * DAY) {
    const cur = near[a.kind];
    if (!cur || Math.abs(a.time.date - d) < Math.abs(cur.time.date - d)) near[a.kind] = a;
    a = A().NextLunarApsis(a);
  }
  const [pe, ap] = near;
  return (ap.dist_km - distKm(d)) / (ap.dist_km - pe.dist_km);
}
const yearCache = {};
// khoảng cách trăng tròn gần nhất và xa nhất trong năm dương lịch (giờ VN)
export function fullMoonRange(year) {
  if (yearCache[year]) return yearCache[year];
  const end = Date.UTC(year + 1, 0, 1) - 7 * HOUR,
    all = [];
  for (let d = nextFull(new Date(Date.UTC(year, 0, 1) - 7 * HOUR)); d.getTime() < end; d = nextFull(new Date(d.getTime() + 20 * DAY)))
    all.push(distKm(d));
  return (yearCache[year] = { min: Math.min(...all), max: Math.max(...all) });
}
const vnParts = (d) => {
  const x = new Date(d.getTime() + 7 * HOUR);
  return [x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()];
};
export const num = (n, lang) => Math.round(n).toLocaleString(lang === 'en' ? 'en-GB' : 'vi-VN');

export function supermoonEvent(at) {
  const km = distKm(at),
    year = vnParts(at)[0],
    nearestOfYear = km <= fullMoonRange(year).min + 1,
    day = atHour(new Date(at.getTime() - 6 * HOUR), 0, 0); // tối gần giờ tròn nhất
  return {
    key: 'sieu-trang-' + vnParts(at).join('-'),
    name: { vi: 'Siêu trăng', en: 'Supermoon' },
    at,
    day,
    start: atHour(day, -1, 17),
    end: atHour(day, 1, 8),
    dark: true,
    night: true,
    rank: 3,
    icon: 'moon',
    sub: nearestOfYear
      ? { vi: 'Trăng tròn gần Trái Đất nhất năm ' + year, en: 'Closest full Moon to Earth in ' + year }
      : { vi: 'Trăng tròn cách ' + num(km, 'vi') + ' km', en: 'Full Moon at ' + num(km, 'en') + ' km' },
    opts: { at: at.getTime(), sm: 1 }
  };
}
export function supermoonEvents(now = new Date(), n = 3) {
  const out = [];
  let d = nextFull(new Date(now.getTime() - 4 * DAY));
  for (let i = 0; i < 30 && out.length < n; i++) {
    if (supermoonScore(d) >= 0.9) {
      const ev = supermoonEvent(d);
      if (ev.end >= now) out.push(ev);
    }
    d = nextFull(new Date(d.getTime() + 20 * DAY));
  }
  return out;
}
function riseSet(at, city) {
  const [y, m, d] = vnParts(new Date(at.getTime() - 6 * HOUR)),
    noon = new Date(Date.UTC(y, m, d, 5)),
    o = obs(city),
    rise = A().SearchRiseSet(A().Body.Moon, o, +1, noon, 1);
  if (!rise) return null;
  const set = A().SearchRiseSet(A().Body.Moon, o, -1, rise.date, 1),
    eq = A().Equator(A().Body.Moon, rise.date, o, true, true),
    az = A().Horizon(rise.date, o, eq.ra, eq.dec, 'normal').azimuth;
  return { rise: rise.date, set: set && set.date, az };
}
// số liệu cho bảng trong cảnh so sánh
export function supermoonFacts(at) {
  const km = distKm(at),
    year = vnParts(at)[0],
    { min, max } = fullMoonRange(year),
    cities = [VN.hn, VN.hcm].map((c) => ({ name: c.name, ...riseSet(at, c) })).filter((c) => c.rise);
  return { at, km, year, max, nearest: km <= min + 1, bigger: (max / km - 1) * 100, brighter: ((max / km) ** 2 - 1) * 100, cities };
}
const dm = (d) => {
  const [, m, day] = vnParts(d);
  return day + '/' + (m + 1);
};
// các dòng chữ vi/en; dot = màu vòng so sánh trong cảnh
export function supermoonLines(at) {
  const f = supermoonFacts(at),
    az = f.cities[0] ? f.cities[0].az : 90,
    tilt = az < 75 ? { vi: ' (chếch bắc)', en: ' (slightly north)' } : az > 105 ? { vi: ' (chếch nam)', en: ' (slightly south)' } : { vi: '', en: '' },
    lines = [
      {
        b: true,
        vi: 'Tròn lúc ' + fmtT(at) + ' ' + dm(at) + ' (giờ VN) · cách ' + num(f.km, 'vi') + ' km',
        en: 'Full at ' + fmtT(at) + ' ' + dm(at) + ' (VN time) · ' + num(f.km, 'en') + ' km away'
      },
      { dot: 'avg', vi: 'Trăng tròn trung bình: ' + num(MEAN, 'vi') + ' km', en: 'Average full Moon: ' + num(MEAN, 'en') + ' km' },
      { dot: 'far', vi: 'Trăng tròn xa nhất ' + f.year + ': ' + num(f.max, 'vi') + ' km', en: 'Farthest full Moon of ' + f.year + ': ' + num(f.max, 'en') + ' km' }
    ];
  f.cities.forEach((c) =>
    lines.push({
      vi: c.name.vi + ': trăng mọc ' + fmtT(c.rise) + ' ' + dm(c.rise) + (c.set ? ', lặn ' + fmtT(c.set) + ' ' + dm(c.set) : ''),
      en: c.name.en + ': moonrise ' + fmtT(c.rise) + ' ' + dm(c.rise) + (c.set ? ', moonset ' + fmtT(c.set) + ' ' + dm(c.set) : '')
    })
  );
  lines.push(
    {
      vi:
        'So với trăng tròn xa nhất năm: to hơn khoảng ' + num(f.bigger, 'vi') + '% đường kính, sáng hơn khoảng ' +
        num(f.brighter, 'vi') + '%. Mắt thường khó thấy khác nếu không so sánh.',
      en:
        'Against the farthest full Moon of the year: about ' + num(f.bigger, 'en') + '% wider and ' +
        num(f.brighter, 'en') + '% brighter. Hard to notice by eye without a comparison.'
    },
    { vi: 'Cách ngắm: nhìn về hướng đông' + tilt.vi + ' lúc trăng mới mọc.', en: 'How to watch: look east' + tilt.en + ' just after moonrise.' }
  );
  return { max: f.max, lines };
}
