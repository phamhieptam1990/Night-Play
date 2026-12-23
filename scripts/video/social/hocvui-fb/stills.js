// Ảnh đơn Học Vui: dữ liệu cho trailer/stills.js. Khung carousel lấy từ chuỗi quay 4:5 (chỉ số khung, 30 khung/giây).
const CAR = [
  { id: 'hook', f: 70, k: 'Học Vui · lớp 1 đến lớp 5', t: ['Con học mà cứ', 'như chơi?'], s: 'Toán · Tiếng Việt · Tiếng Anh' },
  { id: 'game', f: 150, k: 'Học qua trò chơi', t: ['Sai thì linh vật', 'gợi ý từng bước'], s: 'Bé không bị kẹt rồi bỏ cuộc' },
  { id: 'story', f: 110, k: 'Lớp học truyện', t: ['Đọc truyện rồi', 'trả lời câu hỏi'], s: 'Mỗi chủ đề là một bản đồ truyện' },
  { id: 'zoo', f: 70, k: 'Vườn Thú · mở khoá theo bài', t: ['Học xong,', 'có thú để nuôi'], s: 'Phần thưởng gắn với việc học' },
  { id: 'parent', f: 100, k: 'Dành cho ba mẹ · dữ liệu minh hoạ', t: ['Biết bé học', 'thế nào'], s: 'Bản tin tuần, chỗ cần ôn thêm' }];
const spec = { CAR, url: 'nightplay.vn/hoc', coverFrame: 45, coverUp: 0.0, band: 0.27, wideShift: 0.46, wideRight: 0.56,
  coverScene: (scenes) => ({ ...scenes.find((x) => x.id === 'hook'), dur: 2.4, inset: (w, h) => (w > h ? 0 : 0.36), script: async (d) => { await d.w(500); await d.scroll(200, 1500); } }),
  cover: { kicker: 'Miễn phí · Không quảng cáo', words: [['Học', 'Vui']], sub: 'Toán · Tiếng Việt · Tiếng Anh · lớp 1–5' } };
module.exports = { run: (br, ctx) => require('../trailer/stills.js').run(br, ctx, spec) };
