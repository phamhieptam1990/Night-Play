// Ảnh đơn Ngoại Ngữ: dữ liệu cho trailer/stills.js. Khung carousel lấy từ chuỗi quay 4:5 (chỉ số khung). Linh vật cố định: Sunny.
const CAR = [
  { id: 'hook', f: 70, k: 'Người Việt hay nói sai', t: ['"I very like it"'], s: 'Nói đúng: "I like it very much"' },
  { id: 'pers', f: 60, k: 'Bạn đồng hành AI', t: ['Chọn linh vật', 'bạn thích'], s: '9 tính cách, mỗi bạn một giọng' },
  { id: 'talk', f: 80, k: 'Nói bằng micro hoặc gõ chữ', t: ['Trò chuyện', 'với linh vật'], s: 'Luyện nói như với bạn thật' },
  { id: 'dict', f: 70, k: 'Tra từ điển', t: ['Có phiên âm IPA', 'và giọng đọc'], s: 'Anh · Nhật · Hàn' },
  { id: 'course', f: 40, k: 'Trung tâm học', t: ['Khoá học', 'theo cấp'], s: 'Học từng chương, có bài kiểm tra' }];
const spec = { CAR, url: 'nightplay.vn/ngoaingu', coverFrame: 60, coverUp: 0.1,
  coverScene: (scenes) => ({ ...scenes.find((x) => x.id === 'hook'), dpr: 2 }),
  cover: { kicker: 'Miễn phí · Dùng thử không cần tài khoản', words: [['Học', 'Vui'], ['Ngoại', 'Ngữ']], sub: 'Anh · Nhật · Hàn · trò chuyện với linh vật AI' } };
module.exports = { run: (br, ctx) => require('../trailer/stills.js').run(br, ctx, spec) };
