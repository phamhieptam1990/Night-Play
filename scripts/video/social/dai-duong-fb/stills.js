// Ảnh đơn Đại Dương: dữ liệu cho trailer/stills.js. Khung carousel lấy từ chuỗi quay 4:5 (chỉ số khung).
const CAR = [
  { id: 'surface', f: 60, k: 'Mặt biển · dựng 3D', t: ['Lặn xuống', 'đáy đại dương'], s: '5 vùng nước · từ 0 đến 10.994 m' },
  { id: 'whale', f: 75, k: 'Cá voi · dựng 3D', t: ['Bơi cạnh', 'cá voi khổng lồ'], s: 'Nghe tiếng thật cá voi lưng gù (NOAA)' },
  { id: 'glow', f: 110, k: 'Tới khoảng 1.000 m', t: ['Ánh nắng tắt,', 'sinh vật phát sáng'], s: 'Cá quỷ đen · cảnh dựng 3D' },
  { id: 'deep', f: 70, k: 'Vùng nửa đêm · dưới 1.000 m', t: ['Nơi không', 'có ánh sáng'], s: '40 loài, 5 vùng nước' },
  { id: 'mariana', f: 100, k: 'Rãnh Mariana', t: ['10.994 mét', 'dưới mặt biển'], s: 'Điểm sâu nhất đại dương' }];
const spec = { CAR, url: 'nightplay.vn/dai-duong', coverFrame: 75, coverUp: 0, wideShift: 0,
  coverScene: (scenes) => ({ ...scenes.find((x) => x.id === 'whale'), dpr: 2 }),
  cover: { kicker: 'Miễn phí · Chạy ngay trên trình duyệt', words: [['Khám', 'Phá'], ['Đại', 'Dương', '3D']], sub: '40 loài · 5 vùng nước · Sổ tay nhà thám hiểm' } };
module.exports = { run: (br, ctx) => require('../trailer/stills.js').run(br, ctx, spec) };
