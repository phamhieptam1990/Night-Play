/* Bài 19. Câu lệnh rẽ nhánh if (Tin học 10, Chủ đề 5). Diễn đạt lại theo SGK; hình tự vẽ. Định dạng: docs/TINHOC-FORMAT.md */
(function () {
var DIEN = 'k = float(input("Số kWh: "))\nif k <= 50:\n    t = k * 1.678\nelif k <= 100:\n    t = 50 * 1.678 + (k - 50) * 1.734\nelse:\n'
  + '    t = 50 * 1.678 + 50 * 1.734 + (k - 100) * 2.014\nprint("Tiền điện:", round(t), "nghìn đồng")';
TH.defineLesson("b19", {
  head: ["Rẽ nhánh if:", "chọn đường theo điều kiện"],
  hero: "/tinhoc/lop-10/img/hero/b19.webp",
  title: "Câu lệnh rẽ nhánh if",
  fox: "Đoán True hay False rồi chạy lệnh if nào!",
  tabs: [
    {
      name: "sortmatch",
      label: "Đúng sai",
      info: [
        { t: "Hai nhóm", x: "Biểu thức lôgic chỉ cho True hoặc False.", sel: ".sm-bins" },
        { t: "Biểu thức", x: "Chạm thẻ rồi chạm nhóm em đoán.", sel: ".sm-pool" },
      ],
      params: {
        bins: [
          { id: "t", label: "True" },
          { id: "f", label: "False" },
        ],
        items: [
          { id: "e1", label: "100 % 4 == 0", bin: "t" },
          { id: "e2", label: "5 > 3 and 2 > 4", bin: "f" },
          { id: "e3", label: "5 > 3 or 2 > 4", bin: "t" },
          { id: "e4", label: "not (2 > 4)", bin: "t" },
          { id: "e5", label: '5 == "number"', bin: "f" },
          { id: "e6", label: "17 % 2 == 0", bin: "f" },
        ],
      },
    },
    {
      name: "trace",
      label: "Dò nhánh",
      info: [
        { t: "Dòng sáng", x: "Dòng sắp chạy được tô sáng.", sel: ".tr-code" },
        { t: "Bảng biến", x: "Xem k và t đổi sau mỗi bước.", sel: ".tr-vars" },
      ],
      params: { code: DIEN, input: "80" },
    },
    {
      name: "pyrun",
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
      text: "Bấm Bước đến khi chạy hết",
      hint: "Với 80 kWh, xem dòng nào được chạy.",
      when: { type: "done" },
      say: "Chỉ một nhánh được chạy!",
      card: { title: "if, elif, else", text: "Python thử điều kiện từ trên xuống, nhánh đầu tiên đúng được chạy, các nhánh còn lại bị bỏ qua." },
    },
    {
      tab: 1,
      text: "Với 80 kWh, nhánh nào chạy?",
      hint: "80 lớn hơn 50 nhưng không quá 100.",
      ask: { type: "choice", options: ["if k <= 50", "elif k <= 100", "else"], answer: 1 },
      say: "Đúng, nhánh elif!",
    },
    {
      tab: 2,
      text: "Chạy ví dụ Chẵn lẻ với số 7",
      hint: "Ô chọn ví dụ: Chẵn lẻ, rồi bấm Chạy.",
      when: { type: "run", ok: true, out: "Nhập n: 7\nSố lẻ.\n" },
      say: "7 chia 2 dư 1 nên là số lẻ!",
      card: { title: "Thụt lề", text: "Khối lệnh của if và else lùi vào cùng mức. Python dùng thụt lề, không dùng ngoặc nhọn." },
    },
    {
      tab: 2,
      text: "Chạy ví dụ Điện với 120 kWh",
      hint: "Bấm Sửa mã, chọn Điện rồi Chạy.",
      when: { type: "run", ok: true, out: "Số kWh: 120\nTiền điện: 211 nghìn đồng\n" },
      say: "120 kWh là 211 nghìn đồng!",
      card: { title: "Giá điện theo bậc", text: "Mỗi bậc một giá. Bảng giá ở đây theo sách, không phải giá điện hiện hành." },
    },
    {
      tab: 2,
      text: "Chạy ví dụ Nhuận với 1900",
      hint: "Bấm Sửa mã, chọn Nhuận ở ô chọn rồi Chạy.",
      when: { type: "run", ok: true, out: "Nhập năm: 1900\n1900 không phải năm nhuận\n" },
      say: "1900 chia hết 100 nhưng không chia hết 400!",
    },
    {
      tab: 2,
      text: "Năm 2024 là năm nhuận. Đúng hay sai?",
      hint: "Chia hết cho 4 và không chia hết cho 100.",
      ask: { type: "tf", answer: true },
      say: "Đúng, 2024 là năm nhuận!",
    },
    {
      tab: 2,
      text: "Python xác định khối lệnh bằng gì?",
      hint: "Nhìn cách các dòng trong if được viết.",
      ask: { type: "choice", options: ["Thụt lề", "Ngoặc nhọn", "begin và end"], answer: 0 },
      say: "Đúng, bằng thụt lề!",
    },
  ],
  cards: [],
});
})();
