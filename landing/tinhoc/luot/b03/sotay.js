/* Sổ tay sống của bài 3 (đối chiếu SGK: docs/STATE-TINHOC-V3.md). */
import { createBook } from "../core/sotay.js";
import { wait } from "../core/kit-nha-may.js";

const kw = (text, key, run) => `<button type="button" class="kw" data-hot="${key}"${run ? ` data-run="${run}"` : ""}>${text}</button>`;

export const PRINT = `<h1>Tin học 10 · Bài 3: Kiểu dữ liệu và dữ liệu văn bản</h1>
<h2>Bốn nhóm dữ liệu</h2><p>Số · Văn bản · Lôgic (Đúng/Sai) · Đa phương tiện (ảnh, âm thanh). Máy đều lưu thành dãy bit.</p>
<h2>Số</h2><p>Số nguyên: không có phần lẻ (36). Số thực: có phần thập phân (1,52). Cách lưu khác nhau.</p>
<h2>Văn bản</h2><p>Dãy kí tự. Chữ, chữ số, dấu câu, dấu cách đều là kí tự; mỗi kí tự có một mã số.</p>
<h2>ASCII</h2><table><tr><th>dấu cách</th><th>0</th><th>A</th><th>a</th></tr><tr><td>32</td><td>48</td><td>65</td><td>97</td></tr></table>
<p>Chữ hoa trước chữ thường, lệch 32. Chữ liền nhau mã liền nhau: C = 67, G = 71, K = 75.</p>
<p>7 bit: 128 kí tự. 8 bit (mở rộng): 256 kí tự.</p>
<h2>Unicode và UTF-8</h2><p>Unicode: bảng mã chung, đủ cho tiếng Việt. UTF-8: A 1 byte; đ, ă, ê 2 byte; ở, ế 3 byte.</p>
<h2>Thẻ, giấy phép</h2><p>Ảnh: đa phương tiện. Họ tên: văn bản. Số hiệu: số (chỉ để so khớp thì có thể là văn bản). Còn hạn: lôgic.</p>`;

export function lessonBook(api) {
  const demo = () => api.st().demo;
  const PAGES = [
    { t: "Kiểu dữ liệu", key: "kiểu quyết định phép xử lí", floor: 0,
      html: `<p>Cùng là <code>2</code>: máy số cộng ra <code>4</code>, máy chữ dán thành <code>"22"</code>.</p>
<p><span class="term">Kiểu dữ liệu</span> quyết định cách lưu và phép xử lí làm được. Thử ${kw("máy số", "m0", "so")} và ${kw("máy chữ", "m1", "chu")}.</p>`,
      why: '<p>Trong Python, <code>"12" + "3"</code> ra <code>"123"</code>, còn <code>12 + 3</code> ra <code>15</code>. Lấy số cộng chữ thì máy báo lỗi.</p>',
      acts: { so: () => demo().run(0), chu: () => demo().run(1) } },
    { t: "Bốn nhóm dữ liệu", key: "số văn bản lôgic đa phương tiện đúng sai ảnh âm thanh", floor: 1,
      html: `<p>Dữ liệu chia thành bốn nhóm: <span class="term">số</span>, <span class="term">văn bản</span>,
<span class="term">lôgic</span> (Đúng/Sai) và <span class="term">đa phương tiện</span> (ảnh, âm thanh…).</p>
<p>Điểm 8,5 là số, tên bạn là văn bản. ${kw("Kéo món đồ", "item")} vào máy hợp kiểu.</p>`,
      why: "<p>Ảnh và âm thanh cũng được mã hoá thành dãy bit. Đem dãy đó đọc như chữ thì chỉ ra kí tự lạ.</p>" },
    { t: "Số nguyên, số thực", key: "phần lẻ thập phân int float", floor: 2,
      html: `<p><span class="term">Số nguyên</span> không có phần lẻ: lớp có 36 bạn. <span class="term">Số thực</span> có phần thập phân: cao 1,52 m.</p>
<p>Máy lưu hai loại theo cách khác nhau. Chạm ${kw("máy 123", "c0", "int")} và ${kw("máy 1.5", "c1", "float")}.</p>`,
      why: "<p><code>int(1.52)</code> bỏ phần lẻ, còn <code>1</code>. Python viết số thực bằng dấu chấm, không dùng dấu phẩy.</p>",
      acts: { int: () => demo().run(0), float: () => demo().run(1) } },
    { t: "Văn bản là dãy kí tự", key: "kí tự dấu cách chữ số len", floor: 3,
      html: `<p><span class="term">Văn bản</span> là một dãy <span class="term">kí tự</span>. Chữ, chữ số, dấu câu, dấu cách đều là kí tự.</p>
<p>“Chào 10A!” có 9 kí tự. ${kw("Chém hết", "saw", "all")} để đếm.</p>`,
      why: "<p>Số <code>10</code> nằm trong câu chỉ là hai kí tự <code>1</code> và <code>0</code>, không đem cộng được.</p>",
      acts: { all: () => demo().all() } },
    { t: "Mã ASCII", key: "bảng mã 65 97 48 32 hoa thường", floor: 4,
      html: `<p>Mỗi kí tự được lưu bằng một <span class="term">mã số</span> trong <span class="term">bảng mã</span> ASCII.</p>
<p><code>A</code> = 65, <code>a</code> = 97, <code>0</code> = 48, dấu cách = 32. ${kw("Gạt hoa/thường", "case", "flip")}: lệch đúng 32.</p>`,
      why: "<p>Chữ liền nhau có mã liền nhau: A 65, B 66, C 67… G 71, K 75. Chữ hoa đứng trước chữ thường trong bảng.</p>",
      acts: { flip: async () => { const d = demo(); d.to("A"); await wait(700); d.flip(); } } },
    { t: "7 bit và 8 bit", key: "bit nhị phân 128 256", floor: 5,
      html: `<p>ASCII gốc dùng <span class="term">7 bit</span>: 2<sup>7</sup> = <span class="term">128</span> kí tự.
Bản mở rộng dùng <span class="term">8 bit</span>: 256 kí tự.</p>
<p>Bật đèn để ghép mã, ví dụ ${kw("A = 1000001", "bit6,bit0", "a")}.</p>`,
      why: "<p>Mỗi đèn là một bit: bật là 1, tắt là 0. Thêm một bit thì số cách xếp gấp đôi.</p>",
      acts: { a: () => demo().set(65) } },
    { t: "Unicode", key: "bảng mã chung tiếng Việt có dấu", floor: 6,
      html: `<p>ASCII không đủ chỗ cho chữ Việt có dấu. <span class="term">Unicode</span> là bảng mã chung cho mọi ngôn ngữ.</p>
<p>Đổi ${kw("van", "valve")} rồi ${kw("gửi", "send", "send")}: máy nào cũng hiểu cùng một chữ.</p>`,
      why: "<p>Nhờ dùng chung bảng mã, tin nhắn có dấu gửi đi máy bạn vẫn đọc đúng.</p>",
      acts: { send: () => demo().send() } },
    { t: "UTF-8", key: "byte mã hoá Unicode", floor: 6,
      html: `<p><span class="term">UTF-8</span> là cách ghi mã Unicode thành byte: chữ không dấu 1 byte; <code>đ</code>, <code>ă</code>, <code>ê</code> 2 byte;
<code>ở</code>, <code>ế</code>, <code>ệ</code> 3 byte.</p>
<p>Cân thử ${kw("chữ ở", "t3", "o")}.</p>`,
      why: "<p>Chữ càng về sau trong bảng Unicode càng cần nhiều byte. Một số biểu tượng cần 4 byte. Chữ ASCII giữ nguyên 1 byte.</p>",
      acts: { o: () => demo().weigh(3) } },
    { t: "Thẻ nhiều kiểu", key: "giấy phép ảnh số hiệu họ tên còn hạn", floor: 7,
      html: `<p>Một tấm thẻ chứa nhiều kiểu: ${kw("ảnh", "face")} là đa phương tiện, họ tên là văn bản, ${kw("tuổi", "age")} là số,
${kw("còn hạn", "ok")} là lôgic.</p>`,
      why: "<p>Số hiệu giấy phép thường xếp vào kiểu số. Nếu chỉ dùng để so khớp, không tính toán, cũng có thể lưu như văn bản.</p>" },
  ];

  const QUIZ = [
    { floor: 4, q: "<p>Biết <code>A</code> có mã 65. Mã thập phân của <code>G</code> là bao nhiêu?</p>", options: ["71", "72", "70"], answer: 0,
      after: "Đếm B, C, D, E, F, G từ 65. Tương tự K = 75.",
      async run() { demo().to("G"); await wait(900); return "G = 71"; } },
    { floor: 5, q: "<p>Bảng mã ASCII gốc dùng 7 bit, biểu diễn được mấy kí tự?</p>", options: ["128", "256", "127"], answer: 0,
      after: "Đánh số từ 0 tới 127 là 128 mã.",
      async run() { demo().set(127); await wait(900); return "7 đèn bật hết là 127, tính cả số 0 được 128 mã"; } },
    { floor: 6, q: "<p>Trong UTF-8, chữ <code>Đ</code> chiếm mấy byte?</p>", options: ["1", "2", "4"], answer: 1,
      after: "Chữ A không dấu chỉ 1 byte.",
      async run() { demo().weigh(1); await wait(900); return "Đ chiếm 2 byte"; } },
  ];

  return createBook({ title: "Bài 3 · Kiểu dữ liệu", pages: PAGES, quiz: QUIZ, show: api.show, hide: api.hide, print: PRINT });
}
