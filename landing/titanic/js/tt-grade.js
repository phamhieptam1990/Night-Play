// Chấm màu theo Ngày / Hoàng hôn / Đêm: giá trị trộn vào TOD (tt-tod.js) nên chuyển giờ cũng chuyển mượt màu phim.
// gExp = độ phơi sáng; gSat/gCon = bão hoà/tương phản; gSh/gHi = màu bóng/sáng (cộng nhẹ, kiểu teal-orange); gVig/gGrain/gBloom/gFlare = hiệu ứng ống kính.
export const GRADE = {
  day: { mid: '#86a8cc', gExp: 1.0, gPre: 1.0, gSat: 0.9, gCon: 1.16, gSh: '#06141f', gHi: '#1a1204', gVig: 0.28, gGrain: 0.028, gBloom: 0.2, gFlare: 0.55, mist: 0.1 },
  dusk: { mid: '#c27a52', gExp: 0.88, gPre: 1.12, gSat: 1.0, gCon: 1.12, gSh: '#0c0a10', gHi: '#2a1400', gVig: 0.42, gGrain: 0.034, gBloom: 0.3, gFlare: 0.9, mist: 0.16 },
  night: { mid: '#0a1630', gExp: 1.3, gPre: 1.25, gSat: 1.0, gCon: 1.12, gSh: '#00101e', gHi: '#241006', gVig: 0.5, gGrain: 0.045, gBloom: 0.38, gFlare: 0.0, mist: 0.22 }
};
export const GRADE_COLS = ['gSh', 'gHi', 'mid'], GRADE_NUMS = ['gExp', 'gPre', 'gSat', 'gCon', 'gVig', 'gGrain', 'gBloom', 'gFlare', 'mist'];
export function mergeGrade(TOD) { Object.keys(GRADE).forEach((k) => Object.assign(TOD[k], GRADE[k])); }
