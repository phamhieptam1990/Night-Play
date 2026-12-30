// Ảnh đơn Lòng Đất: dữ liệu cho trailer/stills.js. Khung carousel lấy từ chuỗi quay 4:5 (chỉ số khung).
const CAR = [
  { id: 'nest', f: 70, k: 'Hang nông · tổ kiến cắt lá · dựng 3D', t: ['Tổ kiến', 'cắt ngang'], s: '40 loài · 4 tầng đất' },
  { id: 'cave', f: 90, k: 'Hang sâu · tối đen', t: ['Rọi đèn pin,', 'thấy mắt phản sáng'], s: 'Chạm vào con vật trong vùng sáng' },
  { id: 'doong', f: 60, k: 'Hang Sơn Đoòng · Quảng Bình', t: ['Xuống hang', 'Sơn Đoòng'], s: '14 loài ở Việt Nam' },
  { id: 'fossil', f: 60, k: 'Cột địa tầng · 10 hoá thạch', t: ['Lùi về', 'quá khứ'], s: '10 loài hoá thạch' },
  { id: 'fossil', f: 150, k: 'Khủng long bạo chúa · dựng lại', t: ['Gặp lại', 'khủng long'], s: 'Nghe kể chuyện tiếng Việt hoặc tiếng Anh' }];
const spec = { CAR, url: 'nightplay.vn/long-dat', coverFrame: 70, coverUp: 0, wideShift: 0,
  coverScene: (scenes) => ({ ...scenes.find((x) => x.id === 'nest'), dpr: 2 }),
  cover: { kicker: 'Miễn phí · Chạy ngay trên trình duyệt', words: [['Khám', 'Phá'], ['Lòng', 'Đất', '3D']], sub: '40 loài · 4 tầng đất · Hang sâu & hoá thạch' } };
module.exports = { run: (br, ctx) => require('../trailer/stills.js').run(br, ctx, spec) };
