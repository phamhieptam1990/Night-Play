// Định dạng số liệu thiên thể theo ngôn ngữ hiện tại. Mỗi hàm trả chuỗi (đã có đơn vị khi cần).
import { S, t } from './vt-ui-state.js';

export const num = (n, max = 1, min = 0) => new Intl.NumberFormat(S.lang, { maximumFractionDigits: max, minimumFractionDigits: min }).format(n);
export function dist(km) {
  if (km >= 1e9) return num(km / 1e9, 2) + ' ' + t('unit.bkm');
  if (km >= 1e6) return num(km / 1e6, 1) + ' ' + t('unit.mkm');
  return num(km, 0) + ' ' + t('unit.km');
}
export function dia(km) { return km < 1 ? num(km * 1000, 0) + ' m' : num(km, 0) + ' ' + t('unit.km'); }
export const diaVal = (km) => (km < 1 ? num(km * 1000, 0) : km >= 1e6 ? num(km / 1e6, 2) : num(km, 0));
export const diaUnit = (km) => (km < 1 ? 'm' : km >= 1e6 ? t('unit.mkm') : t('unit.km'));
export const gVal = (g) => num(g, g < 0.01 ? 5 : g < 10 ? 2 : 1);
export const gFactor = (g) => num(g / 9.80665, g / 9.80665 < 0.01 ? 5 : 2);
export function day(h) { return h < 48 ? num(h, 1) + ' ' + t('unit.h') : num(h / 24, 1) + ' ' + t('unit.d'); }
export const dayVal = (h) => (h < 48 ? num(h, 1) : num(h / 24, 1));
export const dayUnit = (h) => (h < 48 ? t('unit.h') : t('unit.dS'));
export function year(d) { return d < 730 ? num(d, 1) + ' ' + t('unit.d') : num(d / 365.25, 1) + ' ' + t('unit.y'); }
export const temp = (c) => num(c, 0) + ' ' + t('unit.c');
export const earthX = (n) => (n >= 100 ? num(n, 0) : n >= 1 ? num(n, 2) : n >= 0.001 ? num(n, 4) : '< 0,001');
export function massX(n) { return n < 0.0001 ? num(n * 5.972e24, 0, 0).replace(/\s/g, ' ') + ' kg' : earthX(n) + ' ' + (S.lang === 'vi' ? 'Trái Đất' : 'Earths'); }
