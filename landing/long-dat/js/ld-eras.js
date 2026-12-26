// Cột địa tầng MINH HOẠ: độ sâu trên cột (0-300 m) ↔ tuổi (triệu năm). Mốc kỷ theo bảng niên đại quốc tế ICS (làm tròn); độ sâu chỉ là minh hoạ, đá thật không theo tỷ lệ này.
export const COL_MAX = 300;
export const PERIODS = [
  { id: 'dev-tu', ma: [0, 2.6], name: { vi: 'Kỷ Đệ Tứ (Băng hà)', en: 'Quaternary (Ice Age)' }, color: '#c4b697' },
  { id: 'neogen', ma: [2.6, 23], name: { vi: 'Kỷ Neogen', en: 'Neogene' }, color: '#b29873' },
  { id: 'paleogen', ma: [23, 66], name: { vi: 'Kỷ Paleogen', en: 'Paleogene' }, color: '#a38a6e' },
  { id: 'phan-trang', ma: [66, 145], name: { vi: 'Kỷ Phấn Trắng', en: 'Cretaceous' }, color: '#8f997f' },
  { id: 'jura', ma: [145, 201], name: { vi: 'Kỷ Jura', en: 'Jurassic' }, color: '#7d9096' },
  { id: 'trias', ma: [201, 252], name: { vi: 'Kỷ Trias', en: 'Triassic' }, color: '#9d6e60' },
  { id: 'permi', ma: [252, 299], name: { vi: 'Kỷ Permi', en: 'Permian' }, color: '#ab8260' },
  { id: 'than-da', ma: [299, 359], name: { vi: 'Kỷ Than đá', en: 'Carboniferous' }, color: '#5f675d' },
  { id: 'devon', ma: [359, 419], name: { vi: 'Kỷ Devon', en: 'Devonian' }, color: '#80778a' },
  { id: 'silur', ma: [419, 444], name: { vi: 'Kỷ Silur', en: 'Silurian' }, color: '#6e8884' },
  { id: 'ordovic', ma: [444, 485], name: { vi: 'Kỷ Ordovic', en: 'Ordovician' }, color: '#5f7488' },
  { id: 'cambri', ma: [485, 539], name: { vi: 'Kỷ Cambri', en: 'Cambrian' }, color: '#8a6a70' }
];
// điểm nối (độ sâu cột m, triệu năm): nội suy tuyến tính giữa hai điểm; ranh giới kỷ nằm ở các điểm này
const PTS = [
  [0, 0],
  [10, 2.6],
  [25, 23],
  [60, 66],
  [100, 145],
  [140, 201],
  [160, 252],
  [185, 299],
  [205, 359],
  [240, 419],
  [258, 444],
  [275, 485],
  [300, 539]
];
export function maAt(d) {
  const x = Math.max(0, Math.min(COL_MAX, d));
  for (let i = 1; i < PTS.length; i++)
    if (x <= PTS[i][0]) {
      const [d0, a0] = PTS[i - 1],
        [d1, a1] = PTS[i];
      return a0 + ((x - d0) / (d1 - d0)) * (a1 - a0);
    }
  return PTS[PTS.length - 1][1];
}
export function dAtMa(ma) {
  const x = Math.max(0, Math.min(539, ma));
  for (let i = 1; i < PTS.length; i++)
    if (x <= PTS[i][1]) {
      const [d0, a0] = PTS[i - 1],
        [d1, a1] = PTS[i];
      return d0 + ((x - a0) / (a1 - a0)) * (d1 - d0);
    }
  return COL_MAX;
}
export const periodAt = (ma) => PERIODS.find((p) => ma < p.ma[1]) || PERIODS[PERIODS.length - 1];
export const ICS_SOURCE = { title: 'ICS: International Chronostratigraphic Chart', url: 'https://stratigraphy.org/chart' };
