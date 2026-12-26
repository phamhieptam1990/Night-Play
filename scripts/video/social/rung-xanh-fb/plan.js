// Dòng thời gian trailer Rừng Xanh (BPM 96). Chữ theo dữ liệu trang: 45 loài (29 ở Việt Nam), 30 loài có mô hình 3D, 5 tầng rừng 0–60 m, khu Cúc Phương / Cát Tiên. Cảnh 3D ghi "dựng 3D".
const BPM = 96, B = 60 / BPM, XF = 0.3;
const SCENES = [
  { id: 'floor', beats: 5, use: [0.0, 3.4], xf: 'fade', items: [{ t0: 0.2, t1: 2.9, kicker: 'Thảm lá · dựng 3D', lines: ['Bước vào', 'rừng xanh'], sub: '45 loài · 5 tầng rừng', bottom: 0.79, b45: 0.96 }] },
  { id: 'climb', beats: 7, use: [0.0, 4.7], xf: 'smoothleft', items: [{ t0: 0.2, t1: 4.0, kicker: 'Leo thân cổ thụ', lines: ['Leo lên', 'tán rừng'], sub: 'Thanh độ cao chạy từ 0 đến 60 m', bottom: 0.79, b45: 0.96 }] },
  { id: 'canopy', beats: 7, use: [0.0, 4.7], xf: 'dissolve', items: [{ t0: 0.2, t1: 4.0, kicker: 'Tầng tán · 15–35 m', lines: ['Voọc, tinh tinh,', 'vẹt, hồng hoàng'], sub: 'Chạm vào con vật để xem thẻ loài', bottom: 0.79, b45: 0.96 }] },
  { id: 'emerge', beats: 4, use: [0.0, 3.0], xf: 'radial', items: [{ t0: 0.15, t1: 2.3, kicker: 'Tầng vượt tán · 35–60 m', lines: ['Trên ngọn cây,', 'nắng tràn'], bottom: 0.79, b45: 0.96 }] },
  { id: 'night', beats: 6, use: [0.0, 4.2], xf: 'fadeblack', items: [{ t0: 0.2, t1: 3.5, kicker: 'Chuyển sang đêm', lines: ['Đêm xuống,', 'rừng thức dậy'], sub: 'Đom đóm bay, thú đêm xuất hiện', bottom: 0.79, b45: 0.96 }] },
  { id: 'phone', beats: 6, xf: 'fadeblack', phone: true, items: [{ t0: 0.15, t1: 3.4, kicker: 'Chọn khu · Thẻ loài', lines: ['Cúc Phương,', 'Cát Tiên và hơn thế'], bottom: 0.2, top: true }] },
];
const END = { beats: 4 };
module.exports = { SCENES, END, XF, B, BPM };
