// Dòng thời gian trailer Học Vui (BPM 96, cắt đúng nhịp). Chữ nói về cái CÓ THẬT trong app; số liệu đọc từ dữ liệu ở build (số bản đồ truyện = số chủ đề trong learn/story/data).
const fs = require('fs'), path = require('path');
const BPM = 96, B = 60 / BPM, XF = 0.3;
const dir = path.join(__dirname, '..', '..', '..', '..', 'learn', 'story', 'data');
const TOPICS = fs.readdirSync(dir).filter((f) => /\.js$/.test(f)).reduce((n, f) => n + (fs.readFileSync(path.join(dir, f), 'utf8').match(/LearnStories\["[^"]+"\]\s*=/g) || []).length, 0);
const SCENES = [
  { id: 'hook', beats: 6, use: [0.2, 4.7], xf: 'fadewhite', items: [{ t0: 0.2, t1: 3.4, kicker: 'Học Vui · lớp 1 đến lớp 5', lines: ['Con học mà cứ', 'như chơi?'], sub: 'Toán · Tiếng Việt · Tiếng Anh', bottom: 0.1, top: true }] },
  { id: 'subj', beats: 5, use: [0.2, 4.2], xf: 'smoothleft', items: [{ t0: 0.2, t1: 2.9, kicker: 'Ba môn · ba linh vật', lines: ['Mochi, Mầm', 'và Bibi'], sub: 'Mỗi môn một người bạn đồng hành', bottom: 0.1, top: true }] },
  { id: 'game', beats: 8, use: [0.3, 6.9], xf: 'wipeleft', items: [{ t0: 0.3, t1: 4.6, kicker: 'Học qua trò chơi', lines: ['Sai thì linh vật', 'gợi ý từng bước'], sub: 'Bé không bị kẹt rồi bỏ cuộc', bottom: 0.1, top: true }] },
  { id: 'story', beats: 6, use: [0.2, 5.8], xf: 'dissolve', items: [{ t0: 0.2, t1: 3.4, stat: { n: TOPICS, label: 'bản đồ truyện · đọc rồi trả lời' }, bottom: 0.1, top: true }] },
  { id: 'zoo', beats: 5, use: [0.1, 3.9], xf: 'radial', items: [{ t0: 0.2, t1: 2.9, kicker: 'Vườn Thú · mở khoá theo bài', lines: ['Học xong,', 'có thú để nuôi'], bottom: 0.1, top: true }] },
  { id: 'market', beats: 4, use: [0.1, 3.2], xf: 'fade', items: [{ t0: 0.15, t1: 2.3, kicker: 'Khu Chợ · Tiếng Anh', lines: ['Luyện nghe, nói,', 'đọc, viết'], bottom: 0.1, top: true }] },
  { id: 'parent', beats: 6, use: [0.2, 4.8], xf: 'fadeblack', items: [{ t0: 0.2, t1: 3.5, kicker: 'Dành cho ba mẹ · dữ liệu minh hoạ', lines: ['Biết bé học', 'thế nào'], sub: 'Bản tin tuần, chỗ cần ôn thêm', bottom: 0.1, top: true }] },
  { id: 'phone', beats: 6, xf: 'fadeblack', phone: true, items: [{ t0: 0.15, t1: 3.2, kicker: 'Chạy ngay trên điện thoại', lines: ['Cho bé thử 5 phút'], bottom: 0.2, top: true }] },
];
const END = { beats: 4 };
module.exports = { SCENES, END, XF, B, BPM, TOPICS };
