/* Sổ tay sống bài 9 (bảng đối chiếu ý bài gốc: docs/STATE-TINHOC-V3.md). Nửa trên là cảnh nhỏ chạm được. */
import { createBook } from "../core/sotay.js";
import { el, announce } from "../core/ui.js";
import { sfx } from "../core/sound.js";

const kw = (text, run) => `<button type="button" class="kw" data-run="${run}">${text}</button>`;
const WORMS = [
  ["1999", "Melissa", "Sâu máy tính gây thiệt hại hơn 1 tỉ USD."],
  ["2001", "Code Red", "Khoảng 2 tỉ USD thiệt hại chỉ trong 10 ngày."],
  ["2017", "WannaCry", "Mã hoá ổ đĩa của nạn nhân để đòi tiền chuộc."],
];
/* dòng thời gian: chạm một năm thì con sâu năm đó hiện ra */
function timeline(say) {
  const box = el("div", { class: "fig years", role: "group", "aria-label": "Ba con sâu máy tính nổi tiếng" });
  WORMS.forEach(([year, name, text], n) => box.append(el("button", {
    type: "button", "data-k": "year" + n, "aria-pressed": "false", on: { click: (e) => {
      [...box.children].forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
      sfx.tick();
      say(`${name}, ${year}: ${text}`);
      announce(name);
    } },
  }, [el("b", { text: year }), el("span", { text: name })])));
  return box;
}

const tr = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`;
export const PRINT = `<h1>Tin học 10 · Bài 9: An toàn trên không gian mạng</h1>
<h2>Mã độc</h2><p>Phần mềm do kẻ xấu viết để phá hoại, ăn cắp thông tin hoặc chiếm quyền điều khiển máy.</p>
<table>${tr("Virus", "Đoạn mã, phải gắn vào phần mềm khác mới lây")}${tr("Worm", "Phần mềm hoàn chỉnh, tự lây qua mạng và lỗ hổng")}
${tr("Trojan", "Giả dạng phần mềm lành; ví dụ keylogger, spyware")}</table>
<h2>Lừa đảo</h2><p>Cẩn thận thư lạ, liên kết "nhận quà", tài khoản mới kết bạn. Kiểm tra người gửi, hỏi lại bằng cách khác.</p>
<h2>Bắt nạt trên mạng</h2><p>Không đáp trả. Lưu bằng chứng, kể người lớn. Nghiêm trọng thì báo công an.</p>
<h2>Phòng chống</h2><p>Không tải bẻ khoá, không mở liên kết lạ, quét ổ rời, giữ kín mật khẩu, dùng phần mềm diệt mã độc.
Wi-Fi công cộng: tránh nhập mật khẩu quan trọng.</p>
<h2>Quét</h2><table>${tr("Quick scan", "Nơi nguy cơ cao")}${tr("Full scan", "Mọi ổ đĩa, có thể hơn 1 giờ")}${tr("Custom scan", "Thư mục em chọn")}</table>
<h2>Sâu nổi tiếng</h2><table>${WORMS.map(([y, n, x]) => tr(`${n} (${y})`, x)).join("")}</table>`;

export function lessonBook({ show, hide, play }) {
  /* acts: bấm từ khoá thì cảnh nhỏ diễn lại */
  const act = (kind, map) => Object.fromEntries(Object.entries(map).map(([name, state]) => [name, () => play(kind, state)]));
  const PAGES = [
    { t: "Mã độc", key: "phần mềm độc hại phá hoại chiếm quyền", vig: "mal", state: "idle",
      html: `<p><span class="term">Mã độc</span> là phần mềm do kẻ xấu viết để <span class="term">phá hoại, ăn cắp thông tin</span> hoặc chiếm quyền điều khiển máy.</p>
<p>Dấu hiệu hay gặp: máy bỗng chậm, hiện quảng cáo lạ, mất tệp.</p>`,
      why: "<p>Ba loại hay được nhắc: virus, worm (sâu) và trojan. Khác nhau ở cách lây và ở chỗ có tự đứng một mình được không.</p>" },
    { t: "Virus", key: "gắn vào phần mềm khác lây", vig: "virus", state: "bad", acts: act("virus", { again: "bad" }),
      html: `<p><span class="term">Virus</span> chỉ là một đoạn mã. Nó <span class="term">phải gắn vào phần mềm khác</span> mới lây được.</p>
<p>${kw("Xem nó bám từng file", "again")}.</p>`,
      why: "<p>Vì không tự chạy riêng, virus chờ em mở file đã bị gắn. Ổ đĩa rời mang file đi đâu thì virus theo đó.</p>" },
    { t: "Worm (sâu)", key: "tự lây lan mạng lỗ hổng phần mềm hoàn chỉnh", vig: "worm", state: "bad", acts: act("worm", { again: "bad" }),
      html: `<p><span class="term">Worm</span> là phần mềm <span class="term">hoàn chỉnh</span>, <span class="term">tự lây lan</span> qua mạng, lợi dụng lỗ hổng.</p>
<p>${kw("Xem nó sang máy bạn", "again")}.</p>`,
      why: "<p>Virus cần gắn vào phần mềm khác, worm thì không. Vì tự đi được nên worm lan rất nhanh.</p>" },
    { t: "Trojan", key: "giả dạng phần mềm lành keylogger spyware ghi phím", vig: "trojan", state: "bad", acts: act("trojan", { again: "bad" }),
      html: `<p><span class="term">Trojan</span> <span class="term">giả dạng phần mềm lành</span> để lừa em tự cài, rồi ăn cắp thông tin hoặc chiếm quyền máy.</p>
<p>${kw("Mở bụng ngựa gỗ", "again")}.</p>`,
      why: "<p>Tên lấy từ chuyện con ngựa gỗ thành Troy. Trình ghi phím (keylogger) và phần mềm gián điệp (spyware) là những kiểu trojan.</p>" },
    { t: "Lừa đảo trên mạng", key: "liên kết lạ nhận quà thư email kết bạn giả mạo tài khoản", vig: "phish", state: "bad",
      acts: { ...act("phish", { hook: "bad" }), ...act("stranger", { fake: "bad" }) },
      html: `<p>Thư lạ, ${kw("link nhận quà", "hook")}, ${kw("tài khoản mới xin kết bạn", "fake")} đều có thể là bẫy.</p>
<p><span class="term">Kiểm tra người gửi</span> trước khi bấm. Liên kết lạ từ bạn bè cũng hỏi lại bằng cách khác.</p>`,
      why: "<p>Kẻ xấu hay giả mạo người quen hoặc lập tài khoản mới. Đừng kết bạn dễ dãi, đừng cho số điện thoại, đừng gõ mật khẩu vào trang lạ.</p>" },
    { t: "Bắt nạt trên mạng", key: "cyberbullying bằng chứng công an người lớn", vig: "bully", state: "bad",
      acts: act("bully", { fight: "bad", calm: "good" }),
      html: `<p><span class="term">Đừng đáp trả</span>: ${kw("cãi lại", "fight")} chỉ làm to chuyện.</p>
<p><span class="term">Lưu bằng chứng</span>, chặn, ${kw("kể với người lớn", "calm")}. Nghiêm trọng thì <span class="term">báo công an</span>.</p>`,
      why: "<p>Ảnh chụp màn hình có tên và giờ giúp người lớn xử lí đúng người, đúng việc.</p>" },
    { t: "Wi-Fi công cộng", key: "wifi mã hoá mật khẩu quán", vig: "wifi", state: "bad", acts: act("wifi", { leak: "bad", safe: "good" }),
      html: `<p>Wi-Fi công cộng thường <span class="term">không mã hoá</span>: thông tin ${kw("dễ bị đọc trộm", "leak")}.</p>
<p>${kw("Tránh nhập mật khẩu quan trọng", "safe")} khi đang dùng nó.</p>`,
      why: "<p>Mã hoá là biến thông tin thành thứ người ngoài đọc không hiểu. Không có nó thì người chung mạng có thể xem được.</p>" },
    { t: "Phòng chống mã độc", key: "bẻ khoá liên kết ổ đĩa rời mật khẩu diệt", vig: "shield", state: "good",
      html: `<p>Không tải phần mềm <span class="term">bẻ khoá</span>. Không mở <span class="term">liên kết lạ</span>.</p>
<p><span class="term">Quét ổ đĩa rời</span> trước khi mở. Giữ kín <span class="term">mật khẩu</span>. Dùng <span class="term">phần mềm diệt mã độc</span>.</p>`,
      why: "<p>Không có lớp nào che được hết. Nhiều thói quen nhỏ cộng lại mới thành giáp.</p>" },
    { t: "Ba kiểu quét", key: "quick full custom scan quét", vig: "virus", state: "bad",
      acts: act("virus", { quick: "quick", full: "full", custom: "custom" }),
      html: `<p>${kw("Quick scan", "quick")}: quét những nơi nguy cơ cao.</p>
<p>${kw("Full scan", "full")}: quét <span class="term">mọi ổ đĩa</span>, có thể hơn 1 giờ.</p>
<p>${kw("Custom scan", "custom")}: quét <span class="term">thư mục em chọn</span>.</p>` },
    { t: "Sâu nổi tiếng", key: "melissa code red wannacry 1999 2001 2017 tiền chuộc", vig: "worm", state: "bad", fig: timeline,
      html: `<p>Chạm một năm. Sâu máy tính có thể gây thiệt hại <span class="term">hàng tỉ USD</span>.</p>`,
      why: "<p>Code Red: khoảng 2 tỉ USD trong 10 ngày, tức trung bình 200 triệu USD mỗi ngày.</p>" },
  ];

  const quiz = (q, options, answer, vig, state, result, after) => ({
    vig, state: "idle", q: `<p>${q}</p>`, options, answer, after,
    async run() {
      play(vig, state);
      await new Promise((r) => setTimeout(r, 2200));
      return result;
    },
  });
  const QUIZ = [
    quiz("Loại mã độc nào <b>phải gắn vào phần mềm khác</b> mới lây được?", ["Virus", "Worm", "Trojan"], 0, "virus", "bad", "virus bám vào từng file",
      "Worm tự lây, trojan thì giả dạng phần mềm lành."),
    quiz("Email lạ có liên kết \"nhận quà\". Em làm gì?", ["Bấm xem thử", "Không bấm, xoá đi", "Chuyển cho bạn"], 1, "phish", "bad",
      "bấm thử là mắc câu", "Chuyển cho bạn thì bạn mắc câu thay."),
    quiz("Chế độ nào quét toàn bộ mọi ổ đĩa?", ["Quick scan", "Full scan", "Custom scan"], 1, "virus", "full", "Full scan đi hết mọi ổ",
      "Quick quét nơi nguy cơ cao, Custom quét thư mục em chọn."),
  ];

  return createBook({ title: "Bài 9 · An toàn mạng", pages: PAGES, quiz: QUIZ, show, hide, print: PRINT });
}
