// Thẻ thông tin RMS Carpathia (Đêm định mệnh, mốc bình minh). Số liệu theo biên bản điều tra 1912 + tài liệu công khai; mục nào là ước tính ghi rõ.
import { h } from './tt-dom.js';

export const CARP_IDS = new Set(['t-15-0400', 't-15-0830']);
const D = {
  vi: {
    close: 'Đóng', t: 'Tàu Carpathia', s: 'Hãng Cunard, đóng năm 1903; dài khoảng 165 m, một ống khói, bốn cột buồm. Mô hình 3D là bản tái dựng theo ảnh lịch sử, tỉ lệ ước tính.',
    r: [['Thuyền trưởng', 'Arthur Rostron'], ['Nhận tin cầu cứu', 'Khoảng 00:20 (giờ tàu Titanic), qua nhân viên vô tuyến Harold Cottam; Rostron đổi hướng ngay'],
      ['Quãng đường', 'Khoảng 58 hải lý (ước tính), chạy nhanh hơn tốc độ thường, tắt bớt sưởi để dồn hơi cho máy'], ['Pháo hiệu',
        'Bắn pháo hiệu để các xuồng biết tàu đang tới (giờ bắn là ước tính)'], ['Giờ tàu', 'Đồng hồ Carpathia lệch vài phút so với Titanic; các giờ ở đây quy về giờ tàu Titanic, nên sai số vài phút'],
      ['Đón người', 'Người lớn lên bằng thang dây và ghế đu, trẻ em bằng túi bạt kéo lên (theo lời khai)'],
      ['Cứu được', '705 người (nguồn khác nhau ghi 705–712)'], ['Số phận', 'Bị tàu ngầm U-55 đánh chìm ngày 17/7/1918; xác được tìm thấy năm 2000']],
    src: 'Nguồn: Điều tra Mỹ và Anh 1912, Wikimedia Commons (ảnh tham khảo, phạm vi công cộng)'
  },
  en: {
    close: 'Close', t: 'RMS Carpathia', s: 'Cunard Line, built 1903; about 165 m long, one funnel, four masts. '
      + 'The 3D model is a reconstruction from historical photographs, with estimated proportions.',
    r: [['Captain', 'Arthur Rostron'], ['Distress call', 'About 00:20 (Titanic ship time), received by wireless operator Harold Cottam; Rostron turned at once'],
      ['Distance', 'About 58 nautical miles (estimate), above her usual speed, with heating cut to give the engines more steam'], ['Rockets',
        'Fired signal rockets so the lifeboats knew she was coming (timing is an estimate)'], ['Ship time',
        'Carpathia\'s clocks differed from Titanic\'s by a few minutes; times here are converted to Titanic ship time, so allow a few minutes\' error'],
      ['Taking people aboard', 'Adults climbed rope ladders or were hauled in bosun\'s chairs; children were hoisted in canvas mail bags (per testimony)'],
      ['Rescued', '705 people (sources give 705-712)'], ['Fate', 'Sunk by the submarine U-55 on 17 July 1918; the wreck was found in 2000']],
    src: 'Sources: 1912 US and British inquiries; Wikimedia Commons (reference photos, public domain)'
  }
};
export const carpData = (lang) => D[lang === 'en' ? 'en' : 'vi'];
export function carpBlock(id, lang) {
  if (!CARP_IDS.has(id)) return null; const d = D[lang === 'en' ? 'en' : 'vi'];
  return h('details', { class: 'tt-nmore tt-ncarp' }, h('summary', null, d.t), h('p', { class: 'tt-nnote' }, d.s),
    h('ul', { class: 'tt-nnote tt-ncarp-l' }, d.r.map(([k, v]) => h('li', null, h('b', null, k + ': '), v))), h('p', { class: 'tt-nnote' }, d.src));
}
