/* Bài 17. Biến và lệnh gán (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b17", {
  head: ["Biến:", "gán, tính và đặt tên"],
  hero: "/tinhoc/lop-10/img/hero/b17.webp",
  title: "Biến và lệnh gán",
  fox: "Gán giá trị cho biến và xem kết quả nào!",
  tabs: [
    {
      name: "pyrun",
      label: "Gán biến",
      info: [
        { t: "Ví dụ", x: "Chọn một ví dụ ở ô chọn rồi bấm Chạy.", sel: ".pr-sel" },
        { t: "Mã", x: "Sửa số trong mã để thử giá trị khác.", sel: ".pr-ed" },
      ],
      params: {
        rows: 3,
        code: "x = 5\ny = x + 1\nprint(x, y)",
        examples: [
          { label: "Gán", code: "x = 5\ny = x + 1\nprint(x, y)" },
          { label: "Đổi chỗ", code: "x, y = 10, 7\nx, y = y, x\nprint(x, y)" },
          { label: "Mũ", code: "print(4**2**3)\nprint((4**2)**3)" },
          { label: "Xâu", code: 'print("123" * 3)\nprint("Hà Nội" + " Việt Nam")' },
          {
            label: "Đổi giây",
            code: 'ss = 684500\nngay = ss // 86400\nss = ss % 86400\ngio = ss // 3600\nss = ss % 3600\nphut = ss // 60\ngiay = ss % 60\n'
              + 'print(684500, "giây =", ngay, "ngày", gio, "giờ", phut, "phút", giay, "giây")',
          },
          { label: "Thiếu *", code: "print((13 + 45**2)(30//12 - 5/2))" },
        ],
      },
    },
    {
      name: "trace",
      label: "Dò bước",
      info: [
        { t: "Dòng sáng", x: "Dòng đang sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Giá trị biến đổi sau mỗi bước.", sel: ".tr-vars" },
      ],
      params: { code: "x = 10\ny = x**2 - 1\nx = x/2 + y\nprint(x, y)" },
    },
    {
      name: "sortmatch",
      label: "Tên biến",
      info: [
        { t: "Hai nhóm", x: "Tên dùng được và tên không dùng được.", sel: ".sm-bins" },
        { t: "Tên thử", x: "Chạm một tên rồi chạm nhóm phù hợp.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "ok", label: "Hợp lệ" },
          { id: "no", label: "Không hợp lệ" },
        ],
        items: [
          { id: "n1", label: "_name", bin: "ok" },
          { id: "n2", label: "xyzABC", bin: "ok" },
          { id: "n3", label: "true", bin: "ok" },
          { id: "n4", label: "12abc", bin: "no" },
          { id: "n5", label: "My country", bin: "no" },
          { id: "n6", label: "for", bin: "no" },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Chạy ví dụ Đổi chỗ",
      hint: "Ô chọn ví dụ: Đổi chỗ, rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "7 10\n" },
      say: "x và y đã đổi chỗ cho nhau!",
      card: { title: "Gán đồng thời", text: "x, y = y, x đổi giá trị hai biến ngay trong một dòng, không cần biến trung gian." },
    },
    {
      tab: 0,
      text: "Chạy ví dụ Đổi giây",
      hint: "Bấm Sửa mã, chọn Đổi giây rồi Chạy.",
      when: { type: "run", ok: true, out: "684500 giây = 7 ngày 22 giờ 8 phút 20 giây\n" },
      say: "684 500 giây là 7 ngày 22 giờ!",
      card: { title: "// và %", text: "// cho thương nguyên, % cho số dư. Cặp này tách một số thành từng đơn vị lớn nhỏ." },
    },
    {
      tab: 0,
      text: "Chạy ví dụ Thiếu *, đọc lỗi",
      hint: "Bấm Sửa mã, chọn Thiếu * rồi Chạy.",
      when: { type: "run", ok: false, error: "TypeError" },
      say: "Thiếu dấu * nên Python tưởng là gọi hàm!",
      card: { title: "Thiếu toán tử", text: "(a)(b) không có dấu giữa hai ngoặc bị hiểu là gọi hàm, nên báo TypeError. Cần viết (a)*(b)." },
    },
    {
      tab: 1,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Nhìn bảng biến đổi sau mỗi bước.",
      when: { type: "done" },
      say: "Biến x được gán lại hai lần!",
      card: { title: "Gán lại", text: "Lệnh gán tính vế phải bằng giá trị hiện có rồi mới ghi vào biến. x = x/2 + y dùng x cũ." },
    },
    {
      tab: 1,
      text: "Sau dòng y = x**2 - 1, y bằng?",
      hint: "Lúc đó x vẫn bằng 10.",
      ask: { type: "num", label: "Giá trị của y", answer: "99" },
      say: "Đúng, y = 99!",
    },
    {
      tab: 2,
      text: "Xếp 3 tên vào đúng nhóm",
      hint: "Tên không bắt đầu bằng chữ số, không dấu cách.",
      when: { type: "value", v: 3 },
      say: "Em nhận ra tên hợp lệ rồi!",
      card: { title: "Đặt tên biến", text: "Chỉ dùng chữ cái, chữ số và dấu _, không bắt đầu bằng chữ số, không trùng từ khóa như for, if." },
    },
    {
      tab: 2,
      text: "Xếp nốt các tên còn lại",
      hint: "true khác True: Python phân biệt hoa thường.",
      when: { type: "done" },
      say: "Sáu tên đã vào đúng nhóm!",
    },
    {
      tab: 2,
      text: "2**3**2 bằng bao nhiêu?",
      hint: "Lũy thừa tính từ phải sang trái.",
      ask: { type: "choice", options: ["64", "512", "36", "18"], answer: 1 },
      say: "Đúng, 2**9 = 512!",
    },
  ],
  cards: [],
});
