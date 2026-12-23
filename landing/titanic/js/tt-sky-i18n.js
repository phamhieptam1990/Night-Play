// Câu mô tả bầu trời thật lúc T cho thẻ mốc Đêm định mệnh (vi/en), tính từ tt-sky-calc.js; null nếu thư viện thiên văn chưa tải được.
import { loadAstro, utcOf, moonInfo, bodyHz, PLANETS } from './tt-sky-calc.js';
const DIR = { vi: ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'], en: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'] };
const dirOf = (az, lang) => DIR[lang][Math.round(az / 45) % 8], VN = { Venus: 'Sao Kim', Mars: 'Sao Hoả', Jupiter: 'Sao Mộc', Saturn: 'Sao Thổ' };
// câu mô tả bầu trời thật lúc T (null nếu thư viện chưa tải được); dùng ở thẻ mốc 23:40 và 02:20
export async function skyNote(T, lang = 'vi') {
  const A = await loadAstro();
  if (!A) return null;
  const d = utcOf(T), m = moonInfo(A, d), up = PLANETS.map(([n]) => [n, bodyHz(A, n, d)]).filter(([, z]) => z.alt > 3).sort((a, b) => b[1].alt - a[1].alt);
  const L = lang === 'en' ? 'en' : 'vi', pct = Math.round(m.frac * 100), pl = up.map(([n, z]) => (L === 'en' ? n : VN[n]) + ' ' + Math.round(z.alt) + '° ' + dirOf(z.az, L)).join(', ');
  const below = m.alt < 0;
  if (L === 'en') {
    return `Real sky (astronomical calculation, 41°46'N 50°14'W): the Moon is a ${pct}% crescent ${below ? 'below the horizon, so no moonlight' : 'barely above the horizon'}; `
      + (pl ? 'planets up: ' + pl : 'no bright planet above the horizon') + '.';
  }
  return `Bầu trời thật (tính từ thiên văn, 41°46'B 50°14'T): Trăng khuyết ${pct}% ${below ? 'đang dưới chân trời nên không có ánh trăng' : 'mới nhô lên sát chân trời'}; `
    + (pl ? 'hành tinh nhìn thấy: ' + pl : 'không có hành tinh sáng trên chân trời') + '.';
}
