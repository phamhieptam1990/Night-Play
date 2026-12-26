// Dòng thời gian trailer Lòng Đất (BPM 96). Chữ theo dữ liệu trang: 40 loài (14 ở Việt Nam, 10 hoá thạch), 17 mô hình 3D thật, 4 tầng, 9 tệp âm thanh thật. Cảnh 3D ghi "dựng 3D".
const BPM = 96, B = 60 / BPM, XF = 0.3;
const SCENES = [
  { id: 'nest', beats: 6, use: [0.0, 4.2], xf: 'fade', items: [{ t0: 0.2, t1: 3.3, kicker: 'Hang nông · tổ kiến cắt lá · dựng 3D', lines: ['Tổ kiến', 'cắt ngang'], sub: '40 loài · 4 tầng đất', bottom: 0.79, b45: 0.96 }] },
  { id: 'cave', beats: 7, use: [0.0, 4.7], xf: 'dissolve', items: [{ t0: 0.2, t1: 4.0, kicker: 'Hang sâu · tối đen', lines: ['Rọi đèn pin,', 'thấy mắt phản sáng'], sub: 'Chạm vào con vật trong vùng sáng', bottom: 0.79, b45: 0.96 }] },
  { id: 'doong', beats: 6, use: [0.0, 4.2], xf: 'smoothleft', items: [{ t0: 0.2, t1: 3.3, kicker: 'Hang Sơn Đoòng · Quảng Bình', lines: ['Xuống hang', 'Sơn Đoòng'], sub: '14 loài ở Việt Nam', bottom: 0.79, b45: 0.96 }] },
  { id: 'fossil', beats: 8, use: [0.0, 5.3], xf: 'smoothleft', items: [
    { t0: 0.2, t1: 2.5, kicker: 'Cột địa tầng · 10 hoá thạch', lines: ['Lùi về', 'quá khứ'], bottom: 0.79, b45: 0.96 },
    { t0: 2.7, t1: 5.1, kicker: 'Khủng long bạo chúa · voi ma mút', lines: ['Mô hình 3D', 'thật'], sub: '17 mô hình 3D thật CC BY/CC0', bottom: 0.79, b45: 0.96 }] },
  { id: 'phone', beats: 6, xf: 'fadeblack', phone: true, items: [{ t0: 0.15, t1: 3.4, kicker: 'Thẻ loài · Lời kể', lines: ['Chạm vào con vật,', 'nghe kể chuyện'], bottom: 0.2, top: true }] },
];
const END = { beats: 4 };
module.exports = { SCENES, END, XF, B, BPM };
