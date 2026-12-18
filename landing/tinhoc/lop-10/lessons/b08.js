/* Bài 8. Mạng máy tính trong cuộc sống hiện đại (Tin học 10, Chủ đề 2). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b08", {
  head: ["Mạng máy tính:", "LAN, đám mây và IoT"],
  hero: "/tinhoc/lop-10/img/hero/b08.webp",
  title: "Mạng máy tính trong cuộc sống hiện đại",
  fox: "Phân biệt LAN với Internet rồi thử đám mây nào!",
  tabs: [
    {
      name: "sortmatch",
      label: "Loại mạng",
      info: [
        { t: "Hai loại mạng", x: "LAN nhỏ, có chủ; Internet toàn cầu, không ai sở hữu.", sel: ".sm-bins" },
        { t: "Thẻ đặc điểm", x: "Chạm một thẻ rồi chạm loại mạng phù hợp.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "lan", label: "LAN" },
          { id: "net", label: "Internet" },
        ],
        items: [
          { id: "t", label: "Mạng ở trường", bin: "lan" },
          { id: "g", label: "Mạng gia đình", bin: "lan" },
          { id: "sw", label: "Nối bằng Switch", bin: "lan" },
          { id: "tc", label: "Phạm vi toàn cầu", bin: "net" },
          { id: "kc", label: "Không ai sở hữu", bin: "net" },
          { id: "isp", label: "Nối qua ISP", bin: "net" },
        ],
      },
    },
    {
      name: "sortmatch",
      label: "Đám mây",
      info: [
        { t: "Ba dịch vụ", x: "SaaS thuê phần mềm, PaaS thuê nền tảng, IaaS thuê phần cứng.", sel: ".sm-bins" },
        { t: "Ví dụ", x: "Chạm một thẻ rồi chạm loại dịch vụ.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "saas", label: "SaaS" },
          { id: "paas", label: "PaaS" },
          { id: "iaas", label: "IaaS" },
        ],
        items: [
          { id: "gd", label: "Google Docs", bin: "saas" },
          { id: "zm", label: "Zoom", bin: "saas" },
          { id: "bd", label: "Bản đồ số", bin: "paas" },
          { id: "db", label: "Quản trị CSDL", bin: "paas" },
          { id: "ms", label: "Máy chủ thuê", bin: "iaas" },
          { id: "dp", label: "Dropbox", bin: "iaas" },
        ],
      },
    },
    {
      name: "calc",
      label: "IoT",
      info: [
        { t: "Chu kì gửi", x: "Thiết bị IoT gửi dữ liệu về trung tâm sau mỗi vài giây.", sel: ".cc-in" },
        { t: "Số lần gửi", x: "Số lần gửi tăng nhanh khi chu kì ngắn lại.", sel: ".cc-o" },
      ],
      params: {
        inputs: [
          { id: "s", label: "Gửi mỗi", unit: "giây", min: 5, max: 60, step: 5, value: 30 },
          { id: "g", label: "Chạy", unit: "giờ", min: 1, max: 24, step: 1, value: 1 },
        ],
        outputs: [
          { label: "Lần gửi mỗi giờ", expr: "3600/s", unit: "lần", dec: 0 },
          { label: "Tổng lần gửi", expr: "3600*g/s", unit: "lần", dec: 0 },
        ],
        stepsOpen: false,
        steps: ["Một giờ có {3600:0} giây", "{3600:0} ÷ {s} = {3600/s:0} lần mỗi giờ", "{3600/s:0} × {g} giờ = {3600*g/s:0} lần"],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xếp 3 thẻ vào đúng loại mạng",
      hint: "Chạm một thẻ, rồi chạm LAN hoặc Internet.",
      when: { type: "value", v: 3 },
      say: "Mạng nào cũng chỉ là máy nối với nhau!",
      card: { title: "LAN và Internet", text: "LAN là mạng cục bộ như nhà, trường, công ty. Internet là mạng toàn cầu nối nhiều LAN, không ai sở hữu riêng." },
    },
    {
      tab: 0,
      text: "Xếp nốt các thẻ còn lại",
      hint: "Sai thì thẻ quay về, em thử loại khác.",
      when: { type: "done" },
      say: "Em phân biệt được hai loại mạng rồi!",
    },
    {
      tab: 0,
      text: "Thiết bị nối LAN ra Internet?",
      hint: "Switch và HUB chỉ chuyển dữ liệu trong LAN.",
      ask: { type: "choice", options: ["Router", "Switch", "HUB", "Máy in"], answer: 0 },
      say: "Router dẫn dữ liệu ra ngoài LAN!",
    },
    {
      tab: 1,
      text: "Xếp 3 ví dụ vào đúng dịch vụ",
      hint: "SaaS là phần mềm dùng ngay qua mạng.",
      when: { type: "value", v: 3 },
      say: "Thuê dùng thay vì mua về máy!",
    },
    {
      tab: 1,
      text: "Xếp nốt các ví dụ còn lại",
      hint: "Máy chủ và ổ lưu trữ là phần cứng.",
      when: { type: "done" },
      say: "Ba tầng dịch vụ đám mây đủ cả!",
      card: { title: "Điện toán đám mây", text: "Dùng tài nguyên công nghệ thông tin qua Internet, trả tiền theo mức dùng. Linh hoạt, chất lượng cao, tiết kiệm." },
    },
    {
      tab: 1,
      text: "SaaS là viết tắt của dịch vụ nào?",
      hint: "S đầu tiên là Software.",
      ask: { type: "choice", options: ["Phần mềm", "Nền tảng", "Hạ tầng", "Mạng cục bộ"], answer: 0 },
      say: "SaaS là phần mềm như dịch vụ!",
    },
    {
      tab: 2,
      text: "Cho thiết bị chạy đủ 24 giờ, gửi mỗi 30 giây",
      hint: "Kéo thanh Chạy sang phải hết cỡ.",
      when: function (e) { return !!(e.v && e.v.g >= 24 && e.v.s === 30); },
      say: "Một ngày gửi tới 2 880 lần!",
      card: { title: "Kết nối vạn vật", text: "IoT nối các thiết bị thông minh để tự thu thập, trao đổi dữ liệu qua mạng, hoạt động liên tục, đỡ nhân công." },
    },
    {
      tab: 2,
      text: "Gửi mỗi 30 giây, một giờ gửi mấy lần?",
      hint: "Nhìn ô Lần gửi mỗi giờ khi chu kì là 30 giây.",
      ask: { type: "num", label: "Số lần mỗi giờ", answer: "120" },
      say: "Đúng, 3600 ÷ 30 = 120 lần!",
    },
    {
      tab: 2,
      text: "Đám mây thường trả tiền theo mức dùng?",
      hint: "Nhớ lợi ích kinh tế của đám mây.",
      ask: { type: "tf", answer: true },
      say: "Đúng, dùng bao nhiêu trả bấy nhiêu!",
    },
  ],
  cards: [],
});
