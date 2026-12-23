// Dòng thời gian trailer: mỗi cảnh chiếm `beats` nhịp (BPM 96) nên cắt đúng nhịp nhạc; chuyển cảnh XF giây đa dạng; chữ tiêu đề; số liệu lấy từ landing/lp/home-stats.json.
const fs = require('fs'), path = require('path');
const ST = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', '..', 'landing', 'lp', 'home-stats.json'), 'utf8'));
const BPM = 96, B = 60 / BPM, XF = 0.3;
// xf = kiểu chuyển cảnh SANG cảnh kế; use = đoạn khung dùng (giây) hoặc nhiều đoạn; t0/t1 chữ tính theo giây từ đầu cảnh; bottom = vị trí đáy khối chữ (0..1 chiều cao)
const SCENES = [
  { id: 'eclipse', beats: 7, use: [0.0, 5.2], xf: 'fadewhite', items: [{ t0: 0.2, t1: 4.2, kicker: 'Nhật thực toàn phần · 02.08.2027', lines: ['Bạn đã bao giờ', 'đứng dưới bóng', 'Mặt Trăng?'], sub: 'Ngày thật, tính theo thiên văn', bottom: 0.79 }] },
  { id: 'land', beats: 6, use: [[2.0, 3.4], [3.8, 5.6], [7.2, 8.7]], xf: 'fade', items: [{ t0: 0.2, t1: 3.5, kicker: 'Sao Hỏa · hạ cánh mô phỏng', lines: ['Nhìn ra Sao Hỏa', 'qua mũ phi hành gia'], sub: 'Ảnh 360° từ tàu Curiosity (NASA)', bottom: 0.79 }] },
  { id: 'saturn', beats: 5, use: [0, 3.5], xf: 'radial', items: [{ t0: 0.4, t1: 2.9, stat: { n: ST.bodies, label: 'thiên thể' }, lines: ['Bay tới từng nơi'], bottom: 0.79 }] },
  { id: 'halong', beats: 5, use: [0, 3.5], xf: 'smoothleft', items: [{ t0: 0.15, t1: 2.8, kicker: 'Vịnh Hạ Long · dựng 3D', lines: ['Đi bộ giữa', 'biển đá vôi'], bottom: 0.79 }] },
  { id: 'vn360', beats: 4, use: [0, 3.5], xf: 'slideup', items: [{ t0: 0.3, t1: 2.2, stat: { n: ST.panos, label: 'nơi có ảnh 360°' }, sub: ST.countries + ' quốc gia & vùng lãnh thổ', bottom: 0.79 }] },
  { id: 'aurora', beats: 5, use: [0, 3.5], xf: 'dissolve', items: [{ t0: 0.4, t1: 2.9, stat: { n: ST.fx, label: 'hiện tượng' }, sub: 'Cực quang · nhật thực · sao băng', bottom: 0.79 }] },
  { id: 'phone', beats: 5, xf: 'fadeblack', phone: true, items: [{ t0: 0.15, t1: 2.9, kicker: 'Chạy ngay trên điện thoại', lines: ['Chạm, kéo, bay'], bottom: 0.2, top: true }] },
];
const END = { beats: 4 };
module.exports = { SCENES, END, XF, B, BPM, ST };
