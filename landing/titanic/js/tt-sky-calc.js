// Bầu trời thật đêm 14-15/4/1912 tại 41°46'B 50°14'T (vị trí Titanic lúc va chạm, biên bản điều tra Anh/Mỹ): sao sáng theo toạ độ xích đạo (tạo độ J2000 gần đúng, thêm tuế sai về 1912),
// hành tinh và Trăng lấy từ astronomy-engine (MIT) mà trang Vũ Trụ đã dùng (vt-ephem.js nạp ../vu-tru/lib/astronomy.browser.min.js); lỗi tải thì chỉ còn sao.
// Giờ tàu -> UTC: 02:20 giờ tàu = 05:18 GMT nên cộng 2 giờ 58 phút. Không dùng three.js (để panel dùng được).
export const LAT = 41.77, LON = -50.23, HEADING = 265, OFFSET_MIN = 178;
// [tên, RA giờ, Dec độ, cấp sao]
export const STARS = [['Sirius', 6.752, -16.716, -1.46], ['Canopus', 6.399, -52.696, -0.74], ['Arcturus', 14.261, 19.182, -0.05], ['Vega', 18.616, 38.784, 0.03], ['Capella', 5.278, 45.998, 0.08],
  ['Rigel', 5.242, -8.202, 0.13], ['Procyon', 7.655, 5.225, 0.34], ['Betelgeuse', 5.919, 7.407, 0.5], ['Altair', 19.846, 8.868, 0.77], ['Aldebaran', 4.599,
    16.509, 0.85], ['Antares', 16.49, -26.432, 1.06],
  ['Spica', 13.42, -11.161, 1.04], ['Pollux', 7.755, 28.026, 1.14], ['Fomalhaut', 22.961, -29.622, 1.16], ['Deneb', 20.69, 45.28, 1.25], ['Regulus', 10.139,
    11.967, 1.35], ['Castor', 7.577, 31.888, 1.58],
  ['Bellatrix', 5.419, 6.35, 1.64], ['Polaris', 2.53, 89.264, 1.98], ['Dubhe', 11.062, 61.751, 1.79], ['Alioth', 12.9, 55.96, 1.77], ['Mizar', 13.399, 54.925, 2.27], ['Alkaid', 13.792, 49.313, 1.86],
  ['Merak', 11.031, 56.382, 2.37], ['Phecda', 11.897, 53.695, 2.44], ['Megrez', 12.257, 57.033, 3.31], ['Kochab', 14.845, 74.156, 2.08], ['Alphard', 9.46, -8.659, 2.0], ['Hamal', 2.119, 23.463, 2.0],
  ['Algol', 3.136, 40.956, 2.1], ['Mirfak', 3.405, 49.861, 1.8], ['Alnilam', 5.603, -1.202, 1.69], ['Alnitak', 5.679, -1.943, 1.77], ['Mintaka', 5.533, -0.299, 2.23], ['Saiph', 5.796, -9.67, 2.06],
  ['Denebola', 11.818, 14.572, 2.14], ['Rasalhague', 17.582, 12.56, 2.08], ['Shaula', 17.56, -37.104, 1.63], ['Eltanin', 17.943, 51.489, 2.23], ['Schedar',
    0.675, 56.537, 2.23], ['Caph', 0.153, 59.15, 2.27],
  ['Alpheratz', 0.14, 29.091, 2.06], ['Mirach', 1.162, 35.621, 2.05], ['Diphda', 0.726, -17.987, 2.04], ['Enif', 21.736, 9.875, 2.38], ['Markab', 23.079,
    15.205, 2.49], ['Scheat', 23.063, 28.083, 2.42],
  ['Algieba', 10.333, 19.842, 2.28], ['Alphecca', 15.578, 26.715, 2.23], ['Nunki', 18.921, -26.297, 2.05], ['Sadr', 20.37, 40.257, 2.2], ['Albireo', 19.512, 27.96, 3.1], ['Menkar', 3.038, 4.09, 2.5],
  ['Pleiades', 3.79, 24.1, 1.6], ['Cor Caroli', 12.934, 38.318, 2.9], ['Zubenelgenubi', 14.848, -16.042, 2.75], ['Kaus Australis', 18.403, -34.385, 1.85], ['Hadar', 14.064, -60.373, 0.6]];
const D2R = Math.PI / 180, wrap = (d) => ((d % 360) + 360) % 360;
export const utcOf = (T) => new Date(Date.UTC(1912, 3, 14) + (T + OFFSET_MIN) * 60000);                       // T = phút từ 00:00 ngày 14/4 giờ tàu
export const jd = (d) => d.getTime() / 86400000 + 2440587.5;
// RA/Dec (J2000) -> độ cao/phương vị (độ, phương vị từ Bắc qua Đông) tại thời điểm d; precess: tuế sai tuyến tính về năm của d
export function horizon(raH, dec, d, precess = true) {
  const t = jd(d) - 2451545; let ra = raH * 15, de = dec;
  if (precess) { const y = t / 365.25, a = ra * D2R, dd = de * D2R; ra += ((46.1 + 20.04 * Math.sin(a) * Math.tan(dd)) * y) / 3600; de += (20.04 * Math.cos(a) * y) / 3600; }
  const lst = wrap(280.46061837 + 360.98564736629 * t + LON), H = (lst - ra) * D2R, p = LAT * D2R, q = de * D2R;
  const alt = Math.asin(Math.sin(p) * Math.sin(q) + Math.cos(p) * Math.cos(q) * Math.cos(H));
  return { alt: alt / D2R, az: wrap(Math.atan2(-Math.cos(q) * Math.sin(H), Math.sin(q) * Math.cos(p) - Math.cos(q) * Math.cos(H) * Math.sin(p)) / D2R) };
}
// hướng trên vòm trời trong hệ tàu (mũi +x, mạn phải +z, y lên); r = phương vị so với hướng mũi theo chiều kim đồng hồ
export const toShip = (alt, az, out = [0, 0, 0]) => { const r = (az - HEADING) * D2R, a = alt * D2R;
  out[0] = Math.cos(a) * Math.cos(r); out[1] = Math.sin(a); out[2] = Math.cos(a) * Math.sin(r); return out; };
let lib = null;
export const loadAstro = () => (lib ||= new Promise((res) => {
  if (window.Astronomy) return res(window.Astronomy); const s = document.createElement('script'); s.src = '../vu-tru/lib/astronomy.browser.min.js';
  s.onload = () => res(window.Astronomy || null); s.onerror = () => res(null); document.head.appendChild(s);
}));
const OBS = (A) => new A.Observer(LAT, LON, 0);
export function bodyHz(A, name, d) { const e = A.Equator(A.Body[name], d, OBS(A), true, true), z = A.Horizon(d, OBS(A), e.ra, e.dec, 'normal'); return { alt: z.altitude, az: z.azimuth }; }
export function moonInfo(A, d) { const z = bodyHz(A, 'Moon', d), il = A.Illumination(A.Body.Moon, d); return { ...z, frac: il.phase_fraction }; }
export const PLANETS = [['Venus', -3.8], ['Mars', 1.3], ['Jupiter', -2.4], ['Saturn', 0.1]];
