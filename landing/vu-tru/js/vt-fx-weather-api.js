// Thời tiết thật (Open-Meteo, không cần khoá): lấy "hiện tại" tại một toạ độ, đổi mã WMO thành kiểu hiệu ứng + nhãn vi/en. Lỗi mạng -> null (không hiệu ứng).
const CACHE = new Map(), TTL = 10 * 60 * 1000;
// [mã WMO] -> [kiểu, mức 0..1, nhãn vi, nhãn en]
const WMO = { 0: ['clear', 0, 'Trời quang', 'Clear'], 1: ['clear', 0, 'Gần như quang', 'Mostly clear'], 2: ['clear', 0, 'Có mây', 'Partly cloudy'], 3: ['clear', 0, 'Nhiều mây', 'Overcast'],
  45: ['fog', 0.7, 'Sương mù', 'Fog'], 48: ['fog', 0.9, 'Sương mù đóng băng', 'Rime fog'], 51: ['rain', 0.3, 'Mưa phùn nhẹ', 'Light drizzle'], 53: ['rain', 0.4, 'Mưa phùn', 'Drizzle'],
    55: ['rain', 0.5, 'Mưa phùn dày', 'Dense drizzle'],
  56: ['rain', 0.4, 'Mưa phùn lạnh', 'Freezing drizzle'], 57: ['rain', 0.5, 'Mưa phùn lạnh', 'Freezing drizzle'], 61: ['rain', 0.45, 'Mưa nhẹ', 'Light rain'], 63: ['rain', 0.7, 'Mưa vừa',
    'Moderate rain'], 65: ['rain', 1, 'Mưa to', 'Heavy rain'],
  66: ['rain', 0.6, 'Mưa lạnh', 'Freezing rain'], 67: ['rain', 0.9, 'Mưa lạnh to', 'Heavy freezing rain'], 71: ['snow', 0.4, 'Tuyết nhẹ', 'Light snow'], 73: ['snow', 0.7, 'Tuyết rơi',
    'Snow'], 75: ['snow', 1, 'Tuyết dày', 'Heavy snow'],
  77: ['snow', 0.4, 'Hạt tuyết', 'Snow grains'], 80: ['rain', 0.5, 'Mưa rào nhẹ', 'Light showers'], 81: ['rain', 0.75, 'Mưa rào', 'Showers'], 82: ['rain', 1, 'Mưa rào lớn',
    'Violent showers'],
  85: ['snow', 0.5, 'Tuyết rào', 'Snow showers'], 86: ['snow', 0.9, 'Tuyết rào dày', 'Heavy snow showers'], 95: ['storm', 0.8, 'Giông', 'Thunderstorm'], 96: ['storm', 0.9,
    'Giông kèm mưa đá', 'Thunderstorm, hail'], 99: ['storm', 1, 'Giông mưa đá lớn', 'Severe thunderstorm, hail'] };
export const KINDS = {
  clear: { vi: 'Quang', en: 'Clear' }, snow: { vi: 'Tuyết', en: 'Snow' }, rain: { vi: 'Mưa', en: 'Rain' }, storm: { vi: 'Giông', en: 'Storm' }, fog: { vi: 'Sương mù', en: 'Fog' }
};
// vài thành phố để gắn tên vào chip (gần nhất trong 120 km), ngoài ra chỉ hiện toạ độ
const CITIES = [['Hà Nội', 'Hanoi', 21.03, 105.85], ['TP. Hồ Chí Minh', 'Ho Chi Minh City', 10.78, 106.7], ['Đà Nẵng', 'Da Nang', 16.05, 108.2], ['Hạ Long', 'Ha Long', 20.95, 107.08],
  ['Sa Pa', 'Sa Pa', 22.34, 103.84],
  ['Huế', 'Hue', 16.46, 107.59], ['Hội An', 'Hoi An', 15.88, 108.33], ['Đà Lạt', 'Da Lat', 11.94, 108.44], ['Reykjavík', 'Reykjavik', 64.15, -21.94], ['Oslo', 'Oslo', 59.91, 10.75],
    ['Tromsø', 'Tromso', 69.65, 18.96],
  ['Bangkok', 'Bangkok', 13.75, 100.5], ['Tokyo', 'Tokyo', 35.68, 139.69], ['Sapporo', 'Sapporo', 43.06, 141.35], ['Seoul', 'Seoul', 37.57, 126.98], ['Paris', 'Paris', 48.86, 2.35],
    ['London', 'London', 51.51, -0.13],
  ['Rome', 'Rome', 41.9, 12.5], ['Cairo', 'Cairo', 30.04, 31.24], ['Nairobi', 'Nairobi', -1.29, 36.82], ['New York', 'New York', 40.71, -74.0], ['Cusco', 'Cusco', -13.53, -71.97], ['Sydney',
    'Sydney', -33.87, 151.21], ['Auckland', 'Auckland', -36.85, 174.76]];
export const CITY_LIST = CITIES.map(([vi, en, lat, lon]) => ({ name: { vi, en }, lat, lon }));
const dist = (a, b, c, d) => Math.hypot(a - c, (b - d) * Math.cos((a * Math.PI) / 180)) * 111;
export function placeName(lat, lon) {
  let best = null, bd = 120; for (const c of CITY_LIST) { const d = dist(lat, lon, c.lat, c.lon); if (d < bd) { bd = d; best = c; } }
  return best ? best.name : { vi: lat.toFixed(1) + '°, ' + lon.toFixed(1) + '°', en: lat.toFixed(1) + '°, ' + lon.toFixed(1) + '°' };
}
export function decode(code, extra = {}) { const w = WMO[code] || WMO[0]; let kind = w[0], k = w[1];
  if (kind === 'clear' && (extra.snowfall || 0) > 0.05) { kind = 'snow'; k = 0.4; } return { kind, k, label: { vi: w[2], en: w[3] }, code }; }
// độ u ám 0..1 để chỉnh trời cảnh cho khớp: mưa/giông/sương/tuyết = xám dày; có mây theo cloud_cover; quang = 0
export function overcastOf(w) {
  if (!w) return 0; const c = (w.cloud || 0) / 100; let o = Math.max(0, Math.min(0.9, (c - 0.25) / 0.65 * 0.9));
  if (w.code === 3) o = Math.max(o, 0.85); else if (w.code === 2) o = Math.max(o, 0.4);
  if (w.kind === 'rain' || w.kind === 'storm') o = Math.max(o, 0.8 + 0.2 * w.k); else if (w.kind === 'snow') o = Math.max(o, 0.75); else if (w.kind === 'fog') o = Math.max(o, 0.7);
  return Math.min(1, o);
}
export async function fetchWeather(lat, lon) {
  const key = lat.toFixed(1) + ',' + lon.toFixed(1), hit = CACHE.get(key); if (hit && Date.now() - hit.t < TTL) return hit.v;
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 7000);
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(3) + '&longitude=' + lon.toFixed(3) + '&current=temperature_2m,weather_code,is_day,wind_speed_10m,precipitation,snowfall,cloud_cover&timezone=auto', { signal: ac.signal });
    if (!r.ok) throw new Error('http ' + r.status); const c = (await r.json()).current; if (!c) throw new Error('empty');
    const d = decode(c.weather_code, { snowfall: c.snowfall }), v = { ...d, temp: c.temperature_2m, isDay: !!c.is_day, wind: c.wind_speed_10m || 0, precip: c.precipitation || 0,
      cloud: c.cloud_cover || 0, lat, lon, at: Date.now() };
    CACHE.set(key, { t: Date.now(), v }); return v;
  } catch (e) { return null; } finally { clearTimeout(to); }
}
