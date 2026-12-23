// Dòng thời gian trailer Titanic: mỗi cảnh chiếm `beats` nhịp (BPM 96) nên cắt đúng nhịp nhạc; chuyển cảnh XF giây đa dạng; chữ theo dữ liệu trang (data/*.json), cảnh dựng 3D ghi "dựng 3D / mô phỏng".
const BPM = 96, B = 60 / BPM, XF = 0.3;
const SCENES = [
  { id: 'hook', beats: 6, use: [0.0, 4.4], xf: 'fadewhite', items: [{ t0: 0.2, t1: 3.3, kicker: 'Tháng 4 · 1912 · Southampton', lines: ['Con tàu được gọi', 'là "không thể chìm"'], sub: 'RMS Titanic · cảnh dựng 3D', bottom: 0.79, b45: 0.96 }] },
  { id: 'stair', beats: 5, use: [0.2, 4.8], xf: 'smoothleft', items: [{ t0: 0.2, t1: 2.8, kicker: 'Cầu thang lớn · dựng 3D', lines: ['Bước vào', 'con tàu 1912'], sub: 'Đi bộ trong 44 khu của tàu', bottom: 0.79, b45: 0.96 }] },
  { id: 'dining', beats: 4, use: [0.0, 3.2], xf: 'wipeleft', items: [{ t0: 0.2, t1: 2.3, kicker: 'Lên tàu theo vai · 5 vai', lines: ['Hạng nhất'], bottom: 0.79, b45: 0.96 }] },
  { id: 'third', beats: 3, use: [0.0, 3.2], xf: 'dissolve', items: [{ t0: 0.1, t1: 1.8, kicker: 'Lên tàu theo vai', lines: ['Hạng ba'], bottom: 0.79, b45: 0.96 }] },
  { id: 'boiler', beats: 3, use: [0.0, 3.2], xf: 'fadeblack', items: [{ t0: 0.1, t1: 1.8, kicker: 'Lên tàu theo vai', lines: ['Thợ đốt than'], bottom: 0.79, b45: 0.96 }] },
  { id: 'night', beats: 5, use: [1.5, 5.5], xf: 'radial', items: [{ t0: 0.2, t1: 2.8, kicker: '14.04.1912 · 23:40', lines: ['Va vào', 'băng trôi'], sub: 'Mô phỏng theo điều tra năm 1912', bottom: 0.79, b45: 0.96 }] },
  { id: 'wreck', beats: 5, use: [0.2, 4.4], xf: 'fade', items: [{ t0: 0.3, t1: 2.9, stat: { n: 3800, label: 'mét dưới đáy Đại Tây Dương' }, sub: 'Xác tàu · cảnh dựng 3D', bottom: 0.79, b45: 0.96 }] },
  { id: 'phone', beats: 5, xf: 'fadeblack', phone: true, items: [{ t0: 0.15, t1: 2.9, kicker: 'Chạy ngay trên điện thoại', lines: ['Chạm và xoay tàu'], bottom: 0.2, top: true }] },
];
const END = { beats: 4 };
module.exports = { SCENES, END, XF, B, BPM };
