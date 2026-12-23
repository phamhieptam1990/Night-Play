// Dòng thời gian trailer Học Vui Ngoại Ngữ (BPM 96): mỗi cảnh chiếm `beats` nhịp. Chữ chỉ nêu tính năng có thật trong app (kiểm với landing/ngoaingu), không giá, không nêu cấp tối đa.
const BPM = 96, B = 60 / BPM, XF = 0.3;
const SCENES = [
  { id: 'hook', beats: 6, use: [0.0, 4.4], xf: 'fadewhite', items: [
    { t0: 0.2, t1: 1.95, kicker: 'Người Việt hay nói sai', lines: ['"I very like it"'], sub: 'Bạn thấy câu này sai ở đâu?', bottom: 0.8 },
    { t0: 2.05, t1: 3.6, kicker: 'Nói đúng là', lines: ['"I like it', 'very much"'], sub: 'hoặc "I really like it"', bottom: 0.82 }] },
  { id: 'pers', beats: 4, use: [0.0, 3.2], xf: 'smoothleft', items: [{ t0: 0.15, t1: 2.35, kicker: 'Bạn đồng hành AI', lines: ['Chọn linh vật', 'bạn thích'], bottom: 0.62, top: true }] },
  { id: 'talk', beats: 5, use: [0.0, 4.2], xf: 'wipeleft', items: [{ t0: 0.2, t1: 2.9, kicker: 'Nói bằng micro hoặc gõ chữ', lines: ['Trò chuyện', 'với linh vật'], bottom: 0.94 }] },
  { id: 'dict', beats: 5, use: [0.0, 4.2], xf: 'dissolve', items: [{ t0: 0.2, t1: 2.9, kicker: 'Tra từ điển', lines: ['Có phiên âm IPA', 'và giọng đọc'], sub: 'Anh · Nhật · Hàn', bottom: 0.93 }] },
  { id: 'sit', beats: 4, use: [0.0, 3.2], xf: 'radial', items: [{ panel: 0.42, t0: 0.15, t1: 2.35, kicker: 'Kho tình huống', lines: ['Gọi món, hỏi đường,', 'nhận phòng'], bottom: 0.94 }] },
  { id: 'course', beats: 4, use: [0.0, 3.2], xf: 'fadeblack', items: [{ panel: 0.42, t0: 0.15, t1: 2.35, kicker: 'Trung tâm học', lines: ['Khoá học', 'theo cấp'], sub: 'Học từng chương, có bài kiểm tra', bottom: 0.93 }] },
  { id: 'jlpt', beats: 4, use: [0.0, 3.2], xf: 'smoothright', items: [{ panel: 0.42, t0: 0.15, t1: 2.35, kicker: 'Tiếng Nhật · JLPT N5–N1', lines: ['Có furigana'], bottom: 0.93 }] },
  { id: 'topik', beats: 3, use: [0.0, 2.5], xf: 'fade', items: [{ panel: 0.42, t0: 0.1, t1: 1.7, kicker: 'Tiếng Hàn · TOPIK 1–6', lines: ['Từ vựng theo cấp'], bottom: 0.93 }] },
  { id: 'phone', beats: 5, xf: 'fadeblack', phone: true, items: [{ t0: 0.15, t1: 2.9, kicker: 'Chạy ngay trên điện thoại', lines: ['Chạm là học'], bottom: 0.2, top: true }] },
];
const END = { beats: 4 };
module.exports = { SCENES, END, XF, B, BPM };
