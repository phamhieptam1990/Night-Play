// Dòng thời gian trailer Bầu Trời (BPM 96). Chữ theo dữ liệu trang: 39 loài (23 ở Việt Nam), 12 mô hình 3D thật, 5 tầng 0–11.300 m, chế độ Bay như chim. Cảnh 3D ghi "dựng 3D".
const BPM = 96, B = 60 / BPM, XF = 0.3;
const SCENES = [
  { id: 'cloud', beats: 6, use: [0.0, 4.2], xf: 'fade', items: [{ t0: 0.2, t1: 3.3, kicker: 'Tầng giữa · 500 m · dựng 3D', lines: ['Lơ lửng giữa', 'mây'], sub: '39 loài · 5 tầng độ cao', bottom: 0.79, b45: 0.96 }] },
  { id: 'space', beats: 7, use: [0.0, 4.7], xf: 'dissolve', items: [{ t0: 0.2, t1: 4.0, kicker: 'Tầng kỷ lục · 8.000 m trở lên', lines: ['Trời thẫm,', 'không khí loãng'], sub: 'Nơi ngỗng đầu sọc và kền kền bay qua', bottom: 0.79, b45: 0.96 }] },
  { id: 'fly', beats: 8, use: [0.0, 5.3], xf: 'smoothleft', items: [
    { t0: 0.2, t1: 2.5, kicker: 'Chế độ Bay như chim', lines: ['Tự lái', 'như chim'], bottom: 0.79, b45: 0.96 },
    { t0: 2.7, t1: 5.1, kicker: 'Cắt lớn · bổ nhào', lines: ['Bổ nhào', 'cực nhanh'], sub: 'Loài chim được cho là nhanh nhất thế giới', bottom: 0.79, b45: 0.96 }] },
  { id: 'phone', beats: 6, xf: 'fadeblack', phone: true, items: [{ t0: 0.15, t1: 3.4, kicker: 'Thẻ loài · Lời kể', lines: ['Chạm vào chim,', 'nghe kể chuyện'], bottom: 0.2, top: true }] },
];
const END = { beats: 4 };
module.exports = { SCENES, END, XF, B, BPM };
