// Ảnh đơn Rừng Xanh: dữ liệu cho trailer/stills.js. Khung carousel lấy từ chuỗi quay 4:5 (chỉ số khung).
const CAR = [
  { id: 'floor', f: 60, k: 'Thảm lá · dựng 3D', t: ['Bước vào', 'rừng xanh'], s: '45 loài · 5 tầng rừng' },
  { id: 'climb', f: 90, k: 'Leo thân cổ thụ', t: ['Leo lên', 'tán rừng'], s: 'Thanh độ cao từ 0 đến 60 m' },
  { id: 'canopy', f: 70, k: 'Tầng tán · 15–35 m', t: ['Voọc chuyền cành', 'trên tán cao'], s: '45 loài · nghe kể chuyện vi/en' },
  { id: 'emerge', f: 70, k: 'Tầng vượt tán · 35–60 m', t: ['Trên ngọn cây,', 'nắng tràn'], s: 'Nơi đại bàng lượn' },
  { id: 'night', f: 80, k: 'Chuyển sang đêm', t: ['Đêm xuống,', 'rừng thức dậy'], s: 'Đom đóm bay, thú đêm xuất hiện' }];
const spec = { CAR, url: 'nightplay.vn/rung-xanh', coverFrame: 70, coverUp: 0, wideShift: 0,
  coverScene: (scenes) => ({ ...scenes.find((x) => x.id === 'canopy'), dpr: 2 }),
  cover: { kicker: 'Miễn phí · Chạy ngay trên trình duyệt', words: [['Khám', 'Phá'], ['Rừng', 'Xanh', '3D']], sub: '45 loài · 5 tầng rừng · Sổ tay nhà thám hiểm' } };
module.exports = { run: (br, ctx) => require('../trailer/stills.js').run(br, ctx, spec) };
