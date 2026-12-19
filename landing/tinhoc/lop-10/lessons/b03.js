/* Bài 3. Một số kiểu dữ liệu và dữ liệu văn bản (Tin học 10, Chủ đề 1). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b03", {
  head: ["Kiểu dữ liệu:", "số, chữ và mã kí tự"],
  hero: "/tinhoc/lop-10/img/hero/b03.webp",
  title: "Một số kiểu dữ liệu và dữ liệu văn bản",
  fox: "Phân loại dữ liệu rồi tra mã kí tự nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b03-1.svg", alt: "Hai hộp dữ liệu số và chữ cạnh công tắc lôgic và ảnh", t: "**Bốn nhóm** dữ liệu", x: "Máy phân dữ liệu thành số, văn bản, lôgic (đúng/sai) và đa phương tiện như ảnh, âm thanh.", ex: "Điểm 8,5 là số, còn tên bạn là văn bản." },
    { img: "/tinhoc/lop-10/img/learn/b03-2.svg", alt: "Thẻ số nguyên và số thực có dấu phẩy", t: "Số **nguyên** và số **thực**", x: "Số nguyên không có phần lẻ, số thực có phần thập phân. Máy lưu hai loại này theo cách khác nhau.", ex: "Số học sinh là 36, nhưng chiều cao là 1,52 m." },
    { img: "/tinhoc/lop-10/img/learn/b03-3.svg", alt: "Dãy ô chữ A B C a kèm số mã nhỏ bên dưới", t: "Văn bản là dãy **kí tự**", x: "Mỗi chữ, số, dấu cách đều là một kí tự và được máy lưu bằng một **mã số** riêng.", ex: "Chữ A hoa mang mã 65, a thường mang mã 97." },
    { img: "/tinhoc/lop-10/img/learn/b03-4.svg", alt: "Hai máy nối nhau, chữ đi qua một bảng mã chung", t: "**Bảng mã** chung", x: "Mọi máy dùng chung một bảng mã như **Unicode** để cùng hiểu một chữ, kể cả tiếng Việt có dấu.", ex: "Gửi tin nhắn có dấu mà máy bạn đọc vẫn đúng." },
  ],
  tabs: [
    {
      name: "sortmatch",
      label: "Nhóm",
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
      name: "wire",
      label: "Giấy tờ",
      info: [
        { t: "Thông tin", x: "Mỗi dòng trên giấy phép là một kiểu dữ liệu.", sel: ".wi-board" },
        { t: "Nối dây", x: "Chạm một ô trái, rồi chạm kiểu dữ liệu bên phải.", sel: ".wi-board" },
      ],
      params: {
        prompt: "Nối thông tin **giấy phép** với **kiểu dữ liệu**.",
        hint: "Ảnh là hình ảnh, còn hiệu lực hay không là đúng/sai.",
        left: [
          { id: "gp-anh", label: "Ảnh", icon: "camera" },
          { id: "gp-so", label: "Số hiệu", glyph: "№" },
          { id: "gp-ten", label: "Họ tên", icon: "user" },
          { id: "gp-hl", label: "Còn hạn?", icon: "flag" },
        ],
        right: [
          { id: "r-vb", label: "Văn bản", icon: "file" },
          { id: "r-lg", label: "Lôgic", glyph: "0/1" },
          { id: "r-anh", label: "Hình ảnh", icon: "photo" },
          { id: "r-so", label: "Số", glyph: "12" },
        ],
        pairs: [["gp-anh", "r-anh"], ["gp-so", "r-so"], ["gp-ten", "r-vb"], ["gp-hl", "r-lg"]],
      },
    },
    {
      name: "wire",
      label: "Bảng mã",
      info: [
        { t: "Kí tự", x: "Mỗi kí tự có một mã số riêng trong bảng mã ASCII.", sel: ".wi-board" },
        { t: "Thứ tự", x: "Chữ hoa đứng trước chữ thường trong bảng mã.", sel: ".wi-board" },
      ],
      params: {
        prompt: "Nối kí tự với **mã ASCII** (thập phân).",
        hint: "A là 65; chữ thường a cách A đúng 32 đơn vị.",
        left: [
          { id: "c-a", label: "A hoa", glyph: "A" },
          { id: "c-la", label: "a thường", glyph: "a" },
          { id: "c-0", label: "Số 0", glyph: "0" },
          { id: "c-sp", label: "Dấu cách", icon: "textsize" },
        ],
        right: [
          { id: "m-97", label: "97" },
          { id: "m-32", label: "32" },
          { id: "m-65", label: "65" },
          { id: "m-48", label: "48" },
        ],
        pairs: [["c-a", "m-65"], ["c-la", "m-97"], ["c-0", "m-48"], ["c-sp", "m-32"]],
      },
    },
    {
      name: "quiz-pick",
      label: "Hỏi đáp",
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
      text: "Xếp 3 thẻ vào đúng **kiểu dữ liệu**",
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
      text: "Nối hết thông tin **giấy phép**",
      hint: "Ảnh là hình ảnh; họ tên là văn bản; còn hiệu lực là đúng/sai.",
      when: { type: "done" },
      say: "Một tấm thẻ chứa nhiều kiểu dữ liệu!",
    },
    {
      tab: 2,
      text: "Nối đủ 4 kí tự với **mã ASCII**",
      hint: "Chữ thường a có mã lớn hơn chữ A đúng 32.",
      when: { type: "done" },
      say: "Em đọc được bảng mã rồi!",
      card: { title: "Bảng mã ASCII", text: "Mỗi kí tự ứng với một **mã số**; máy lưu mã đó dưới dạng dãy bit. Chữ hoa và chữ thường có mã khác nhau." },
    },
    {
      tab: 3,
      text: "Đúng câu 1 về ASCII",
      hint: "Hãy nghĩ 2 mũ số bit.",
      when: { type: "answer", q: 0, ok: true },
      say: "ASCII gốc có 128 kí tự.",
    },
    {
      tab: 3,
      text: "Trả lời hết 4 câu",
      hint: "Bấm Câu tiếp sau mỗi câu đúng.",
      when: { type: "done" },
      say: "Em đã nắm Unicode và UTF-8!",
    },
    {
      tab: 3,
      text: "A = 65. Mã thập phân của G?",
      hint: "Đếm tiếp B, C, D, E, F, G từ 65.",
      ask: { type: "num", label: "Mã của G", answer: "71" },
      say: "Đúng, G = 71!",
    },
    {
      tab: 3,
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
      when: { type: "pair", l: "gp-so", ok: true },
      title: "Số trên giấy phép",
      text: "Ở bài này em xếp nó vào kiểu Số. Dãy số chỉ để tách, ghép, so khớp thì cũng có thể xem như văn bản.",
    },
  ],
});
