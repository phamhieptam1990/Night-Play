// Ảnh đơn Titanic: dữ liệu cho trailer/stills.js. Khung carousel lấy từ chuỗi quay 4:5 (chỉ số khung).
const CAR = [
  { id: 'hook', f: 70, k: 'Tháng 4 · 1912 · Southampton', t: ['Con tàu "không', 'thể chìm"'], s: 'RMS Titanic · cảnh dựng 3D' },
  { id: 'stair', f: 90, k: 'Cầu thang lớn · dựng 3D', t: ['Bước vào', 'con tàu 1912'], s: 'Đi bộ trong 44 khu của tàu' },
  { id: 'night', f: 85, k: '14.04.1912 · 23:40', t: ['Va vào', 'băng trôi'], s: 'Mô phỏng theo điều tra năm 1912' },
  { id: 'wreck', f: 70, k: 'Xác tàu · cảnh dựng 3D', t: ['3800 mét dưới', 'đáy Đại Tây Dương'], s: 'Lặn bằng ROV có đèn' },
  { id: 'boiler', f: 50, k: 'Lên tàu theo vai · 5 vai', t: ['Thợ đốt than', 'dưới hầm tàu'], s: 'Chọn vai, sống một ngày trên tàu' }];
const spec = { CAR, url: 'nightplay.vn/titanic', coverFrame: 60, coverUp: 0.16,
  coverScene: (scenes) => ({ ...scenes.find((x) => x.id === 'hook'), dpr: 2 }),
  cover: { kicker: 'Miễn phí · Chạy ngay trên trình duyệt', words: [['Khám', 'Phá'], ['Titanic', '3D']], sub: 'Cầu thang lớn · đêm định mệnh · xác tàu · đi theo vai' } };
module.exports = { run: (br, ctx) => require('../trailer/stills.js').run(br, ctx, spec) };
