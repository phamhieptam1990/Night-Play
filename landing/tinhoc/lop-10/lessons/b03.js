/* Bài 3. Một số kiểu dữ liệu và dữ liệu văn bản (Tin học 10, Chủ đề 1). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b03", {
  head: ["Kiểu dữ liệu:", "số, chữ và mã kí tự"],
  hero: "/tinhoc/lop-10/img/hero/b03.webp",
  title: "Một số kiểu dữ liệu và dữ liệu văn bản",
  fox: "Phân loại dữ liệu rồi tra mã kí tự nào!",
  tabs: [
    {
      name: "sortmatch",
      label: "Phân loại",
      info: [
        { t: "Bốn nhóm", x: "Số, văn bản, lôgic và đa phương tiện.", sel: ".sm-bins" },
        { t: "Thẻ dữ liệu", x: "Chạm một thẻ rồi chạm nhóm phù hợp.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "so", label: "Số" },
          { id: "vb", label: "Văn bản" },
          { id: "lg", label: "Lôgic" },
          { id: "dpt", label: "Đa phương tiện" },
        ],
        items: [
          { id: "dtb", label: "Điểm 8,5", bin: "so" },
          { id: "ht", label: "Họ và tên", bin: "vb" },
          { id: "dc", label: "Địa chỉ", bin: "vb" },
          { id: "ds", label: "Đúng/Sai", bin: "lg" },
          { id: "anh", label: "Ảnh", bin: "dpt" },
          { id: "chuong", label: "Tiếng chuông", bin: "dpt" },
        ],
      },
    },
    {
      name: "sortmatch",
      label: "Giấy phép",
      info: [
        { t: "Thông tin", x: "Mỗi dòng trên giấy phép có một kiểu dữ liệu.", sel: ".sm-pool" },
        { t: "Kiểu dữ liệu", x: "Nhóm Âm thanh có thể để trống.", sel: ".sm-bins" },
      ],
      params: {
        bins: [
          { id: "so", label: "Số" },
          { id: "vb", label: "Văn bản" },
          { id: "anh", label: "Hình ảnh" },
          { id: "am", label: "Âm thanh" },
        ],
        items: [
          { id: "gp-anh", label: "Ảnh", bin: "anh" },
          { id: "gp-so", label: "Số giấy phép", bin: "so" },
          { id: "gp-ten", label: "Họ tên", bin: "vb" },
          { id: "gp-qt", label: "Quốc tịch", bin: "vb" },
          { id: "gp-nct", label: "Nơi cư trú", bin: "vb" },
        ],
      },
    },
    {
      name: "quiz-pick",
      label: "Mã kí tự",
      info: [
        { t: "Câu hỏi", x: "Chạm một đáp án cho mỗi câu.", sel: ".qp-q" },
        { t: "Đáp án", x: "Sai thì thử lại, đúng thì có lời giải.", sel: ".qp-grid" },
      ],
      params: {
        questions: [
          {
            q: "ASCII gốc dùng bao nhiêu bit?",
            options: [{ label: "4 bit" }, { label: "7 bit", ok: true }, { label: "16 bit" }, { label: "32 bit" }],
            explain: "2 mũ 7 bằng 128 kí tự. Bản mở rộng dùng 8 bit, 256 kí tự.",
          },
          {
            q: "A có mã 65. Mã của C là?",
            options: [{ label: "66" }, { label: "67", ok: true }, { label: "68" }, { label: "97" }],
            explain: "Các chữ cái liền nhau có mã liền nhau: A = 65, B = 66, C = 67.",
          },
          {
            q: "Vì sao cần Unicode?",
            options: [
              { label: "Một bảng mã chung", ok: true },
              { label: "Máy chạy nhanh hơn" },
              { label: "Ổ cứng chứa nhiều hơn" },
              { label: "Bỏ phông chữ" },
            ],
            explain: "ASCII không đủ chỗ cho chữ có dấu của tiếng Việt và các ngôn ngữ khác.",
          },
          {
            q: "UTF-8: chữ ê, đ dùng mấy byte?",
            options: [{ label: "1 byte" }, { label: "2 byte", ok: true }, { label: "8 byte" }, { label: "16 byte" }],
            explain: "Chữ Latin không dấu 1 byte; nguyên âm có dấu và đ thường 2 byte; vài kí tự đặc biệt dài hơn.",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xếp 3 thẻ vào đúng kiểu",
      hint: "Chạm thẻ, rồi chạm nhóm em chọn.",
      when: { type: "value", v: 3 },
      say: "Biết kiểu dữ liệu thì chọn được cách xử lí.",
      card: { title: "Kiểu dữ liệu", text: "Dữ liệu chia thành số, văn bản, lôgic và đa phương tiện, mỗi loại có cách biểu diễn và phép xử lí riêng." },
    },
    {
      tab: 0,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Thẻ sai sẽ quay về, em thử nhóm khác.",
      when: { type: "done" },
      say: "Sáu thẻ đã vào đúng chỗ!",
    },
    {
      tab: 1,
      text: "Ghép hết thông tin giấy phép",
      hint: "Ảnh là hình ảnh; họ tên, quốc tịch, nơi cư trú là văn bản.",
      when: { type: "done" },
      say: "Một tấm thẻ chứa nhiều kiểu dữ liệu!",
    },
    {
      tab: 2,
      text: "Đúng câu 1 về ASCII",
      hint: "Hãy nghĩ 2 mũ số bit.",
      when: { type: "answer", q: 0, ok: true },
      say: "ASCII gốc có 128 kí tự.",
    },
    {
      tab: 2,
      text: "Trả lời hết 4 câu",
      hint: "Bấm Câu tiếp sau mỗi câu đúng.",
      when: { type: "done" },
      say: "Em đã nắm Unicode và UTF-8!",
    },
    {
      tab: 2,
      text: "A = 65. Mã thập phân của G?",
      hint: "Đếm tiếp B, C, D, E, F, G từ 65.",
      ask: { type: "num", label: "Mã của G", answer: "71" },
      say: "Đúng, G = 71!",
    },
    {
      tab: 2,
      text: "A = 65. Mã thập phân của K?",
      hint: "K cách A mười chữ cái.",
      ask: { type: "num", label: "Mã của K", answer: "75" },
      say: "Đúng, K = 75!",
    },
  ],
  cards: [
    {
      when: { type: "place", item: "anh", ok: true },
      title: "Ảnh và âm thanh",
      text: "Ảnh và âm thanh là dữ liệu đa phương tiện, cũng được mã hóa thành dãy bit.",
    },
    {
      when: { type: "place", item: "gp-so", ok: true },
      title: "Số trên giấy phép",
      text: "Ở bài này em xếp nó vào kiểu Số. Dãy số chỉ để tách, ghép, so khớp thì cũng có thể xem như văn bản.",
    },
  ],
});
