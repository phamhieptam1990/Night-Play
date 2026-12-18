/* MẪU cấu hình lớp (sao chép thành landing/tinhoc/lop-N/config.js rồi điền; schema: docs/PLAN-TINHOC-MOI-LOP.md mục 6). Kiểm: node scripts/ngoaingu/check-tinhoc-config.js */
TH.registerClass({
  id: "lop-7",
  grade: 7,
  name: "Tin học 7",
  profile: "mid", // kid (3-5) | mid (6-9) | teen (10-12)
  book: "Kết nối tri thức với cuộc sống",
  defaultMascot: "cyber-fox",
  seo: { title: "Tin học 7 tương tác | Học Vui Ngoại Ngữ", description: "Học Tin học 7 qua hình động và thao tác chạm, có câu hỏi luyện tập." },
  widgets: ["pipe"], // chỉ tải widget lớp này dùng (tên tệp trong engine/widgets/)
  READY: [], // số bài đã có lessons/bNN.js
  tracks: null, // lớp 11-12: [{ id: "khmt", name: "Khoa học máy tính", topics: [...] }, ...]
  topics: [
    {
      n: 1,
      id: "t1",
      short: "Tên ngắn <= 22 ký tự", // hiện ở vật Lab
      t: "Tên chủ đề đầy đủ theo SGK",
      obj: "chip", // chip | router | shield | palette | terminal | compass (engine/js/th-objects.js)
      mascot: "cyber-fox", // bạn dẫn chủ đề: cyber-fox | mang | ho-phap | hoa-si | lap-trinh | huong-nghiep
      lessons: [{ n: 1, t: "Tên bài 1 theo SGK" }], // n liên tục toàn lớp
    },
  ],
  copyright: "Nội dung diễn đạt lại theo chương trình Tin học 7; hình minh họa tự vẽ. Tham khảo: SGK Tin học 7 – Kết nối tri thức với cuộc sống.",
});
// (tùy chọn) lop-N/intro.js: TH.classes["lop-N"].intro = { 1: { t: ["Chủ đề:", "Câu hỏi?"], sub: "…", l: ["Mặt sáng", "…"], r: ["Mặt tối", "…"] } };
