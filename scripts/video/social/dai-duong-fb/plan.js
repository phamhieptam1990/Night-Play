// Dòng thời gian trailer Đại Dương: mỗi cảnh chiếm `beats` nhịp (BPM 96); chữ theo dữ liệu trang (40 loài, 5 vùng, 10.994 m). Cảnh 3D ghi "dựng 3D".
const BPM = 96, B = 60 / BPM, XF = 0.3;
const SCENES = [
  { id: 'surface', beats: 6, use: [0.0, 4.0], xf: 'fade', items: [{ t0: 0.2, t1: 3.4, kicker: 'Mặt biển · dựng 3D', lines: ['Lặn xuống', 'đáy đại dương'], sub: '5 vùng nước · từ 0 đến 10.994 m', bottom: 0.79, b45: 0.96 }] },
  { id: 'reef', beats: 5, use: [0.0, 3.8], xf: 'smoothleft', items: [{ t0: 0.2, t1: 2.8, kicker: 'Vùng ánh sáng · rạn san hô', lines: ['Gặp rùa biển,', 'cá rạn san hô'], sub: '40 loài · nghe kể chuyện vi/en', bottom: 0.79, b45: 0.96 }] },
  { id: 'whale', beats: 6, use: [0.0, 4.6], xf: 'fadeblack', items: [{ t0: 0.2, t1: 3.4, kicker: 'Cá voi · dựng 3D', lines: ['Bơi cạnh', 'cá voi khổng lồ'], sub: 'Nghe tiếng thật cá voi lưng gù (NOAA)', bottom: 0.79, b45: 0.96 }] },
  { id: 'glow', beats: 6, use: [0.0, 4.6], xf: 'dissolve', items: [{ t0: 0.2, t1: 3.5, kicker: 'Tới khoảng 1.000 m', lines: ['Ánh nắng tắt hẳn', 'sinh vật tự phát sáng'], sub: 'Cá quỷ đen · cảnh dựng 3D', bottom: 0.79, b45: 0.96 }] },
  { id: 'deep', beats: 4, use: [0.0, 3.6], xf: 'radial', items: [{ t0: 0.15, t1: 2.3, kicker: 'Vùng nửa đêm · dưới 1.000 m', lines: ['Nơi không', 'có ánh sáng'], bottom: 0.79, b45: 0.96 }] },
  { id: 'mariana', beats: 5, use: [0.0, 4.4], xf: 'fadeblack', items: [{ t0: 0.3, t1: 2.9, stat: { n: 10994, label: 'mét · đáy rãnh Mariana' }, sub: 'Điểm sâu nhất đại dương', bottom: 0.79, b45: 0.96 }] },
  { id: 'phone', beats: 5, xf: 'fadeblack', phone: true, items: [{ t0: 0.15, t1: 2.9, kicker: 'Thẻ loài · Sổ tay · lời kể vi/en', lines: ['Chạm vào sinh vật', 'để gặp nó'], bottom: 0.2, top: true }] },
];
const END = { beats: 4 };
module.exports = { SCENES, END, XF, B, BPM };
