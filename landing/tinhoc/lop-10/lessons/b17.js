/* Bài 17. Biến và lệnh gán (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
TH.defineLesson("b17", {
  head: ["Biến:", "gán, tính và đặt tên"],
  hero: "/tinhoc/lop-10/img/hero/b17.webp",
  title: "Biến và lệnh gán",
  fox: "Gán giá trị cho biến và xem kết quả nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b17-1.svg", alt: "Ba hộp có nhãn trên kệ, mỗi hộp chứa một giá trị", t: "**Biến** là hộp có nhãn", x: "Biến giống chiếc hộp có **tên** để chứa một giá trị. Gọi tên hộp là lấy được giá trị bên trong.", ex: "x = 5 là hộp x đang chứa số 5." },
    { img: "/tinhoc/lop-10/img/learn/b17-2.svg", alt: "Phép tính đổ kết quả vào một hộp qua mũi tên", t: "Lệnh **gán** dấu =", x: "Máy tính **vế phải** trước rồi bỏ kết quả vào hộp ở vế trái. Dấu = ở đây là gán, không phải bằng nhau.", ex: "y = x + 1 lấy x cộng 1 rồi cất vào y." },
    { img: "/tinhoc/lop-10/img/learn/b17-3.svg", alt: "Hai hộp đổi giá trị cho nhau bằng hai mũi tên", t: "Gán lại và **đổi chỗ**", x: "Gán giá trị mới thì giá trị cũ **mất đi**. Python cho đổi chỗ hai biến ngay trong một dòng.", ex: "x, y = y, x" },
    { img: "/tinhoc/lop-10/img/learn/b17-4.svg", alt: "Nhãn hợp lệ có dấu tích, nhãn bắt đầu bằng số bị gạch", t: "Quy tắc **đặt tên**", x: "Chỉ dùng chữ cái, chữ số và dấu _ ; **không bắt đầu bằng số**, không có dấu cách, không trùng từ khóa.", ex: "so_luong dùng được, 2so thì không." },
  ],
  tabs: [
    {
      name: "varroom",
      label: "Hộp biến",
      icon: "variable",
      info: [
        { t: "Hộp biến", x: "Mỗi **hộp** có tên và giá trị. Chạm hộp để chọn.", sel: ".vr-shelf" },
        { t: "Giá trị", x: "Chạm giá trị để gán vào hộp đã chọn.", sel: ".vr-dock" },
      ],
      params: {
        mode: "boxes",
        prompt: "Chạm hộp rồi chạm giá trị để **gán**.",
        done: "Xong! x và y đã đổi chỗ cho nhau.",
        boxes: [{ name: "x" }, { name: "y" }],
        values: [5, 7, { expr: "x + 1" }],
        goal: { x: 6, y: 5 },
      },
    },
    {
      name: "pyrun",
      label: "Gán biến",
      icon: "code",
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
      icon: "step",
      info: [
        { t: "Dòng sáng", x: "Dòng đang sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Giá trị biến đổi sau mỗi bước.", sel: ".tr-vars" },
      ],
      params: { code: "x = 10\ny = x**2 - 1\nx = x/2 + y\nprint(x, y)" },
    },
    {
      name: "sortmatch",
      label: "Tên biến",
      icon: "textsize",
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
      text: "Gán **5** vào hộp x",
      hint: "Chạm hộp x, rồi chạm số 5.",
      when: { type: "assign", name: "x", val: 5 },
      say: "x = 5: hộp x giờ chứa số 5!",
      card: { title: "Lệnh gán", text: "x = 5 cất giá trị 5 vào hộp tên x. Gán giá trị mới thì giá trị cũ mất đi." },
    },
    {
      tab: 0,
      text: "Gán y bằng x + 1",
      hint: "Chạm hộp y rồi chạm x + 1. Hộp x phải có số trước.",
      when: { type: "assign", name: "y", val: 6 },
      say: "Máy lấy x cộng 1 rồi cất vào y!",
      card: { title: "Vế phải tính trước", text: "Với y = x + 1, máy tính vế phải bằng giá trị hiện có của x rồi mới ghi vào y." },
    },
    {
      tab: 0,
      text: "Chạm hộp x rồi hộp y để đổi chỗ",
      hint: "Chạm một hộp, rồi chạm hộp còn lại.",
      when: { type: "done" },
      say: "x, y = y, x đổi chỗ trong một dòng!",
    },
    {
      tab: 1,
      text: "Chạy ví dụ Đổi chỗ",
      hint: "Ô chọn ví dụ: Đổi chỗ, rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "7 10\n" },
      say: "x và y đã đổi chỗ cho nhau!",
      card: { title: "Gán đồng thời", text: "x, y = y, x đổi giá trị hai biến ngay trong một dòng, không cần biến trung gian." },
    },
    {
      tab: 1,
      text: "Chạy ví dụ Đổi giây",
      hint: "Bấm Sửa mã, chọn Đổi giây rồi Chạy.",
      when: { type: "run", ok: true, out: "684500 giây = 7 ngày 22 giờ 8 phút 20 giây\n" },
      say: "684 500 giây là 7 ngày 22 giờ!",
      card: { title: "// và %", text: "// cho thương nguyên, % cho số dư. Cặp này tách một số thành từng đơn vị lớn nhỏ." },
    },

    {
      tab: 2,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Nhìn bảng biến đổi sau mỗi bước.",
      when: { type: "done" },
      say: "Biến x được gán lại hai lần!",
      card: { title: "Gán lại", text: "Lệnh gán tính vế phải bằng giá trị hiện có rồi mới ghi vào biến. x = x/2 + y dùng x cũ." },
    },
    {
      tab: 2,
      text: "Sau dòng y = x**2 - 1, y bằng?",
      hint: "Lúc đó x vẫn bằng 10.",
      ask: { type: "num", label: "Giá trị của y", answer: "99" },
      say: "Đúng, y = 99!",
    },
    {
      tab: 3,
      text: "Xếp 3 tên vào đúng nhóm",
      hint: "Tên không bắt đầu bằng chữ số, không dấu cách.",
      when: { type: "value", v: 3 },
      say: "Em nhận ra tên hợp lệ rồi!",
      card: { title: "Đặt tên biến", text: "Chỉ dùng chữ cái, chữ số và dấu _, không bắt đầu bằng chữ số, không trùng từ khóa như for, if." },
    },
    {
      tab: 3,
      text: "Xếp nốt các tên còn lại",
      hint: "true khác True: Python phân biệt hoa thường.",
      when: { type: "done" },
      say: "Sáu tên đã vào đúng nhóm!",
    },

  ],
  cards: [],
});
