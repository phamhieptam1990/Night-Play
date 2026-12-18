/* Bài 16. Ngôn ngữ lập trình bậc cao và Python (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b16", {
  head: ["Python:", "ngôn ngữ bậc cao"],
  hero: "/tinhoc/lop-10/img/hero/b16.webp",
  title: "Ngôn ngữ lập trình bậc cao và Python",
  fox: "Xếp ngôn ngữ rồi chạy lệnh Python đầu tiên nào!",
  tabs: [
    {
      name: "sortmatch",
      label: "Ba mức",
      info: [
        { t: "Ba nhóm", x: "Ngôn ngữ máy, hợp ngữ và ngôn ngữ bậc cao.", sel: ".sm-bins" },
        { t: "Thẻ", x: "Chạm một thẻ rồi chạm nhóm phù hợp.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "m", label: "Ngôn ngữ máy" },
          { id: "h", label: "Hợp ngữ" },
          { id: "c", label: "Bậc cao" },
        ],
        items: [
          { id: "bit", label: "Dãy 0 và 1", bin: "m" },
          { id: "add", label: "Từ viết tắt (ADD)", bin: "h" },
          { id: "py", label: "Python", bin: "c" },
          { id: "java", label: "Java", bin: "c" },
          { id: "cpp", label: "C/C++", bin: "c" },
          { id: "gan", label: "Gần lời nói", bin: "c" },
        ],
      },
    },
    {
      name: "pyrun",
      label: "Chạy thử",
      info: [
        { t: "Mã", x: "Chọn ví dụ ở ô chọn rồi bấm Chạy.", sel: ".pr-ed" },
        { t: "Nút chèn", x: "Chạm để chèn ngoặc, nháy, dấu hai chấm.", sel: ".pr-keys" },
      ],
      params: {
        rows: 2,
        code: "print(5 + 2*7)",
        examples: [
          { label: "5+2*7", code: "print(5 + 2*7)" },
          { label: "Chào", code: '# Chương trình đầu tiên\nprint("Xin chào!")' },
          { label: "In nhiều", code: 'print("3 + 7 =", 3+7)' },
          { label: "Chia", code: "print(5/2)\nprint(12 + 1.5)" },
        ],
      },
    },
    {
      name: "pyrun",
      label: "Tìm lỗi",
      info: [
        { t: "Mã lỗi", x: "Lệnh sai thì Python báo lỗi và chỉ dòng.", sel: ".pr-ed" },
        { t: "Chạy", x: "Bấm Chạy để đọc lời báo lỗi.", sel: ".pr-run" },
      ],
      params: {
        rows: 2,
        code: "print(3 +* 5)",
        examples: [
          { label: "3 +* 5", code: "print(3 +* 5)" },
          { label: "Nháy lồng", code: 'print("Tôi tên là "Hoa"")' },
          { label: "Đã sửa", code: "print('Tôi tên là \"Hoa\"')" },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xếp 3 thẻ vào đúng nhóm",
      hint: "Chạm thẻ, rồi chạm nhóm em chọn.",
      when: { type: "value", v: 3 },
      say: "Ba mức khác nhau rõ rồi!",
      card: { title: "Ba mức ngôn ngữ", text: "Máy chỉ hiểu mã nhị phân. Ngôn ngữ bậc cao gần lời nói hơn nên dễ viết, nhưng cần chương trình dịch." },
    },
    {
      tab: 0,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Python, Java, C/C++ đều là bậc cao.",
      when: { type: "done" },
      say: "Sáu thẻ vào đúng chỗ!",
    },
    {
      tab: 1,
      text: "Chạy ví dụ 5+2*7",
      hint: "Nút Chạy nằm dưới mã Python.",
      when: { type: "run", ok: true, out: "19\n" },
      say: "Nhân trước, cộng sau: 19!",
      card: { title: "Lệnh print()", text: "print() đưa kết quả ra màn hình. Nhiều giá trị cách nhau dấu phẩy sẽ in trên một dòng." },
    },
    {
      tab: 1,
      text: "Chạy ví dụ Chia, đọc 2 dòng",
      hint: "Bấm Sửa mã, chọn Chia ở ô chọn rồi Chạy.",
      when: { type: "run", ok: true, out: "2.5\n13.5\n" },
      say: "Phép / luôn cho số thực!",
      card: { title: "Số nguyên và số thực", text: "5 là số nguyên, 2.6 là số thực. Phép / cho kết quả số thực, kể cả khi chia hết." },
    },
    {
      tab: 1,
      text: "print(7/2) in ra số nào?",
      hint: "Chia 7 cho 2, kết quả là số thực.",
      ask: { type: "num", label: "Kết quả", answer: "3.5" },
      say: "Đúng, 3.5!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ 3 +* 5, đọc lỗi",
      hint: "Ô chọn ví dụ: 3 +* 5, rồi bấm Chạy.",
      when: { type: "run", ok: false, error: "SyntaxError" },
      say: "Hai phép toán liền nhau là sai cú pháp!",
      card: { title: "Lỗi cú pháp", text: "Viết sai quy tắc của Python thì máy báo SyntaxError và cho biết dòng bị lỗi." },
    },
    {
      tab: 2,
      text: "Chạy ví dụ Đã sửa",
      hint: "Bấm Sửa mã, chọn Đã sửa rồi Chạy.",
      when: { type: "run", ok: true, out: 'Tôi tên là "Hoa"\n' },
      say: "Đổi loại nháy là hết lỗi!",
    },
    {
      tab: 2,
      text: "Dòng nào là chú thích?",
      hint: "Python bỏ qua dòng này khi chạy.",
      ask: { type: "choice", options: ["# Xin chào", "print(1)", "x = 2", "3 + 4"], answer: 0 },
      say: "Đúng, dấu # mở đầu chú thích!",
    },
    {
      tab: 2,
      text: "Python ra mắt năm nào?",
      hint: "Một năm đầu thập niên 90.",
      ask: { type: "choice", options: ["1981", "1991", "2001", "2011"], answer: 1 },
      say: "Đúng, năm 1991!",
    },
  ],
  cards: [],
});
