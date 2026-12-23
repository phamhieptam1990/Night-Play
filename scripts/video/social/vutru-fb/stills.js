// Ảnh đơn Vũ Trụ: dữ liệu cho trailer/stills.js (bìa + carousel). Bìa: đĩa nhật thực nhỏ hơn để chữ nằm hẳn dưới đĩa.
const CAR = [   // id cảnh, khung (chỉ số), nhãn, tiêu đề, phụ
  { id: 'eclipse', f: 60, k: 'Nhật thực toàn phần · 02.08.2027', t: ['Đứng dưới bóng', 'Mặt Trăng'], s: 'Ngày thật, tính theo thiên văn' },
  { id: 'land', f: 118, k: 'Sao Hỏa · hạ cánh mô phỏng', t: ['Nhìn ra Sao Hỏa', 'qua mũ phi hành gia'], s: 'Ảnh 360° từ tàu Curiosity (NASA)' },
  { id: 'halong', f: 60, k: 'Vịnh Hạ Long · dựng 3D', t: ['Đi bộ giữa', 'biển đá vôi'], s: 'Cảnh dựng bằng 3D, đi bộ tại chỗ' },
  { id: 'vn360', f: 55, k: 'Đồng bằng sông Cửu Long · 360°', t: ['154 nơi có', 'ảnh 360°'], s: '207 quốc gia & vùng lãnh thổ' },
  { id: 'saturn', f: 52, k: '28 thiên thể', t: ['Sao Thổ', 'cận cảnh'], s: 'Bay tới từng nơi, mở là chạy' }];
const spec = { CAR, url: 'nightplay.vn/vu-tru', coverFrame: 80, coverUp: 0.2,
  coverScene: (scenes) => { const b = scenes.find((x) => x.id === 'eclipse'); return { ...b, dpr: 2, fn: b.fn.replace('(4.4-1.6*u)', '2.0') }; },
  cover: { kicker: 'Miễn phí · Chạy ngay trên trình duyệt', words: [['Khám', 'Phá'], ['Vũ', 'Trụ', '3D']], sub: 'Nhật thực · hạ cánh Sao Hỏa · Vịnh Hạ Long · ảnh 360°' } };
module.exports = { run: (br, ctx) => require('../trailer/stills.js').run(br, ctx, spec) };
