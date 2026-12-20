// Tính thiên văn cho hiện tượng (astronomy-engine): danh sách nhật/nguyệt thực, tầm nhìn từ Việt Nam, vị trí chân trời, trục bóng Mặt Trăng.
import { THREE, geoVec, KM, AU_R, D2R } from './vt-fx-view.js';
const A = () => window.Astronomy,
  AUKM = 149597870.7;
export const VN = {
  hn: { name: { vi: 'Hà Nội', en: 'Hanoi' }, lat: 21.03, lon: 105.85 },
  hcm: { name: { vi: 'TP. Hồ Chí Minh', en: 'Ho Chi Minh City' }, lat: 10.78, lon: 106.7 }
};
export const obs = (o) => new (A().Observer)(o.lat, o.lon, 10);
export const SOLAR_KIND = {
  total: { vi: 'toàn phần', en: 'total' },
  annular: { vi: 'hình khuyên', en: 'annular' },
  partial: { vi: 'một phần', en: 'partial' },
  hybrid: { vi: 'lai', en: 'hybrid' }
};
export const LUNAR_KIND = {
  total: { vi: 'toàn phần', en: 'total' },
  partial: { vi: 'một phần', en: 'partial' },
  penumbral: { vi: 'nửa tối', en: 'penumbral' }
};
// nhật thực địa phương cùng sự kiện toàn cầu (trong ±1 ngày) hoặc null
export function localOf(peakDate, o) {
  try {
    const e = A().SearchLocalSolarEclipse(new Date(peakDate.getTime() - 86400000), obs(o));
    if (Math.abs(e.peak.time.date - peakDate) > 86400000) return null;
    const alt = [e.partial_begin, e.peak, e.partial_end].map((x) => x.altitude),
      up = Math.max(...alt) > 0;
    return {
      kind: e.kind,
      obsc: e.obscuration,
      peak: e.peak.time.date,
      alt: e.peak.altitude,
      visible: up,
      begin: e.partial_begin.time.date,
      end: e.partial_end.time.date
    };
  } catch (e) {
    return null;
  }
}
export const globalInfo = (e) => ({
  kind: e.kind,
  date: e.peak.date,
  lat: e.latitude,
  lon: e.longitude,
  hn: localOf(e.peak.date, VN.hn),
  hcm: localOf(e.peak.date, VN.hcm)
});
export function solarList(from, n = 5) {
  const out = [];
  let e = A().SearchGlobalSolarEclipse(from);
  while (out.length < n) {
    out.push(globalInfo(e));
    e = A().NextGlobalSolarEclipse(e.peak);
  }
  return out;
}
export const solarAt = (d) => globalInfo(A().SearchGlobalSolarEclipse(d));
export function lunarInfo(e) {
  const d = e.peak.date,
    h = horiz('Moon', d, VN.hn);
  return {
    kind: e.kind,
    date: d,
    sdPen: e.sd_penum,
    sdPar: e.sd_partial,
    sdTot: e.sd_total,
    obsc: e.obscuration,
    vnAlt: h.alt,
    vnVisible: h.alt > 0
  };
}
export function lunarList(from, n = 5) {
  const out = [];
  let e = A().SearchLunarEclipse(from);
  while (out.length < n) {
    out.push(lunarInfo(e));
    e = A().NextLunarEclipse(e.peak);
  }
  return out;
}
// toạ độ chân trời (độ) của thiên thể tại người quan sát; kèm khoảng cách km, bán kính góc (rad)
export function horiz(name, date, o) {
  const ob = obs(o),
    eq = A().Equator(A().Body[name], date, ob, true, true),
    h = A().Horizon(date, ob, eq.ra, eq.dec, 'normal'),
    dist = eq.dist * AUKM;
  return {
    az: h.azimuth,
    alt: h.altitude,
    dist,
    rad: name === 'Sun' ? Math.asin(696000 / dist) : name === 'Moon' ? Math.asin(1737.4 / dist) : 0,
    ra: eq.ra,
    dec: eq.dec
  };
}
export const dirAzAlt = (az, alt, out = new THREE.Vector3()) =>
  out.set(Math.sin(az * D2R) * Math.cos(alt * D2R), Math.sin(alt * D2R), -Math.cos(az * D2R) * Math.cos(alt * D2R));
// điểm trên mặt Trái Đất mà trục bóng Mặt Trăng chạm (hệ cảnh); nếu trượt thì điểm gần trục nhất. Trả {p, hit, S, M}
export function shadowAxis(date) {
  const S = geoVec(A().Body.Sun, date),
    M = geoVec(A().Body.Moon, date),
    u = M.clone().sub(S).normalize();
  const b = 2 * M.dot(u),
    c = M.lengthSq() - 1,
    disc = b * b - 4 * c;
  if (disc >= 0) {
    const tau = (-b - Math.sqrt(disc)) / 2;
    return { p: M.clone().addScaledVector(u, tau), hit: true, S, M };
  }
  return { p: M.clone().addScaledVector(u, -M.dot(u)).normalize(), hit: false, S, M };
}
// tỉ lệ diện tích đĩa bán kính R bị đĩa bán kính r che (cách nhau d, rad)
export function overlap(R, r, d) {
  if (d >= R + r) return 0;
  if (d <= Math.abs(R - r)) return r < R ? (r * r) / (R * R) : 1;
  const a = Math.acos((d * d + R * R - r * r) / (2 * d * R)),
    b = Math.acos((d * d + r * r - R * R) / (2 * d * r));
  return Math.min(
    1,
    (R * R * a + r * r * b - 0.5 * Math.sqrt(Math.max(0, (-d + r + R) * (d + r - R) * (d - r + R) * (d + r + R)))) / (Math.PI * R * R)
  );
}
export { KM, AU_R };
