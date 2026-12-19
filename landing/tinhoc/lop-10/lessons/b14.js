/* Bài 14. Đối tượng đường và văn bản (Tin học 10, Chủ đề 4, Inkscape). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b14", {
  head: ["Đường và chữ:", "điểm neo, chữ cong"],
  hero: "/tinhoc/lop-10/img/hero/b14.webp",
  title: "Làm việc với đối tượng đường và văn bản",
  fox: "Uốn đường cong rồi cho chữ chạy theo nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b14-1.svg", alt: "Đường uốn qua một điểm tròn và một điểm hình thoi", t: "**Điểm neo** trên đường", x: "Đường được dựng từ các điểm neo. Điểm tròn làm đường trơn, điểm hình thoi tạo chỗ gấp góc.", ex: "Nét chữ S cần điểm trơn, góc bàn cần điểm góc." },
    { img: "/tinhoc/lop-10/img/learn/b14-2.svg", alt: "Đường cong và hai tay cầm kéo từ điểm neo", t: "Đường cong **Bézier**", x: "Kéo tay cầm ở điểm neo để uốn đường cong. Tay cầm càng dài, đường càng phồng.", ex: "Kéo hai tay cầm lên để vẽ nét cầu vồng." },
    { img: "/tinhoc/lop-10/img/learn/b14-3.svg", alt: "Hình chữ nhật chuyển thành đường có bốn điểm neo", t: "Hình khối thành **đường**", x: "Lệnh **Object to Path** đổi hình khối thành đường để em chỉnh từng điểm neo.", ex: "Biến hình chữ nhật thành hình thang bằng cách kéo một góc." },
    { img: "/tinhoc/lop-10/img/learn/b14-4.svg", alt: "Chữ cái xếp thành vòng cung", t: "Chữ chạy theo **đường**", x: "**Put on Path** đặt chữ lên đường em chọn, chữ uốn theo đường đó.", ex: "Dòng chúc mừng uốn cong trên tấm thiệp." },
  ],
  tabs: [
    {
      name: "vecedit",
      label: "Điểm neo",
      info: [
        { t: "Điểm neo", x: "Vòng tròn là điểm trơn, hình thoi là điểm góc.", sel: ".ve-nsvg" },
        { t: "Điều khiển", x: "Nút mũi tên dời điểm; ‹ › đổi điểm.", sel: ".ve-ctl" },
      ],
      params: { tools: ["nodes"] },
    },
    {
      name: "vecedit",
      label: "Chữ cong",
      info: [
        { t: "Đường dẫn", x: "Chữ chạy theo đường em chọn.", sel: ".ve-tsvg" },
        { t: "Dịch chữ", x: "Thanh trượt đẩy chữ dọc theo đường.", sel: ".ve-off" },
      ],
      params: { tools: ["textpath"], textpath: { text: "CHÚC MỪNG", path: "arc" } },
    },
    {
      name: "quiz-pick",
      label: "Hỏi nhanh",
      info: [
        { t: "Câu hỏi", x: "Chọn đáp án đúng, sai thì thử lại.", sel: ".qp-q" },
        { t: "Lời giải", x: "Đúng thì có lời giải ngắn.", sel: ".qp-grid" },
      ],
      params: {
        skin: "cards",
        questions: [
          {
            q: "Lệnh nào đổi hình khối thành **đối tượng đường**?",
            options: [{ label: "**Object to Path**", sub: "hình thành đường", icon: "wave", ok: true }, { label: "Put on Path", sub: "đặt chữ lên đường", icon: "textsize" }, { label: "Duplicate", sub: "nhân bản", icon: "file" }],
            explain: "Sau **Object to Path**, em chỉnh được từng điểm neo của hình.",
          },
          {
            q: "Chạm vào điểm neo **GÓC** (hình thoi) của đường cong.",
            scene: "bezier",
            sceneAlt: "Đường cong có hai điểm neo tròn, một điểm neo thoi và các tay cầm",
            hot: [
              { id: "a", label: "Điểm neo tròn bên trái", x: 10, y: 61, w: 9, h: 18 },
              { id: "b", label: "Điểm neo thoi ở đỉnh", x: 45, y: 10, w: 10, h: 20, ok: true },
              { id: "c", label: "Điểm neo tròn bên phải", x: 80, y: 61, w: 9, h: 18 },
            ],
            explain: "Điểm **góc** có hình thoi: hai tay cầm lệch hướng nên đường gập được.",
          },
          {
            q: "Lệnh nào đặt **chữ chạy theo** một đường?",
            options: [{ label: "**Put on Path**", sub: "Text, Put on Path", icon: "textsize", ok: true }, { label: "Object to Path", icon: "wave" }, { label: "Group", icon: "puzzle" }],
            explain: "Text, **Put on Path**. Muốn bỏ thì chọn Remove from Path.",
          },
          {
            q: "Chạm vào **tay cầm** (chấm nhỏ trên nét đứt) nằm **ngay sát bên trái** điểm thoi.",
            scene: "bezier",
            sceneAlt: "Đường cong có hai điểm neo tròn, một điểm neo thoi và các tay cầm",
            hot: [
              { id: "h1", label: "Tay cầm thứ nhất", x: 23, y: 13, w: 9, h: 18 },
              { id: "h2", label: "Tay cầm cạnh đỉnh", x: 35.5, y: 11, w: 9, h: 18, ok: true },
              { id: "h3", label: "Tay cầm bên phải đỉnh", x: 55.5, y: 11, w: 9, h: 18 },
              { id: "a", label: "Điểm neo tròn bên trái", x: 10, y: 61, w: 9, h: 18 },
            ],
            explain: "**Tay cầm** kéo ra từ điểm neo; kéo nó thì độ cong của đoạn kề bên đổi.",
          },
          {
            q: "Điểm neo **GÓC** có hình gì?",
            options: [{ label: "**Hình thoi**", icon: "puzzle", ok: true }, { label: "Hình tròn", icon: "focus" }, { label: "Hình sao", icon: "trophy" }],
            explain: "Điểm góc có hai tay cầm lệch hướng nên đường gập được; điểm **trơn** thì cong liền.",
          },
          {
            q: "Hình nào chỉnh được **từng đoạn** độc lập?",
            options: [{ label: "Hình khối", icon: "cube" }, { label: "**Đối tượng đường**", icon: "wave", ok: true }],
            explain: "Đối tượng đường là chuỗi đoạn nối nhau, mỗi đoạn chỉnh **riêng** được.",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Dời một điểm neo bằng nút mũi tên",
      hint: "Chạm một trong bốn nút mũi tên cạnh hình.",
      when: { type: "node", act: "move" },
      say: "Đường cong đổi theo điểm neo!",
      card: { title: "Điểm neo", text: "Điểm neo là chỗ nối các đoạn của đường. Dời điểm neo thì đường đổi hình." },
    },
    {
      tab: 0,
      text: "Chuyển điểm neo đang chọn sang Góc",
      hint: "Bấm nút Trơn để thành Góc.",
      when: { type: "node", act: "type", ntype: "corner" },
      say: "Đường gập ngay tại điểm góc!",
      card: { title: "Trơn và góc", text: "Điểm trơn có hai tay cầm thẳng hàng. Điểm góc có hai tay cầm độc lập nên đường gấp được." },
    },
    {
      tab: 0,
      text: "Thêm một điểm neo mới",
      hint: "Bấm + Thêm.",
      when: { type: "node", act: "add" },
      say: "Hình giữ nguyên, có thêm điểm để chỉnh!",
    },
    {
      tab: 0,
      text: "Một đoạn cong Bézier có mấy điểm xác định?",
      hint: "Hai điểm mút và hai điểm điều khiển.",
      ask: { type: "choice", options: ["2", "3", "4", "5"], answer: 2 },
      say: "Đúng, 4 điểm!",
    },
    {
      tab: 1,
      text: "Cho chữ chạy theo đường Tròn",
      hint: "Chạm Tròn ở hàng đường dẫn.",
      when: { type: "textpath", path: "circle" },
      say: "Chữ uốn theo vòng tròn!",
    },
    {
      tab: 1,
      text: "Dịch chữ từ 50% trở lên",
      hint: "Kéo thanh Dịch sang phải.",
      when: { type: "textpath", act: "offset", offset: { gte: 50 } },
      say: "Chữ trượt dọc theo đường!",
      card: { title: "Put on Path", text: "Chữ đặt lên đường vẫn là chữ: em đổi nội dung, cỡ chữ và màu như thường." },
    },
    {
      tab: 2,
      text: "Trả lời đúng cả 6 câu, có 2 câu **chạm vào hình**",
      hint: "Sai thì thử lại đáp án khác.",
      when: { type: "done" },
      say: "Em làm chủ đường và chữ rồi!",
    },
  ],
  cards: [
    { when: { type: "node", act: "select" }, title: "Tay cầm", text: "Kéo tay cầm của điểm neo để đổi độ cong của đoạn ở cạnh nó." },
  ],
});
