/* Bài 1. Thông tin và xử lí thông tin (Tin học 10, Chủ đề 1). Diễn đạt lại theo SGK Tin học 10 – Kết nối tri thức; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b01", {
  head: ["Dữ liệu:", "từ con số thành thông tin"],   // tiêu đề hai tông: phần đậm + phần nhấn (màu accent)
  hero: "/tinhoc/lop-10/img/hero/b01.webp",   // (tùy chọn) ảnh hero WebP ≤60KB, vd "/tinhoc/lop-10/img/hero/b01.webp"
  title: "Thông tin và xử lí thông tin",
  fox: "Cho dữ liệu chạy qua ống xử lí nào!",
  learn: [   // bước Học: 4 thẻ, mỗi thẻ 1 hình tự vẽ (lop-10/img/learn/), diễn đạt lại bằng lời mình
    { img: "/tinhoc/lop-10/img/learn/b01-1.svg", alt: "Những khối số và kí hiệu rải rác, chưa có ý nghĩa gì", t: "**Dữ liệu** là gì?", x: "Dữ liệu là những con số, chữ cái, kí hiệu hay âm thanh, hình ảnh còn rời rạc. Tự chúng chưa cho em biết điều gì.", ex: "Dãy số 7, 9, 6, 8 hay con số 39 đứng một mình." },
    { img: "/tinhoc/lop-10/img/learn/b01-2.svg", alt: "Bóng đèn sáng trên các cột số liệu: dữ liệu đã có ý nghĩa", t: "**Thông tin** là gì?", x: "Thông tin là **ý nghĩa** rút ra từ dữ liệu, giúp em hiểu rõ hơn và quyết định đúng hơn.", ex: "“Điểm trung bình của em là 7,5” cho biết em học khá." },
    { img: "/tinhoc/lop-10/img/learn/b01-3.svg", alt: "Máy xử lí nhận các khối dữ liệu rồi đưa ra một khối thông tin sáng", t: "**Xử lí**: biến dữ liệu thành thông tin", x: "Xử lí là tính toán, so sánh, sắp xếp dữ liệu. Cùng một dữ liệu, bối cảnh khác thì **thông tin khác**.", ex: "39°C trong bản tin thời tiết là trời rất nóng, trong bệnh án là sốt cao." },
    { img: "/tinhoc/lop-10/img/learn/b01-4.svg", alt: "Cầu thang năm bậc đơn vị thông tin, mỗi bậc lớn hơn bậc dưới nhiều lần", t: "Đo lượng thông tin", x: "Đơn vị nhỏ nhất là **bit** (0 hoặc 1). 8 bit là 1 **byte**, rồi KB, MB, GB: mỗi bậc gấp 1024 lần bậc dưới.", ex: "Một bức ảnh chụp bằng điện thoại thường nặng vài MB." },
  ],
  tabs: [
    {
      name: "pipe", info: [{ t: "Đầu vào", x: "Dữ liệu là những con số, chữ rời rạc, chưa có ý nghĩa.", sel: ".pipe-track .pipe-box:first-child" }, { t: "Xử lí", x: "Máy xử lí biến dữ liệu thành thông tin hữu ích.", sel: ".pipe-proc" }, { t: "Kết quả", x: "Sau khi xử lí, ta nhận được thông tin.", sel: ".pipe-track .pipe-box:last-child" }], 
      label: "Ống xử lí",
      params: {
        machine: "/tinhoc/engine/img/pipe/machine.svg",
        presets: [
          {
            label: "Điểm thi",
            icon: "/tinhoc/engine/img/pipe/score.svg",
            inputs: ["7", "9", "6", "8"],
            proc: "Tính điểm trung bình",
            outputs: ["7,5"],
            info: "Dữ liệu là bốn con số. Sau xử lí ra 7,5: thông tin cho biết em học mức khá.",
          },
          {
            label: "Thời tiết",
            icon: "/tinhoc/engine/img/pipe/weather.svg",
            inputs: ["39°C", "nắng", "gió nhẹ"],
            proc: "Tổng hợp dự báo",
            outputs: ["Trời rất nóng"],
            info: "Trong bản tin thời tiết, 39°C mang thông tin “trời rất nóng”.",
          },
          {
            label: "Bệnh án",
            icon: "/tinhoc/engine/img/pipe/medical.svg",
            inputs: ["39°C", "ho", "mệt"],
            proc: "Bác sĩ chẩn đoán",
            outputs: ["Sốt cao"],
            info: "Cũng 39°C nhưng trong bệnh án lại là “sốt cao”.",
          },
          {
            label: "Gõ phím",
            icon: "/tinhoc/engine/img/pipe/keyboard.svg",
            inputs: ["h", "i"],
            proc: "Đổi thành dãy bit",
            outputs: ["01101000", "01101001"],
            info: "Mỗi kí tự gõ vào được máy đổi thành dãy 8 bit.",
          },
        ],
      },
    },
    {
      name: "catch",
      label: "Phân loại",
      info: [
        { t: "Băng chuyền", x: "Vật trượt chậm. Em chạm hộp đúng, hoặc bấm **Tạm dừng** cho đỡ vội.", sel: ".ct-stage" },
        { t: "Hai hộp", x: "**Dữ liệu rời** chưa có nghĩa, **thông tin** đã cho em biết điều gì đó.", sel: ".ct-lanes" },
      ],
      params: {
        prompt: "Vật này là **dữ liệu** hay **thông tin**?",
        mode: "belt",
        lanes: [
          { id: "d", label: "Dữ liệu rời", icon: "cube" },
          { id: "t", label: "Thông tin", icon: "bulb" },
        ],
        items: [
          { id: "a", label: "**39**", icon: "file", lane: "d", why: "Con số đứng một mình thì **chưa nói** được điều gì." },
          { id: "b", label: "Trời **rất nóng**", icon: "bulb", lane: "t", why: "Đã có **ý nghĩa**: em biết nên mặc đồ mỏng." },
          { id: "c", label: "7, 9, 6, 8", icon: "file", lane: "d", why: "Bốn con số **rời rạc**, chưa cho biết em học thế nào." },
          { id: "d", label: "Em học **khá**", icon: "bulb", lane: "t", why: "Rút ra từ điểm số: đây là **thông tin**." },
          { id: "e", label: "xanh, đỏ, vàng", icon: "file", lane: "d", why: "Ba từ **rời rạc**, chưa biết nói về điều gì." },
          { id: "f", label: "**Mang áo mưa**", icon: "bulb", lane: "t", why: "Lời khuyên có **ý nghĩa**, giúp em quyết định." },
        ],
      },
    },
    { name: "units", info: [{ t: "Các bậc", x: "Mỗi bậc lớn hơn bậc trước 1024 lần.", sel: ".un-stairs" }, { t: "Ô số", x: "Em thử nhập số để đổi đơn vị.", sel: ".thw-field" }],  label: "Đơn vị", params: { start: 1, unit: "KB" } },
  ],
  missions: [
    {
      tab: 0,
      text: "Chạy ví dụ **Điểm thi**",
      hint: "Chọn Điểm thi rồi bấm Chạy.",
      when: { type: "run", i: 0 },
      say: "Dữ liệu vào, xử lí, kết quả ra: đó là 3 bước!",
      card: { title: "Ba bước xử lí", text: "**Tiếp nhận** dữ liệu, **xử lí** dữ liệu, đưa ra kết quả." },
    },
    { tab: 0, text: "Chạy ví dụ **Thời tiết**", hint: "Chọn Thời tiết rồi bấm Chạy.", when: { type: "run", i: 1 }, say: "39°C nghĩa là trời rất nóng." },
    {
      tab: 0,
      text: "Chạy ví dụ **Bệnh án** (cũng 39°C!)",
      hint: "Chọn Bệnh án rồi bấm Chạy.",
      when: { type: "run", i: 2 },
      say: "Cùng dữ liệu, thông tin khác nhau!",
      card: {
        title: "Thông tin phụ thuộc **bối cảnh**",
        text: "Một dữ liệu có thể mang nhiều thông tin; thiếu dữ liệu thì thông tin có thể sai hoặc không xác định.",
      },
    },
    {
      tab: 1,
      text: "Phân loại đúng **3 vật**",
      hint: "Chạm hộp Dữ liệu rời hoặc Thông tin; vật chạy chậm, có nút Tạm dừng.",
      when: { type: "value", gte: 3 },
      say: "Dữ liệu và thông tin khác nhau ở chỗ có ý nghĩa hay chưa!",
      card: { title: "Dữ liệu và **thông tin**", text: "Dữ liệu là con số, chữ **rời rạc**. Thông tin là điều **có nghĩa** rút ra sau khi xử lí dữ liệu." },
    },
    { tab: 1, text: "Phân loại hết **6 vật**", hint: "Sai thì mất tim, đủ 3 lần sai thì chạy lại vòng.", when: { type: "done" }, say: "Em phân biệt được dữ liệu và thông tin rồi!" },
    {
      tab: 2,
      text: "Chạm bậc **GB** trên thang đơn vị",
      hint: "Bậc GB nằm ở bậc thứ tư từ trái.",
      when: { type: "unit", unit: "GB" },
      say: "Mỗi bậc gấp 1024 lần bậc dưới.",
      card: { title: "1 GB = 1024 MB", text: "Các đơn vị hơn kém nhau 1024 = 2¹⁰ lần. 1 byte = 8 bit." },
    },
    {
      tab: 2,
      text: "1 KB bằng bao nhiêu byte?",
      hint: "Nhìn lại thang: KB gấp 1024 lần B.",
      ask: { type: "num", label: "Số byte", answer: "1024" },
      say: "Đúng, 1024 byte!",
    },
    {
      tab: 2,
      text: "2 MB bằng bao nhiêu KB?",
      hint: "Chọn bậc MB, nhập 2 và xem dòng KB.",
      ask: { type: "num", label: "Số KB", answer: "2048" },
      say: "2 × 1024 = 2048!",
    },
  ],
  cards: [],
});
