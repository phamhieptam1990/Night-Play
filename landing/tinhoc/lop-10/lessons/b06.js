/* Bài 6. Dữ liệu âm thanh và hình ảnh (Tin học 10, Chủ đề 1). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b06", {
  head: ["Âm thanh & ảnh:", "số hóa thành bit"],
  hero: "/tinhoc/lop-10/img/hero/b06.webp",
  title: "Dữ liệu âm thanh và hình ảnh",
  fox: "Trộn màu RGB và tính dung lượng bài nhạc nào!",
  tabs: [
    {
      name: "color",
      label: "Màu số",
      info: [
        { t: "Ba kênh màu", x: "Đỏ, lục, lam mỗi kênh từ 0 đến 255, trộn ra mọi màu.", sel: ".co-ch" },
        { t: "Ô màu", x: "Ô lớn hiện màu em vừa trộn cùng mã hex.", sel: ".co-sw" },
        { t: "Công cụ", x: "Chạm Độ sâu để xem số bit cho mỗi điểm ảnh.", sel: ".thw-seg" },
      ],
      params: { tools: ["rgb", "depth"], start: [200, 60, 90], depth: { start: 8, depths: [1, 2, 4, 8, 24], w: 100, h: 100 } },
    },
    {
      name: "calc",
      label: "Dung lượng",
      info: [
        { t: "Hai ô số", x: "Kéo thanh để đổi tốc độ bit và độ dài bài hát.", sel: ".cc-in" },
        { t: "Kết quả", x: "Dung lượng tính bằng MB, 1 MB là một triệu byte.", sel: ".cc-o" },
      ],
      params: {
        inputs: [
          { id: "k", label: "Tốc độ", unit: "Kb/s", min: 32, max: 1411, step: 1, value: 128 },
          { id: "t", label: "Độ dài", unit: "phút", min: 1, max: 10, step: 1, value: 3 },
        ],
        outputs: [
          { label: "Bit mỗi giây", expr: "k*1000", unit: "bit", dec: 0 },
          { label: "Dung lượng", expr: "k*1000*t*60/8/1000000", unit: "MB", dec: 2 },
        ],
        steps: ["{k} Kb/s = {k*1000:0} bit mỗi giây", "{k*1000:0} bit × {t*60:0} giây ÷ 8 = {k*1000*t*60/8:0} byte"],
      },
    },
    {
      name: "sortmatch",
      label: "Định dạng",
      info: [
        { t: "Hai nhóm", x: "Nén không mất mát giữ nguyên chất lượng, nén có mất mát nhỏ hơn.", sel: ".sm-bins" },
        { t: "Thẻ tệp", x: "Chạm một thẻ rồi chạm nhóm em chọn.", sel: ".sm-pool" },
      ],
      params: {
        prompt: "Nén không mất mát hay có mất mát?",
        bins: [
          { id: "kh", label: "Không mất" },
          { id: "co", label: "Có mất" },
        ],
        items: [
          { id: "png", label: "Ảnh PNG", bin: "kh" },
          { id: "flac", label: "Nhạc FLAC", bin: "kh" },
          { id: "jpg", label: "Ảnh JPEG", bin: "co" },
          { id: "mp3", label: "Nhạc MP3", bin: "co" },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Trộn màu đỏ: kéo Đỏ lên cao, Lục và Lam về 0",
      hint: "Kéo thanh Đỏ sang phải, hai thanh kia về trái hết cỡ.",
      when: { type: "rgb", r: { gte: 240 }, g: { lte: 15 }, b: { lte: 15 } },
      say: "Đỏ thuần là (255, 0, 0)!",
      card: { title: "Hệ màu RGB", text: "Đỏ, lục, lam là ba màu cơ bản; mỗi màu có 256 mức (8 bit), phối lại thành mọi màu." },
    },
    {
      tab: 0,
      text: "Chọn độ sâu màu 1 bit",
      hint: "Chạm Độ sâu rồi chạm nút 1 bit.",
      when: { type: "depth", bits: 1 },
      say: "1 bit chỉ có hai mức: đen hoặc trắng!",
      card: { title: "Độ sâu màu", text: "Độ sâu là số bit mã hóa màu một điểm ảnh: 1 bit có 2 mức, 4 bit có 16 mức, 8 bit có 256 mức." },
    },
    {
      tab: 0,
      text: "Chọn ảnh màu 24 bit",
      hint: "Chạm nút 24 bit trong hàng độ sâu.",
      when: { type: "depth", bits: 24 },
      say: "24 bit là 8 bit cho mỗi màu, rất tinh tế!",
    },
    {
      tab: 1,
      text: "Kéo tốc độ lên trên 300 Kb/s",
      hint: "Kéo thanh Tốc độ sang phải, dung lượng tăng theo.",
      when: function (e) { return !!(e.v && e.v.k >= 300); },
      say: "Tốc độ bit càng cao, tệp càng lớn.",
      card: { title: "Tính dung lượng", text: "Dung lượng = tốc độ bit × số giây ÷ 8 (ra byte). 128 Kb/s trong 3 phút khoảng 2,88 MB." },
    },
    {
      tab: 1,
      text: "128 Kb/s là bao nhiêu bit mỗi giây?",
      hint: "Nhìn ô Bit mỗi giây khi tốc độ là 128.",
      ask: { type: "num", label: "Số bit mỗi giây", answer: "128000" },
      say: "Đúng, 128 nghìn bit mỗi giây!",
    },
    {
      tab: 1,
      text: "Mỗi mẫu âm thanh 256 mức cần mấy byte?",
      hint: "256 mức là 2 mũ 8, tức 8 bit.",
      ask: { type: "choice", options: ["1 byte", "2 byte", "8 byte", "256 byte"], answer: 0 },
      say: "256 mức vừa đủ một byte!",
    },
    {
      tab: 2,
      text: "Xếp 2 thẻ vào đúng nhóm",
      hint: "Chạm một thẻ, rồi chạm nhóm em chọn.",
      when: { type: "value", v: 2 },
      say: "Tốt lắm, còn hai thẻ nữa!",
      card: { title: "PNG và JPEG", text: "PNG nén không mất mát và có nền trong suốt; JPEG nén có mất mát, tệp nhỏ, tải nhanh." },
    },
    {
      tab: 2,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Sai thì thẻ quay về, em thử nhóm khác.",
      when: { type: "done" },
      say: "MP3 nhỏ hơn WAV khoảng 10 lần!",
    },
    {
      tab: 2,
      text: "Định dạng ảnh nén không mất, có nền trong suốt?",
      hint: "Nhớ lại thẻ vừa xếp.",
      ask: { type: "choice", options: ["PNG", "JPEG", "MP3", "WAV"], answer: 0 },
      say: "Chuẩn, PNG!",
    },
  ],
  cards: [{ when: { type: "depth", bits: 4 }, title: "4 bit = 16 mức", text: "Mỗi điểm ảnh 4 bit phân biệt được 16 sắc độ, thô hơn nhiều so với 256 mức của 8 bit." }],
});
