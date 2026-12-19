/* Bài 11. Ứng xử trên môi trường số. Nghĩa vụ tôn trọng bản quyền (Tin học 10, Chủ đề 3). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b11", {
  head: ["Ứng xử số:", "đăng tin, bản quyền"],
  hero: "/tinhoc/lop-10/img/hero/b11.webp",
  title: "Ứng xử trên môi trường số. Nghĩa vụ tôn trọng bản quyền",
  fox: "Chọn cách ứng xử đúng và phân loại bản quyền nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b11-1.svg", alt: "Cán cân giữa trái tim và cuốn luật", t: "**Đạo đức** và **pháp luật**", x: "Ứng xử trên mạng cần vừa đúng luật vừa đúng đạo đức. Luật là mức tối thiểu, đạo đức đòi hỏi nhiều hơn.", ex: "Tin thật nhưng làm bạn bị tổn thương vẫn không nên đăng." },
    { img: "/tinhoc/lop-10/img/learn/b11-2.svg", alt: "Hai bài đăng, một bài có dấu tích, một bài bị gạch", t: "Đăng tin **có trách nhiệm**", x: "Trước khi đăng hay chia sẻ, hãy kiểm tra nguồn và nghĩ đến người bị nhắc tới trong tin.", ex: "Thấy tin lạ, em hỏi người lớn rồi mới chuyển tiếp." },
    { img: "/tinhoc/lop-10/img/learn/b11-3.svg", alt: "Ổ khoá bảo vệ bức tranh và nốt nhạc", t: "**Bản quyền** tác phẩm", x: "Tác giả có quyền nhân thân gắn với tên mình và quyền tài sản gắn với lợi ích kinh tế từ tác phẩm.", ex: "Muốn dùng bài hát của người khác cần được phép." },
    { img: "/tinhoc/lop-10/img/learn/b11-4.svg", alt: "Đĩa gốc bị sao thành bản lậu và đĩa bản mua có dấu tích", t: "Dùng **bản lậu** là sai", x: "Sao chép, bẻ khoá hay cài một bản cho nhiều máy là **vi phạm** bản quyền dù em không biết.", ex: "Mua một bản và chỉ cài đúng số máy cho phép." },
  ],
  tabs: [
    {
      name: "quiz-pick",
      label: "Đăng tin",
      info: [
        { t: "Tình huống", x: "Đọc kĩ rồi chọn cách ứng xử đúng trên mạng.", sel: ".qp-q" },
        { t: "Lời giải", x: "Sai thì thử lại, đúng thì có lời giải ngắn.", sel: ".qp-grid" },
      ],
      params: {
        questions: [
          {
            q: "Em nhận tin giật gân chưa rõ thật giả. Em làm gì?",
            options: [{ label: "Chia sẻ ngay" }, { label: "Kiểm tra nguồn trước", ok: true }, { label: "Chỉ gửi bạn thân" }],
            explain: "Trách nhiệm quan trọng nhất khi đưa tin là đảm bảo thông tin đúng.",
          },
          {
            q: "Chia sẻ lại tin bịa đặt do người khác đăng?",
            options: [{ label: "Không vi phạm" }, { label: "Có vi phạm", ok: true }],
            explain: "Không cần tự bịa. Chia sẻ tin sai sự thật cũng là vi phạm pháp luật.",
          },
          {
            q: "Tin là thật thì luôn được đăng?",
            options: [{ label: "Luôn được" }, { label: "Không, còn tùy nội dung", ok: true }],
            explain: "Tin thật vẫn có thể vi phạm nếu thuộc nội dung bị cấm hoặc chưa được phép công bố.",
          },
          {
            q: "Không vi phạm pháp luật là đủ?",
            options: [{ label: "Đủ rồi" }, { label: "Còn cần cân nhắc đạo đức", ok: true }],
            explain: "Pháp luật là ranh giới tối thiểu. Hành vi hợp luật vẫn có thể trái đạo đức.",
          },
          {
            q: "\"Không biết là sai nên không có lỗi\" khi dùng phần mềm lậu?",
            options: [{ label: "Đúng" }, { label: "Không đúng", ok: true }],
            explain: "Không biết pháp luật không miễn trách nhiệm. Cần dừng ngay khi đã được giải thích.",
          },
        ],
      },
    },
    {
      name: "sortmatch",
      label: "Vi phạm",
      info: [
        { t: "Hai nhóm", x: "Hành vi vi phạm bản quyền và hành vi không vi phạm.", sel: ".sm-bins" },
        { t: "Thẻ hành vi", x: "Chạm một thẻ rồi chạm nhóm em chọn.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "vp", label: "Vi phạm" },
          { id: "ok", label: "Không vi phạm" },
        ],
        items: [
          { id: "a", label: "Sao chép đĩa cài", bin: "vp" },
          { id: "b", label: "Mượn tài khoản trả phí", bin: "vp" },
          { id: "c", label: "Phá khóa phần mềm", bin: "vp" },
          { id: "d", label: "Cài 1 bản cho 2 máy", bin: "vp" },
          { id: "e", label: "Dùng nhờ máy bạn", bin: "ok" },
          { id: "f", label: "Mua bản, dùng 1 máy", bin: "ok" },
        ],
      },
    },
    {
      name: "sortmatch",
      label: "Quyền",
      info: [
        { t: "Hai nhóm quyền", x: "Quyền nhân thân gắn với tác giả, quyền tài sản liên quan lợi ích kinh tế.", sel: ".sm-bins" },
        { t: "Thẻ quyền", x: "Chạm một thẻ rồi chạm nhóm quyền phù hợp.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "nt", label: "Nhân thân" },
          { id: "ts", label: "Tài sản" },
        ],
        items: [
          { id: "a", label: "Đặt tên tác phẩm", bin: "nt" },
          { id: "b", label: "Đứng tên tác giả", bin: "nt" },
          { id: "c", label: "Bảo vệ toàn vẹn", bin: "nt" },
          { id: "d", label: "Sao chép", bin: "ts" },
          { id: "e", label: "Cho thuê bản sao", bin: "ts" },
          { id: "f", label: "Làm bản phái sinh", bin: "ts" },
        ],
      },
    },
    {
      name: "wire",
      label: "Nối cặp",
      info: [
        { t: "Hai bên", x: "Bên trái là khái niệm, bên phải là ý nghĩa của nó.", sel: ".wi-board" },
        { t: "Nối dây", x: "Chạm một ô rồi chạm ô còn lại, dây sáng là đúng.", sel: ".wi-board" },
      ],
      params: {
        prompt: "Nối **khái niệm** bản quyền với **ý nghĩa**.",
        hint: "Nhân thân gắn với tác giả; tài sản gắn với lợi ích kinh tế.",
                left: [
          { id: "nt", label: "Nhân thân", icon: "user" },
          { id: "ts", label: "Tài sản", icon: "key" },
          { id: "sd", label: "Quyền dùng", icon: "plug" },
          { id: "lau", label: "Bản lậu", icon: "bug" },
        ],
        right: [
          { id: "r-lau", label: "Dùng lậu" },
          { id: "r-nt", label: "Gắn với tác giả" },
          { id: "r-sd", label: "Chỉ được dùng" },
          { id: "r-ts", label: "Sinh lợi kinh tế" },
        ],
        pairs: [["nt", "r-nt"], ["ts", "r-ts"], ["sd", "r-sd"], ["lau", "r-lau"]],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xử lí **tin giật gân**",
      hint: "Chọn việc làm trước khi chia sẻ.",
      when: { type: "answer", q: 0, ok: true },
      say: "Kiểm tra trước, chia sẻ sau!",
    },
    {
      tab: 0,
      text: "Chia sẻ lại tin bịa đặt có vi phạm không?",
      hint: "Chọn đáp án ở câu 2.",
      when: { type: "answer", q: 1, ok: true },
      say: "Chia sẻ tin sai cũng chịu trách nhiệm!",
      card: { title: "Tin sai sự thật", text: "Luật An ninh mạng cấm thông tin sai gây hoang mang. Người chia sẻ tin sai cũng là người vi phạm." },
    },
    {
      tab: 0,
      text: "Trả lời hết 5 câu tình huống",
      hint: "Bấm Câu tiếp sau mỗi câu đúng.",
      when: { type: "done" },
      say: "Em ứng xử có trách nhiệm trên mạng!",
      card: { title: "Đạo đức và pháp luật", text: "Pháp luật được Nhà nước cưỡng chế; đạo đức là chuẩn mực tự giác. Một hành vi có thể vi phạm cả hai." },
    },
    {
      tab: 1,
      text: "Xếp 3 hành vi vào đúng **nhóm**",
      hint: "Chạm một thẻ, rồi chạm Vi phạm hoặc Không vi phạm.",
      when: { type: "value", v: 3 },
      say: "Sản phẩm số dễ sao chép nên càng cần tôn trọng!",
    },
    {
      tab: 1,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Chỉ dùng nhờ trên máy có bản quyền thì không vi phạm.",
      when: { type: "done" },
      say: "Em phân biệt đúng rồi!",
      card: { title: "Quyền sử dụng", text: "Mua quyền sử dụng thì chỉ được dùng, bản quyền vẫn thuộc hãng. Quyền tính theo số máy được phép cài." },
    },
    {
      tab: 1,
      text: "Mua quyền dùng Windows, bản quyền thuộc ai?",
      hint: "Em chỉ mua quyền sử dụng.",
      ask: { type: "choice", options: ["Hãng phần mềm", "Người mua", "Cửa hàng", "Nhà trường"], answer: 0 },
      say: "Đúng, vẫn thuộc hãng!",
    },
    {
      tab: 2,
      text: "Xếp đủ các **quyền** vào hai nhóm",
      hint: "Sao chép và cho thuê liên quan lợi ích kinh tế.",
      when: { type: "done" },
      say: "Đủ hai nhóm quyền!",
      card: { title: "Quyền tác giả", text: "Gồm quyền nhân thân (tên, đứng tên, toàn vẹn) và quyền tài sản (sao chép, truyền đạt, làm bản phái sinh)." },
    },
    {
      tab: 2,
      text: "Quyền tác giả gồm mấy nhóm quyền?",
      hint: "Đếm hai ô trong bài.",
      ask: { type: "choice", options: ["1", "2", "3", "4"], answer: 1 },
      say: "Đúng, hai nhóm!",
    },
    {
      tab: 3,
      text: "Nối đủ 4 cặp về **bản quyền**",
      hint: "Quyền sử dụng chỉ cho phép dùng, không cho sở hữu.",
      when: { type: "done" },
      say: "Em hiểu từng khái niệm rồi!",
      card: { title: "Quyền sử dụng", text: "Mua quyền dùng nghĩa là em chỉ được **sử dụng**; bản quyền vẫn thuộc chủ sở hữu." },
    },
  ],
  cards: [],
});
