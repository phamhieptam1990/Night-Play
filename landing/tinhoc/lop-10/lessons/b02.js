/* Bài 2. Vai trò của thiết bị thông minh và tin học đối với xã hội (Tin học 10, Chủ đề 1). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b02", {
  head: ["Tin học:", "thiết bị thông minh và xã hội"],
  hero: "/tinhoc/lop-10/img/hero/b02.webp",
  title: "Vai trò của thiết bị thông minh và tin học đối với xã hội",
  fox: "Xếp ví dụ vào đúng lĩnh vực và đoán mốc năm nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b02-1.svg", alt: "Điện thoại khối nổi toả sóng Wi-Fi bên cạnh bóng đèn sáng", t: "**Thiết bị thông minh** là gì?", x: "Là thiết bị có thể **kết nối** mạng để trao đổi dữ liệu và tự làm một số việc mà em không phải điều khiển từng bước.", ex: "Điện thoại thông minh, camera nối mạng, loa Wi-Fi." },
    { img: "/tinhoc/lop-10/img/learn/b02-2.svg", alt: "Hai khối nối với nhau bằng dây sáng, giữa có bánh răng", t: "Hai dấu hiệu: **kết nối** và **tự chủ**", x: "Thiết bị thông minh nối được với thiết bị khác và tự xử lí ở mức nhất định. Cân điện tử hay lịch vạn niên chỉ làm một việc riêng lẻ.", ex: "Camera nối mạng gửi hình về điện thoại của em." },
    { img: "/tinhoc/lop-10/img/learn/b02-3.svg", alt: "Một trung tâm sáng nối với bốn thiết bị xung quanh", t: "**IoT**: Internet vạn vật", x: "IoT nối nhiều thiết bị với Internet để **thu thập dữ liệu** và điều khiển từ xa. Thiết bị thông minh là thành phần chủ chốt.", ex: "Nhà thông minh bật đèn, quạt khi em về tới cửa." },
    { img: "/tinhoc/lop-10/img/learn/b02-4.svg", alt: "Cầu thang bốn bậc dẫn tới bóng đèn sáng", t: "Tin học thay đổi **xã hội**", x: "Qua bốn cuộc cách mạng công nghiệp, **tri thức** và phần mềm ngày càng chiếm nhiều giá trị hơn nhân công và vật liệu.", ex: "Điện thoại thông minh: thiết kế và phần mềm đắt hơn vỏ máy." },
  ],
  tabs: [
    {
      name: "sortmatch",
      label: "Lĩnh vực",
      info: [
        { t: "Bốn nhóm", x: "Tin học giúp quản lí, tự động hóa, khoa học kĩ thuật và đổi cách làm việc.", sel: ".sm-bins" },
        { t: "Thẻ ví dụ", x: "Chạm một thẻ, rồi chạm nhóm em chọn.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "ql", label: "Quản lí" },
          { id: "td", label: "Tự động hóa" },
          { id: "kt", label: "Khoa học, kĩ thuật" },
          { id: "cl", label: "Cách làm việc" },
        ],
        items: [
          { id: "nh", label: "Sổ ngân hàng", bin: "ql" },
          { id: "rb", label: "Robot", bin: "td" },
          { id: "tt", label: "Dự báo bão", bin: "kt" },
          { id: "ol", label: "Học online", bin: "cl" },
          { id: "mh", label: "Mua online", bin: "cl" },
        ],
      },
    },
    {
      name: "timeline",
      label: "Mốc năm",
      info: [
        { t: "Dòng thời gian", x: "Bốn thành tựu lớn xếp theo năm.", sel: ".tl-track" },
        { t: "Đoán năm", x: "Chọn năm đoán trước, đúng thì mốc mở ra.", sel: ".tl-det" },
      ],
      params: {
        guess: true,
        events: [
          { y: "1957", t: "FORTRAN", x: "Ngôn ngữ lập trình bậc cao đầu tiên được công bố." },
          { y: "1964", t: "OS/360", x: "Hệ điều hành đưa ra hầu hết nguyên lí của hệ điều hành hiện đại." },
          { y: "1983", t: "TCP/IP", x: "Giao thức quy định cách các máy trao đổi dữ liệu trên Internet." },
          { y: "1992", t: "World Wide Web", x: "Giúp việc truy cập và dùng Internet trở nên dễ dàng." },
        ],
      },
    },
    {
      name: "catch",
      label: "Thiết bị",
      info: [
        { t: "Vật rơi", x: "Mỗi thiết bị rơi xuống chậm. Em chạm hộp đúng, hoặc bấm **Tạm dừng**.", sel: ".ct-stage" },
        { t: "Hai hộp", x: "**Thông minh**: nối mạng, trao đổi dữ liệu. **Thường**: dùng riêng lẻ.", sel: ".ct-lanes" },
      ],
      params: {
        prompt: "Thiết bị này **thông minh** hay **thường**?",
        mode: "rain",
        lanes: [
          { id: "s", label: "Thông minh", icon: "wifi" },
          { id: "n", label: "Thường", icon: "tool" },
        ],
        items: [
          { id: "a", label: "Camera **nối mạng**", icon: "camera", lane: "s", why: "Nối mạng và gửi **dữ liệu** đi: thiết bị thông minh." },
          { id: "b", label: "Lịch **vạn niên**", icon: "book", lane: "n", why: "Chỉ để xem, không kết nối: thiết bị **thường**." },
          { id: "c", label: "Điện thoại **thông minh**", icon: "mobile", lane: "s", why: "Tự xử lí và **kết nối** mạng." },
          { id: "d", label: "Cân **điện tử**", icon: "plug", lane: "n", why: "Chỉ đo và hiển thị, không trao đổi dữ liệu." },
          { id: "e", label: "Loa **kết nối** Wi-Fi", icon: "vol", lane: "s", why: "Nhận lệnh qua **mạng**: thông minh." },
          { id: "f", label: "Máy ảnh **số**", icon: "camera", lane: "n", why: "Chụp ảnh nhưng không tự kết nối mạng." },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xếp 2 thẻ vào đúng nhóm",
      hint: "Chạm một thẻ, rồi chạm nhóm em chọn.",
      when: { type: "value", v: 2 },
      say: "Tin học có mặt ở khắp nơi!",
      card: { title: "Bốn lĩnh vực", text: "Tin học giúp quản lí, tự động hóa, giải bài toán khoa học kĩ thuật và đổi cách làm việc, giao tiếp." },
    },
    {
      tab: 0,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Sai thì thẻ quay về, em chọn lại nhóm khác.",
      when: { type: "done" },
      say: "Xếp đủ cả năm thẻ rồi!",
    },
    {
      tab: 1,
      text: "Đoán đúng năm của 2 mốc",
      hint: "Chạm một mốc rồi chọn năm trong ba nút.",
      when: { type: "view", seen: 2 },
      say: "Đoán trúng rồi!",
      card: { title: "FORTRAN, 1957", text: "Đây là ngôn ngữ lập trình bậc cao đầu tiên, về sau có thêm COBOL, C, Pascal, Python." },
    },
    {
      tab: 1,
      text: "Mở đủ 4 mốc thành tựu",
      hint: "Còn mốc dấu ? thì chạm và đoán năm.",
      when: { type: "all" },
      say: "Từ hệ điều hành đến Web, mỗi mốc đổi cả thế giới.",
    },
    {
      tab: 1,
      text: "Ngôn ngữ bậc cao đầu tiên?",
      hint: "Nhìn mốc năm 1957.",
      ask: { type: "choice", options: ["FORTRAN", "Python", "Pascal", "Windows"], answer: 0 },
      say: "Đúng, FORTRAN!",
    },
    {
      tab: 2,
      text: "Phân loại đúng **3 thiết bị**",
      hint: "Thiết bị thông minh phải nối mạng và trao đổi dữ liệu.",
      when: { type: "value", gte: 3 },
      say: "Kết nối và tự chủ là hai dấu hiệu chính.",
      card: { title: "Thiết bị **thông minh**", text: "Có thể **kết nối** để trao đổi dữ liệu và tự chủ ở mức nhất định. Đây là thành phần chủ chốt của **IoT**." },
    },
    {
      tab: 2,
      text: "Phân loại hết **6 thiết bị**",
      hint: "Sai thì mất tim, hết tim thì chạy lại vòng.",
      when: { type: "done" },
      say: "Em hiểu thiết bị thông minh rồi!",
      card: { title: "Tri thức tăng giá trị", text: "Với điện thoại thông minh, **thiết kế và phần mềm** làm nên phần lớn giá trị, nguyên vật liệu và nhân công chưa tới một nửa." },
    },
  ],
  cards: [
    {
      when: { type: "view", i: 2 },
      title: "TCP/IP, 1983",
      text: "Nhờ TCP/IP, các máy khác loại vẫn trao đổi được dữ liệu trên Internet.",
    },
  ],
});
