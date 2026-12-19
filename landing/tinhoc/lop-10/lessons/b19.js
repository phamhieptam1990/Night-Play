/* Bài 19. Câu lệnh rẽ nhánh if (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var DIEN = 'k = float(input("Số kWh: "))\nif k <= 50:\n    t = k * 1.678\nelif k <= 100:\n    t = 50 * 1.678 + (k - 50) * 1.734\nelse:\n'
  + '    t = 50 * 1.678 + 50 * 1.734 + (k - 100) * 2.014\nprint("Tiền điện:", round(t), "nghìn đồng")';
TH.defineLesson("b19", {
  head: ["Rẽ nhánh if:", "chọn đường theo điều kiện"],
  hero: "/tinhoc/lop-10/img/hero/b19.webp",
  title: "Câu lệnh rẽ nhánh if",
  fox: "Đoán True hay False rồi chạy lệnh if nào!",
  learn: [
    { img: "/tinhoc/lop-10/img/learn/b19-1.svg", alt: "Biển chỉ đường rẽ thành hai nhánh", t: "**Rẽ nhánh** là gì?", x: "Chương trình chọn **một trong các đường** tuỳ điều kiện đúng hay sai.", ex: "Trời mưa thì mang ô, không mưa thì thôi." },
    { img: "/tinhoc/lop-10/img/learn/b19-2.svg", alt: "Cánh cổng mở ra khi dấu tích sáng", t: "Câu lệnh **if**", x: "Khi **điều kiện** đúng, khối lệnh thụt lề bên dưới mới được chạy.", ex: "if k <= 50: dùng giá bậc 1." },
    { img: "/tinhoc/lop-10/img/learn/b19-3.svg", alt: "Ba bậc thang ứng với if, elif và else", t: "**elif** và **else**", x: "Python thử điều kiện **từ trên xuống**; else là đường còn lại khi mọi điều kiện đều sai.", ex: "Giá điện chia nhiều bậc." },
    { img: "/tinhoc/lop-10/img/learn/b19-4.svg", alt: "Các thanh lệnh lùi vào bên dưới thanh if", t: "**Thụt lề**", x: "Python dùng **thụt lề** (4 dấu cách) để biết lệnh nào thuộc nhánh nào.", ex: "Lệnh lùi vào nằm trong if." },
  ],
  tabs: [
    {
      name: "catch",
      icon: "check",
      label: "Đúng sai",
      info: [
        { t: "Hai làn", x: "Biểu thức lôgic chỉ cho True hoặc False.", sel: ".ct-lanes" },
        { t: "Băng chuyền", x: "Chạm đúng làn khi biểu thức chạy tới.", sel: ".ct-stage" },
      ],
      params: {
        prompt: "Biểu thức này **True** hay **False**?",
        mode: "belt",
        lanes: [
          { id: "t", label: "True", icon: "check" },
          { id: "f", label: "False", icon: "cross" },
        ],
        items: [
          { id: "e1", label: "100 % 4 == 0", lane: "t", why: "100 chia hết cho 4 nên dư **0**: True." },
          { id: "e2", label: "5 > 3 and 2 > 4", lane: "f", why: "**and** cần cả hai vế đúng, mà 2 > 4 sai." },
          { id: "e3", label: "5 > 3 or 2 > 4", lane: "t", why: "**or** chỉ cần một vế đúng, 5 > 3 đúng." },
          { id: "e4", label: "not (2 > 4)", lane: "t", why: "2 > 4 sai, **not** đảo thành True." },
          { id: "e5", label: '5 == "number"', lane: "f", why: "Số 5 và chuỗi không bằng nhau: False." },
          { id: "e6", label: "17 % 2 == 0", lane: "f", why: "17 chia 2 dư 1, nên **không** chẵn." },
        ],
      },
    },
    {
      name: "flow",
      icon: "branch",
      label: "Ngã ba",
      info: [
        { t: "Sơ đồ", x: "Mỗi khối là một bước, mũi tên chỉ đường đi.", sel: ".fl-stage" },
        { t: "Khay", x: "Chạm khối rồi chạm ô trống để lắp điều kiện.", sel: ".fl-dock" },
      ],
      params: {
        kind: "branch",
        vh: 108,
        prompt: "Lắp hai **điều kiện** vào ngã ba rồi chạy thử.",
        inputs: [{ id: "k", label: "k", unit: "kWh", min: 0, max: 150, step: 10, value: 80 }],
        nodes: [
          { id: "in", type: "io", label: "Nhập k", x: 13, y: 25, w: 56, h: 28, note: "Nhập số kWh vào biến **k**." },
          { id: "d1", type: "decide", slot: true, ph: "if ?", x: 46, y: 25, w: 84, h: 42, test: ["k", "<=", 50] },
          { id: "r1", type: "end", label: "Bậc 1", x: 86, y: 25, w: 44, h: 28, note: "k nhỏ hơn hoặc bằng 50: tính theo **giá bậc 1**." },
          { id: "r3", type: "end", label: "Bậc 3", x: 13, y: 75, w: 44, h: 28, note: "Mọi điều kiện đều sai: nhánh **else**, giá bậc 3." },
          { id: "d2", type: "decide", slot: true, ph: "elif ?", x: 46, y: 75, w: 84, h: 42, test: ["k", "<=", 100] },
          { id: "r2", type: "end", label: "Bậc 2", x: 86, y: 75, w: 44, h: 28, note: "k trong khoảng 51 đến 100: tính **giá bậc 2**." },
        ],
        edges: [["in", "d1"], ["d1", "r1", "yes"], ["d1", "d2", "no"], ["d2", "r2", "yes"], ["d2", "r3", "no"]],
        tray: [
          { id: "c1", label: "k <= 50", slot: "d1", why: "Hỏi **bậc nhỏ nhất** trước.", hint: "Điều kiện **nhỏ nhất** phải xét đầu tiên." },
          { id: "c2", label: "k <= 100", slot: "d2", why: "Đến đây k đã lớn hơn 50, chỉ cần hỏi k <= 100.", hint: "Ô này chỉ còn k lớn hơn 50, thử ô trên." },
          { id: "c3", label: "k > 150", hint: "Điều kiện này không có trong sơ đồ, thử khối khác." },
        ],
      },
    },
    {
      name: "trace",
      icon: "step",
      label: "Dò nhánh",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem k và t đổi sau mỗi bước.", sel: ".tr-vars" },
      ],
      params: { code: DIEN, input: "80" },
    },
    {
      name: "pyrun",
      icon: "code",
      label: "Chạy thử",
      info: [
        { t: "Ví dụ", x: "Chọn ví dụ ở ô chọn, sửa dữ liệu nhập rồi Chạy.", sel: ".pr-sel" },
        { t: "Thụt lề", x: "Khối lệnh của if lùi vào cùng mức.", sel: ".pr-ed" },
      ],
      params: {
        rows: 4,
        code: 'n = int(input("Nhập n: "))\nif n % 2 == 0:\n    print("Số chẵn.")\nelse:\n    print("Số lẻ.")',
        input: "7",
        examples: [
          {
            label: "Chẵn lẻ",
            code: 'n = int(input("Nhập n: "))\nif n % 2 == 0:\n    print("Số chẵn.")\nelse:\n    print("Số lẻ.")',
            input: "7",
          },
          { label: "Điện", code: DIEN, input: "120" },
          {
            label: "Nhuận",
            code: 'n = int(input("Nhập năm: "))\nif n % 400 == 0 or (n % 4 == 0 and n % 100 != 0):\n    print(n, "là năm nhuận")\nelse:\n    print(n, "không phải năm nhuận")',
            input: "1900",
          },
          {
            label: "Cam",
            code: 'kg = float(input("Số kg: "))\nif kg < 5:\n    tien = kg * 12000\nelse:\n    tien = kg * 10000\nprint("Phải trả:", round(tien), "đồng")',
            input: "3",
          },
        ],
      },
    },
  ],
  missions: [
    {
      tab: 0,
      text: "Xếp 3 biểu thức vào đúng nhóm",
      hint: "and cần cả hai đúng; or chỉ cần một đúng.",
      when: { type: "value", v: 3 },
      say: "Em đoán đúng rồi!",
      card: { title: "and, or, not", text: "and đúng khi cả hai vế đúng. or đúng khi có ít nhất một vế đúng. not đảo True thành False và ngược lại." },
    },
    {
      tab: 0,
      text: "Xếp nốt các biểu thức còn lại",
      hint: "% 2 == 0 là kiểm tra số chẵn.",
      when: { type: "done" },
      say: "Sáu biểu thức đã vào đúng nhóm!",
    },
    {
      tab: 1,
      text: "Lắp hai **điều kiện** vào ngã ba",
      hint: "Điều kiện nhỏ nhất xét trước.",
      when: { type: "done" },
      say: "Ngã ba đã lắp đủ!",
      card: { title: "Thứ tự điều kiện", text: "Python thử **từ trên xuống** và dừng ở nhánh đúng đầu tiên, nên điều kiện nhỏ hơn phải đặt trước." },
    },
    {
      tab: 1,
      text: "Chạy với k = 80, xem bi rẽ nhánh nào",
      hint: "Nút Chạy nằm góc phải dưới sơ đồ.",
      when: function (e) { return !!(e.type === "run" && e.ok && e.input && e.input.k === 80); },
      say: "80 lớn hơn 50 nên rẽ sang nhánh sau!",
    },
    {
      tab: 1,
      text: "Chỉnh k lên 120 rồi chạy",
      hint: "Chạm nút + vài lần, rồi bấm Chạy.",
      when: function (e) { return !!(e.type === "run" && e.ok && e.input && e.input.k > 100); },
      say: "Mọi điều kiện sai nên chạy nhánh else!",
    },
    {
      tab: 2,
      text: "Bấm Bước đến khi chạy hết",
      hint: "Với 80 kWh, xem dòng nào được chạy.",
      when: { type: "done" },
      say: "Chỉ một nhánh được chạy!",
      card: { title: "if, elif, else", text: "Python thử điều kiện từ trên xuống, nhánh đầu tiên đúng được chạy, các nhánh còn lại bị bỏ qua." },
    },
    {
      tab: 2,
      text: "Với 80 kWh, nhánh nào chạy?",
      hint: "80 lớn hơn 50 nhưng không quá 100.",
      ask: { type: "choice", options: ["if k <= 50", "elif k <= 100", "else"], answer: 1 },
      say: "Đúng, nhánh elif!",
    },
    {
      tab: 3,
      text: "Chạy ví dụ Chẵn lẻ với số 7",
      hint: "Ô chọn ví dụ: Chẵn lẻ, rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "Nhập n: 7\nSố lẻ.\n" },
      say: "7 chia 2 dư 1 nên là số lẻ!",
      card: { title: "Thụt lề", text: "Khối lệnh của if và else lùi vào cùng mức. Python dùng thụt lề, không dùng ngoặc nhọn." },
    },
    {
      tab: 3,
      text: "Chạy ví dụ Điện với 120 kWh",
      hint: "Bấm Sửa mã, chọn Điện rồi Chạy.",
      when: { type: "run", ok: true, out: "Số kWh: 120\nTiền điện: 211 nghìn đồng\n" },
      say: "120 kWh là 211 nghìn đồng!",
      card: { title: "Giá điện theo bậc", text: "Mỗi bậc một giá. Bảng giá ở đây theo sách, không phải giá điện hiện hành." },
    },
  ],
  cards: [],
});
})();
