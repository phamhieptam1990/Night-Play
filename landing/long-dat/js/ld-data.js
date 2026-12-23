// Dữ liệu loài/tầng Lòng Đất: nạp zones.json (tầng + điểm gặp), chuẩn hoá loài (kiểu chuyển động, khoảng y trong cảnh, ô "độ sâu/thời kỳ" của thẻ), tiện ích kích thước.
import { t, tr, S } from '../../kham-pha/engine/js/kp-state.js';
import { ZONES, zoneIdx, yOf, NZ, ZH, PMAX } from './ld-zones.js';
import { dAtMa } from './ld-eras.js';

export const PERSON_M = 1.7;
// kiểu chuyển động (khoá từ điển move.*) và kiểu hình khối dự phòng theo nhóm; vài loài ghi riêng
const GROUP_MOVE = {
  giun: 'worm',
  'con-trung': 'crawl',
  thu: 'walk4',
  doi: 'fly',
  ca: 'swim',
  'luong-cu': 'swim',
  nhen: 'crawl',
  chim: 'fly',
  'giap-xac': 'swim',
  'khung-long': 'fossil',
  'thu-hoa-thach': 'fossil',
  'ca-co': 'fossil',
  'bo-ba-thuy': 'fossil'
};
const ID_MOVE = { 'de-dui': 'hop', 'kien-cat-la': 'crawl', olm: 'swim', 'chuot-chui': 'burrow', 'moi-macrotermes': 'crawl' };
export const EYES = new Set(['thu', 'doi', 'chim']); // nhóm có mắt phản sáng khi bị đèn pin rọi
export async function loadZones() {
  try {
    const j = await (await fetch('data/zones.json')).json();
    return { zones: j.zones, byId: Object.fromEntries(j.zones.map((z) => [z.id, z])), encounters: j.encounters || [], note: j.note };
  } catch (e) {
    return { zones: [], byId: {}, encounters: [], note: null };
  }
}
const fmtNum = (n, d = 1) => n.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: d });
export const fmtMa = (ma) => (ma < 1 ? fmtNum(ma, 3) : fmtNum(ma, ma < 10 ? 1 : 0)) + ' ' + t('ld.maUnit');
export const fmtDepth = (m) => (m < 10 ? fmtNum(m, 1) : fmtNum(m, 0)) + ' m';
export function prepare(list) {
  for (const sp of list) {
    sp.move = ID_MOVE[sp.id] || GROUP_MOVE[sp.group] || 'crawl';
    sp.fossil = sp.zone === 'hoa-thach';
    sp.eyes = EYES.has(sp.group) && !sp.fossil;
    const z = ZONES[zoneIdx(sp.zone)];
    if (sp.fossil) {
      const ma = (sp.era.ma.from + sp.era.ma.to) / 2,
        d = dAtMa(ma);
      sp._y = [yOf(sp.zone, Math.max(0, d - 4)), yOf(sp.zone, d + 4)];
      sp.depthTile = () => ({
        label: t('ld.eraTile'),
        val: `${tr(sp.era.period)} · ${sp.era.ma.from === sp.era.ma.to ? '≈ ' + fmtMa(sp.era.ma.from) : fmtMa(sp.era.ma.from) + ' – ' + fmtMa(sp.era.ma.to)}`
      });
    } else {
      const lo = Math.max(z.from, sp.depth.min),
        hi = Math.min(z.to, Math.max(lo, sp.depth.max));
      sp._y = [yOf(sp.zone, lo), yOf(sp.zone, hi)];
      if (sp._y[0] === sp._y[1]) sp._y[1] = sp._y[0] - 0.8;
    }
    sp._yMid = (sp._y[0] + sp._y[1]) / 2;
  }
  return list;
}
export const lenM = (sp) => sp.size?.len_m || sp.size?.wingspan_m || 0.1;
// chiều dài hiển thị (đơn vị cảnh): hàm ĐƠN ĐIỆU TĂNG theo chiều dài thật nên loài nhỏ không to hơn loài lớn (chặn dưới/trên để còn thấy được)
export const displayLen = (m) => Math.max(0.6, Math.min(5.2, 2.0 * Math.pow(Math.max(m, 0.005), 0.36)));
export const modelId = (sp) => (sp.model ? sp.model.replace(/\.glb$/, '') : null);
export const posOfSp = (sp) => Math.round((-sp._yMid / (NZ * ZH)) * PMAX);
