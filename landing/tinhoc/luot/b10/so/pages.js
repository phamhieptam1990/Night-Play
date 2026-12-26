/* Trang sổ bài 10 và 8 ô mục lục. */
import { pageKit } from "../../core/phone-book.js";
import { netScreen } from "../../core/net-draw.js";
import { ROOM } from "../world.js";
import { translate, longText, library } from "../draw.js";

const K = pageKit(ROOM);
const IP = "203.0.113.10";
const nodes = (dnsOff) => [["dns", 0.2, 0.25, "📖", dnsOff ? "DNS tắt" : "DNS", dnsOff ? "off" : ""], ["web", 0.8, 0.25, "🗄", "Máy chủ"],
  ["rt", 0.5, 0.46, "R", "Router"], ["me", 0.5, 0.68, "💻", "Máy em"]];
function dns(c, W, H, k) {
  netScreen(c, W, H, {
    title: "DNS", bar: "#2b4f9a", bg: "#fff3df", nodes: nodes(k === "off"),
    links: [["me", "rt"], ["rt", "dns", k === "off" ? "cut" : undefined], ["rt", "web"]],
    cars: { ask: [[0.35, 0.355]], got: [[0.5, 0.57]], off: [[0.65, 0.355]] }[k],
    foot: { ask: "Hỏi: igiaoduc.vn số mấy?", got: "Đáp: " + IP + " (ví dụ)", off: "Tắt DNS: chỉ gõ số mới tới" }[k],
  });
}
function page(c, W, H, k) {
  netScreen(c, W, H, {
    title: "Xin trang", bar: "#2b4f9a", bg: "#fff3df", nodes: nodes(false), links: [["me", "rt"], ["rt", "dns"], ["rt", "web"]],
    cars: [[[0.5, 0.57]], [[0.65, 0.355]], [[0.65, 0.355], [0.5, 0.57]]][k],
    foot: ["Gửi yêu cầu tới số IP", "Máy chủ nhận và soạn trang", "Trang về máy em"][k],
  });
}
const trans = (c, W, H, k) => (k === 3 ? longText(c, W, H, { n: 6000 }) : translate(c, W, H, { out: k, back: k > 0 }));
const lib = (c, W, H, k) => library(c, W, H, [{ path: [1] }, { path: [1, 1, 0] }, { view: "play", t: 1 }, { view: "mit" }][k]);

const sTrans = K.page({
  first: 2, draw: trans, note: (k) => [["Dịch", "nguồn và đích"], ["Bản máy dịch", "có khi méo", "#b3261e"], ["Đọc lại, sửa tay", "mới gửi", "#0f6b55"], ["Quá 5 000", "bị rơi (theo sách)",
    "#b3261e"]][k],
  why: ["Máy giúp nhanh", "người kiểm lại"],
});
const sDns = K.page({
  first: "got", draw: dns, note: (k) => ({ ask: ["Hỏi DNS", "bằng tên miền"], got: ["Nhận số IP", "tên đổi ra số", "#0f6b55"], off: ["DNS tắt", "tên không ra số", "#b3261e"] })[k],
  why: ["DNS", "như danh bạ"],
});
const sUrl = K.page({
  first: 0, draw: (c, W, H, k) => netScreen(c, W, H, {
    title: "Địa chỉ trang", bar: "#35508f", bg: "#fff3df",
    nodes: [["u", 0.5, 0.28, "🔗", "URL"], ["n", 0.5, 0.49, "Aa", "Tên miền", k === 1 ? "on" : ""], ["i", 0.5, 0.7, "123", "Địa chỉ IP", k === 2 ? "on" : ""]],
    links: [["u", "n"], ["n", "i", "plan"]], foot: ["https://igiaoduc.vn", "igiaoduc.vn dễ nhớ", IP + " (ví dụ)"][k],
  }),
  note: (k) => [["URL", "địa chỉ của trang"], ["Tên miền", "nằm trong URL"], ["IP", "dãy số của máy chủ"]][k],
  why: ["Người nhớ tên", "máy dùng số"],
});
const sPage = K.page({
  first: 2, draw: page, note: (k) => [["Xin trang", "tới địa chỉ IP"], ["Máy chủ web", "giữ trang"], ["Trang hiện ra", "trên trình duyệt", "#0f6b55"]][k],
  why: ["Có số IP", "mới biết gửi đâu"],
});
const sOpen = K.page({
  first: 2, draw: lib, note: (k) => [["Cây thư mục", "ba cấp"], ["Cấp ba", "môn học"], ["Học trực tuyến", "miễn phí", "#0f6b55"], ["Năm 2002", "MIT mở bài giảng"]][k],
  why: ["Học liệu mở", "dùng miễn phí"],
});

export const PAGES = [
  { id: "trans", kind: "compare", name: "Dịch", line: "Chọn nguồn, đích rồi đọc lại.", sub: "Chọn một cảnh.", scene: sTrans,
    items: [{ id: 0, name: "Nhập", line: "Nhập chữ, tệp hoặc giọng nói." }, { id: 1, name: "Máy", line: "Máy dịch chưa trau chuốt hết." },
      { id: 2, name: "Sửa", line: "Đọc lại, sửa chỗ chưa tự nhiên." }, { id: 3, name: "Dài", line: "Theo sách: tối đa 5 000 kí tự." }],
    why: { text: "Máy dịch có thể hiểu sai thành ngữ, câu ví von. Người dùng phải kiểm lại nghĩa.", view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "url", kind: "steps", name: "URL, IP", keepName: true, sub: "Ba tên gọi một nơi.", scene: sUrl,
    steps: [{ line: "URL là địa chỉ đầy đủ của trang.", state: 0 }, { line: "Trong đó có tên miền dễ nhớ.", state: 1 }, { line: "Máy chủ có địa chỉ IP dạng số.", state: 2 }],
    why: { text: "Người nhớ chữ dễ hơn nhớ số, nên ta gõ tên miền thay vì IP.", view: { yaw: -0.3, pitch: 0.2 } } },
  { id: "dns", kind: "compare", name: "DNS", line: "Đổi tên miền thành số IP.", sub: "Chọn một cảnh.", scene: sDns,
    items: [{ id: "ask", name: "Hỏi", line: "Máy hỏi DNS bằng tên miền." }, { id: "got", name: "Đáp", line: "DNS trả về địa chỉ IP." },
      { id: "off", name: "Tắt", line: "Không có DNS, tên không ra số." }],
    why: { text: "DNS giống danh bạ điện thoại: tra tên ra số. Nó không chứa trang web.", view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "page", kind: "steps", name: "Xin trang", keepName: true, sub: "Có số mới đi được.", scene: sPage,
    steps: [{ line: "Trình duyệt gửi yêu cầu tới IP.", state: 0 }, { line: "Máy chủ web chuẩn bị trang.", state: 1 }, { line: "Trang được gửi về và hiện ra.", state: 2 }],
    why: { text: "Tên miền, DNS, rồi máy chủ web: một cú chạm đi qua cả chuỗi ấy.", view: { yaw: -0.3, pitch: 0.2 } } },
  { id: "open", kind: "steps", name: "Học liệu mở", keepName: true, sub: "igiaoduc.vn của Bộ.", scene: sOpen,
    steps: [{ line: "Kho xếp theo cây thư mục.", state: 0 }, { line: "Đi tới cấp ba là môn học.", state: 1 }, { line: "Chạm học liệu, Học trực tuyến.", state: 2 },
      { line: "Học liệu mở bắt đầu từ 2002.", state: 3 }],
    why: { text: "Học liệu mở là tài liệu học tập đưa lên Internet cho dùng miễn phí.", view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề 1", q: "DNS dùng để làm gì?", options: ["Dịch chữ", "Đổi ra IP", "Lưu bài"], answer: 1,
    wait: "Lật danh bạ...", after: "DNS đổi tên miền thành địa chỉ IP.",
    scene: K.quiz({ draw: dns, ask: ["DNS", "làm việc gì?"], frames: ["ask", "ask", "got"], end: ["Tên ra số", "tên miền thành IP"] }) },
  { id: "quiz2", kind: "quiz", name: "Gặp trong đề 2", q: "Theo sách, dịch tối đa mấy kí tự?", options: ["500", "5 000", "50 000"], answer: 1,
    wait: "Dán thử...", after: "Theo sách là 5 000 kí tự.",
    scene: K.quiz({ draw: (c, W, H, k) => longText(c, W, H, { n: k }), ask: ["Đoạn dài", "dán được bao nhiêu?"], frames: [0, 3000, 6000], end: ["5 000", "phần thừa rơi ra"] }) },
  { id: "quiz3", kind: "quiz", name: "Gặp trong đề 3", q: "Kho học liệu của Bộ ở đâu?", options: ["igiaoduc.vn", "DNS", "Ổ đĩa"], answer: 0,
    wait: "Mở tủ...", after: "igiaoduc.vn là kho học liệu của Bộ.",
    scene: K.quiz({ draw: lib, ask: ["Kho của Bộ", "địa chỉ nào?"], frames: [0, 1, 2], end: ["igiaoduc.vn", "kho học liệu"] }) },
];

const I = {
  trans: '<path d="M4 6h9M8 4v2M11 6c-1 5-4 8-7 9M6 9c1 3 3 5 6 6M13 20l4-10 4 10M15 17h4"/>', url: '<path d="M9 15l6-6M8 11l-2 2a4 4 0 006 6l2-2M16 13l2-2a4 4 0 00-6-6l-2 2"/>',
  dns: '<path d="M4 5h7v14H4zM13 5h7v14h-7z"/>', page: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/>', open: '<path d="M3 7l9-4 9 4-9 4zM7 10v6c3 3 7 3 10 0v-6"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["trans", "Dịch", I.trans, "dịch trực tuyến nguồn đích 5000"], ["url", "URL", I.url, "url tên miền địa chỉ ip"],
  ["dns", "DNS", I.dns, "dns danh bạ"], ["page", "Trang", I.page, "máy chủ web xin trang trình duyệt"], ["open", "Học liệu", I.open, "học liệu mở igiaoduc mit 2002"],
  ["quiz1", "Đề 1", I.q, "gặp trong đề dns"], ["quiz2", "Đề 2", I.q, "gặp trong đề dịch"], ["quiz3", "Đề 3", I.q, "gặp trong đề học liệu"],
];
export const toc = K.toc("#4a3a7a", "#ffe3a6");
