// Ảnh đơn Bầu Trời: dữ liệu cho trailer/stills.js. Khung carousel lấy từ chuỗi quay 4:5 (chỉ số khung).
const CAR = [
  { id: 'cloud', f: 70, k: 'Tầng giữa · 500 m · dựng 3D', t: ['Lơ lửng giữa', 'mây'], s: '39 loài · 5 tầng độ cao' },
  { id: 'space', f: 90, k: 'Tầng kỷ lục · 8.000 m trở lên', t: ['Trời thẫm,', 'không khí loãng'], s: 'Độ cao tới 11.300 m' },
  { id: 'fly', f: 60, k: 'Chế độ Bay như chim', t: ['Tự lái', 'như chim'], s: '39 loài · nghe kể chuyện vi/en' },
  { id: 'fly', f: 150, k: 'Cắt lớn · bổ nhào', t: ['Bổ nhào', 'cực nhanh'], s: 'Loài chim được cho là nhanh nhất thế giới' }];
const spec = { CAR, url: 'nightplay.vn/bau-troi', coverFrame: 70, coverUp: 0, wideShift: 0,
  coverScene: (scenes) => ({ ...scenes.find((x) => x.id === 'cloud'), dpr: 2 }),
  cover: { kicker: 'Miễn phí · Chạy ngay trên trình duyệt', words: [['Khám', 'Phá'], ['Bầu', 'Trời', '3D']], sub: '39 loài · 5 tầng độ cao · Bay như chim' } };
module.exports = { run: (br, ctx) => require('../trailer/stills.js').run(br, ctx, spec) };
