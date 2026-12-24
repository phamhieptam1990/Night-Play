/* Dữ liệu 14 trang sổ bài 9 (đúng nội dung SGK trong ../sotay.js) và 14 ô mục lục. camera cần cho vài bộ đồ vật. */
import { virusScene, wormScene, trojanScene, kindsScene, phishScene, bullyScene, wifiScene, shieldScene, quizVirus, quizPhish } from "./scenes-story.js";
import { malScene } from "./scene-phone.js";
import { scanScene, quizScan } from "./scene-scan.js";
import { famousScene } from "./scene-famous.js";

const step = (line, state) => ({ line, state });
const side = (yaw, pitch = 0.45) => ({ yaw, pitch });

export const pages = (camera) => [
  { id: "mal", kind: "steps", name: "Mã độc", sub: "Kẻ xấu viết ra nó.", scene: malScene,
    steps: [
      step("Phần mềm để phá hoại, ăn cắp thông tin, chiếm quyền máy.", 0), step("Dấu hiệu: máy bỗng chậm.", 1),
      step("Dấu hiệu: quảng cáo lạ hiện ra.", 2), step("Dấu hiệu: tệp tự dưng biến mất.", 3),
    ],
    why: { text: "Ba loại hay nhắc: virus, worm, trojan. Khác ở cách lây và có tự đứng một mình được không.", view: side(0.5, 0.3) } },
  { id: "kinds", kind: "compare", name: "Ba loại", keepName: true, line: "Khác nhau ở cách lây.", sub: "Chọn một loại để xem.", scene: kindsScene(camera),
    items: [
      { id: "virus", name: "Virus", line: "Virus: đoạn mã, phải gắn vào phần mềm khác." },
      { id: "worm", name: "Worm", line: "Worm: phần mềm hoàn chỉnh, tự lây qua mạng." },
      { id: "trojan", name: "Trojan", line: "Trojan: giả làm phần mềm lành để em tự cài." },
    ] },
  { id: "virus", kind: "big", name: "Virus", line: "Chỉ là đoạn mã: phải gắn vào phần mềm khác mới lây.", sub: "Ổ rời mang tệp đi đâu, virus theo đó.",
    scene: virusScene(camera), why: { text: "Virus không tự chạy riêng: nó chờ em mở tệp đã bị gắn.", view: side(-0.2, 0.7) } },
  { id: "worm", kind: "big", name: "Worm (sâu)", line: "Phần mềm hoàn chỉnh, tự lây lan qua mạng.", sub: "Nó lợi dụng lỗ hổng để sang máy khác.",
    scene: wormScene(camera), why: { text: "Không cần gắn vào phần mềm khác, tự đi được nên lan rất nhanh.", view: side(-0.2, 0.7) } },
  { id: "trojan", kind: "big", name: "Trojan", line: "Giả dạng phần mềm lành để lừa em tự cài.", sub: "Keylogger (ghi phím), spyware (gián điệp) thuộc loại này.",
    scene: trojanScene(camera), why: { text: "Tên lấy từ chuyện con ngựa gỗ vào thành Troy: ngoài là quà, trong là quân.", view: side(-0.1, 0.6) } },
  { id: "phish", kind: "compare", name: "Lừa đảo", keepName: true, line: "Thư lạ, link quà, nick mới đều có thể là bẫy.", sub: "Kiểm tra người gửi trước khi bấm.",
    scene: phishScene(camera),
    items: [
      { id: "gift", name: "Link quà", line: "Bấm link nhận quà, gõ mật khẩu: bị câu mất." },
      { id: "fake", name: "Nick mới", line: "Nick mới xin kết bạn có thể giả người quen." },
      { id: "check", name: "Soi kỹ", line: "Soi địa chỉ, hỏi lại người gửi bằng cách khác." },
    ],
    why: { text: "Đừng kết bạn dễ dãi, đừng cho số điện thoại, đừng gõ mật khẩu vào trang lạ.", view: side(0.1, 0.5) } },
  { id: "bully", kind: "compare", name: "Bắt nạt mạng", keepName: true, line: "Đừng đáp trả.", sub: "Nghiêm trọng thì báo công an.", scene: bullyScene(camera),
    items: [
      { id: "fight", name: "Cãi lại", line: "Cãi lại chỉ làm to chuyện." },
      { id: "keep", name: "Lưu, chặn", line: "Chụp lại làm bằng chứng, rồi chặn." },
      { id: "calm", name: "Kể ra", line: "Kể với người lớn. Nặng thì báo công an." },
    ],
    why: { text: "Ảnh chụp có tên và giờ giúp người lớn xử lí đúng người, đúng việc.", view: side(0.1, 0.5) } },
  { id: "wifi", kind: "compare", name: "Wi-Fi công cộng", keepName: true, line: "Wi-Fi công cộng thường không mã hoá.", sub: "Chọn một cách.", scene: wifiScene(camera),
    items: [
      { id: "leak", name: "Gõ mật khẩu", line: "Gõ mật khẩu quan trọng: dễ bị đọc trộm." },
      { id: "safe", name: "Dùng 4G", line: "Tránh nhập mật khẩu quan trọng ở Wi-Fi lạ." },
    ],
    why: { text: "Mã hoá biến thông tin thành thứ người ngoài đọc không hiểu. Không có nó, người chung mạng xem được.", view: side(0.05, 0.6) } },
  { id: "shield", kind: "steps", name: "Phòng chống", sub: "Năm thói quen, một tấm khiên.", scene: shieldScene(camera),
    steps: [
      step("Không tải phần mềm bẻ khoá.", 1), step("Không mở liên kết lạ.", 2), step("Quét ổ đĩa rời trước khi mở.", 3),
      step("Giữ kín mật khẩu.", 4), step("Dùng phần mềm diệt mã độc.", 5),
    ],
    why: { text: "Không lớp nào che được hết. Nhiều thói quen nhỏ cộng lại mới thành giáp.", view: side(-0.35, 0.35) } },
  { id: "scan", kind: "compare", name: "Ba kiểu quét", line: "Phần mềm diệt mã độc có ba kiểu quét.", sub: "Chọn một kiểu.", keepName: true, scene: scanScene,
    items: [
      { id: "quick", name: "Quick scan", short: "Quick", line: "Quick scan: quét những nơi nguy cơ cao." },
      { id: "full", name: "Full scan", short: "Full", line: "Full scan: quét mọi ổ đĩa, có thể hơn 1 giờ." },
      { id: "custom", name: "Custom scan", short: "Custom", line: "Custom scan: quét thư mục em chọn." },
    ] },
  { id: "famous", kind: "steps", name: "Sâu nổi tiếng", sub: "Sâu có thể gây thiệt hại hàng tỉ USD.", scene: famousScene,
    steps: [
      step("1999, Melissa: thiệt hại hơn 1 tỉ USD.", 0), step("2001, Code Red: khoảng 2 tỉ USD trong 10 ngày.", 1),
      step("2017, WannaCry: mã hoá ổ đĩa để đòi tiền chuộc.", 2),
    ],
    why: { text: "Code Red: 2 tỉ USD trong 10 ngày, trung bình 200 triệu USD mỗi ngày.", view: side(-0.4, 0.25) } },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề 1", q: "Loại nào phải gắn vào phần mềm khác mới lây được?", scene: quizVirus(camera),
    options: ["Virus", "Worm", "Trojan"], answer: 0, wait: "Xem nó bám tệp nè…", after: "Worm tự lây, trojan giả phần mềm lành." },
  { id: "quiz2", kind: "quiz", name: "Gặp trong đề 2", q: "Email lạ có liên kết \u201cnhận quà\u201d. Em làm gì?", scene: quizPhish(camera),
    options: ["Bấm xem thử", "Không bấm, xoá", "Chuyển cho bạn"], answer: 1, wait: "Thử bấm xem sao…",
    after: "Bấm là mắc câu; chuyển cho bạn thì bạn mắc thay." },
  { id: "quiz3", kind: "quiz", name: "Gặp trong đề 3", q: "Chế độ nào quét toàn bộ mọi ổ đĩa?", scene: quizScan,
    options: ["Quick scan", "Full scan", "Custom scan"], answer: 1, wait: "Xem máy quét nè…",
    after: "Quick quét nơi nguy cơ cao, Custom quét thư mục em chọn." },
];

const I = {
  bug: '<path d="M9 9h6v7a3 3 0 01-6 0zM10 9a2 2 0 014 0M4 8l5 3M20 8l-5 3M4 17l5-3M20 17l-5-3M4 13h5M15 13h5"/>',
  three: '<path d="M6 8a2.5 2.5 0 100-.1zM18 8a2.5 2.5 0 100-.1zM12 18a2.5 2.5 0 100-.1z"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>', worm: '<path d="M3 15c3-6 6 4 9-1s5-6 9-2"/>',
  gift: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-4-6-8 0 0 0c8 0 4-6 0 0"/>', hook: '<path d="M14 3v11a4 4 0 11-8 0l3 2"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>', wifi: '<path d="M3 9a14 14 0 0118 0M6 13a9 9 0 0112 0M9.5 16.5a4 4 0 015 0M12 20h.1"/>',
  shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>', scan: '<path d="M10 17a7 7 0 100-14 7 7 0 000 14zM15 15l6 6"/>',
  year: '<path d="M4 6h16v14H4zM4 10h16M9 3v5M15 3v5"/>', q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["mal", "Mã độc", I.bug, "phần mềm độc hại dấu hiệu chậm quảng cáo mất tệp"], ["kinds", "3 loại", I.three, "so sánh virus worm trojan"],
  ["virus", "Virus", I.file, "gắn vào phần mềm lây"], ["worm", "Worm", I.worm, "sâu tự lây lan mạng lỗ hổng"],
  ["trojan", "Trojan", I.gift, "giả dạng keylogger spyware"], ["phish", "Lừa đảo", I.hook, "liên kết lạ nhận quà thư kết bạn"],
  ["bully", "Bắt nạt", I.chat, "bằng chứng công an người lớn"], ["wifi", "Wi-Fi", I.wifi, "wifi công cộng mã hoá mật khẩu"],
  ["shield", "Khiên", I.shield, "phòng chống bẻ khoá ổ đĩa rời"], ["scan", "Quét", I.scan, "quick full custom scan"],
  ["famous", "Sâu lớn", I.year, "melissa code red wannacry 1999 2001 2017 tiền chuộc"],
  ["quiz1", "Đề 1", I.q, "gặp trong đề virus"], ["quiz2", "Đề 2", I.q, "gặp trong đề email quà"], ["quiz3", "Đề 3", I.q, "gặp trong đề full scan"],
].map(([id, label, icon, key]) => ({ id, label, icon, key }));
