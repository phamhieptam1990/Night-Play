/* Trang sổ bài 11 và 8 ô mục lục. */
import { pageKit } from "../../core/phone-book.js";
import { ROOM } from "../world.js";
import { news, post, song, deal, computers, chat } from "../draw.js";

const K = pageKit(ROOM);

const law = K.page({
  first: "both", draw: (c, W, H, k) => post(c, W, H, { n: k === "law" ? 0 : 1, law: true, moral: true }),
  note: (k) => (k === "law" ? ["Sai cả hai", "ảnh bạn ngủ gật", "#8a1c10"] : ["Lọt luật", "vẫn trái đạo đức"]),
  why: ["tự giác", "đạo đức đòi hơn luật"],
});
const tell = K.page({
  first: 0, draw: (c, W, H, k) => news(c, W, H, { lv: [1, 3, 0][k], fake: k === 2 }),
  note: (k) => [["Một nút chia sẻ", "cả lớp thấy"], ["300 người", "lan rất nhanh", "#8a1c10"], ["Soi nguồn", "trước khi chuyển", "#0f6b55"]][k],
  why: ["Tin thật", "chưa chắc được đăng"],
});
const person = K.page({
  first: "", draw: (c, W, H, k) => song(c, W, H, { act: k }),
  note: (k) => ({ "": ["Quyền nhân thân", "gắn với tác giả"], name: ["Đặt tên", "tác giả chọn"], sign: ["Đứng tên", "thật hay bút danh"],
    whole: ["Toàn vẹn", "không ai tự sửa"] })[k],
  why: ["của người viết", "gắn tên tác giả"],
});
const money = K.page({
  first: "copy", draw: (c, W, H, k) => deal(c, W, H, { kind: k }),
  note: (k) => ["Quyền tài sản", { copy: "sao chép", rent: "cho thuê", remix: "phái sinh", play: "truyền đạt" }[k]],
  why: ["lợi ích kinh tế", "thuộc chủ sở hữu"],
});
const use = K.page({
  first: 0, draw: (c, W, H, k) => computers(c, W, H,
    [{ m: ["run", "off"], keys: 1 }, { m: ["lock", "run"], keys: 1 }, { m: ["run", "run"], keys: 2 }][k]),
  note: (k) => [["1 quyền = 1 máy", "dùng đúng", "#0f6b55"], ["Cài quá số máy", "là bản lậu", "#8a1c10"], ["2 quyền = 2 máy", "hợp lệ", "#0f6b55"]][k],
  why: ["Không biết", "vẫn là vi phạm"],
});

export const PAGES = [
  { id: "law", kind: "compare", name: "Luật, đạo đức", keepName: true, line: "Luật là tối thiểu, đạo đức đòi hơn.", sub: "Chọn một chuyện.", scene: law,
    items: [
      { id: "law", name: "Ngủ gật", line: "Đăng ảnh bạn chưa đồng ý: sai cả hai." },
      { id: "moral", name: "Khoe điểm", line: "Hợp luật mà vẫn làm bạn tổn thương." },
    ],
    why: { text: "Pháp luật được Nhà nước cưỡng chế; đạo đức thì mỗi người tự giác.", view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "news", kind: "steps", name: "Đăng tin", sub: "Soi trước, chia sẻ sau.", scene: tell,
    steps: [
      { line: "Một lần chuyển tiếp: nhiều người thấy.", state: 0 },
      { line: "Chia sẻ lại tin bịa cũng là vi phạm.", state: 1 },
      { line: "Kiểm tra nguồn rồi mới quyết định.", state: 2 },
    ],
    why: { text: "Luật An ninh mạng cấm thông tin sai sự thật gây hoang mang. Tin thật vẫn có thể thuộc loại cấm đăng.", view: { yaw: -0.3, pitch: 0.2 } } },
  { id: "person", kind: "compare", name: "Quyền nhân thân", keepName: true, line: "Quyền gắn với chính tác giả.", sub: "Đụng thử một quyền.",
    scene: person,
    items: [
      { id: "name", name: "Tên bài", line: "Tác giả được đặt tên bài." },
      { id: "sign", name: "Đứng tên", line: "Tác giả được đứng tên, hay bút danh." },
      { id: "whole", name: "Toàn vẹn", line: "Không ai tự ý cắt sửa tác phẩm." },
    ],
    why: { text: "Xoá tên, đổi tên hay sửa lời khi chưa được phép đều đụng quyền này. Luật còn có quyền công bố tác phẩm.", view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "money", kind: "compare", name: "Quyền tài sản", keepName: true, line: "Quyền sinh lợi từ tác phẩm.", sub: "Chọn một việc.", scene: money,
    items: [
      { id: "copy", name: "Sao chép", line: "Sao chép để bán: phải được phép." },
      { id: "rent", name: "Cho thuê", line: "Cho thuê bản sao: phải được phép." },
      { id: "remix", name: "Remix", line: "Remix là tác phẩm phái sinh." },
      { id: "play", name: "Phát", line: "Phát cho công chúng: truyền đạt." },
    ],
    why: { text: "Chủ sở hữu quyền được quyết định và được trả tiền khi người khác khai thác.", view: { yaw: -0.3, pitch: 0.2 } } },
  { id: "use", kind: "steps", name: "Quyền dùng", sub: "Mua quyền dùng, không mua bản quyền.", scene: use,
    steps: [
      { line: "Mua quyền dùng cho 1 máy.", state: 0 },
      { line: "Cài thêm máy nữa: dùng lậu.", state: 1 },
      { line: "Cần 2 máy thì mua 2 quyền.", state: 2 },
    ],
    why: { text: "Phá khoá, sao chép đĩa cài cũng là bản lậu. Dùng chung tài khoản trả phí thì xem điều khoản dịch vụ.", view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề 1", q: "Chia sẻ lại tin bịa người khác đăng?", options: ["Không vi phạm", "Có vi phạm"], answer: 1,
    wait: "Lan đi...", after: "Không cần tự bịa, chia sẻ cũng vi phạm.",
    scene: K.quiz({ draw: (c, W, H, k) => news(c, W, H, { lv: k }), ask: ["Tin bịa", "chuyển tiếp thì sao?"], frames: [0, 1, 2, 3], end: ["Vi phạm", "300 người bị lừa"] }) },
  { id: "quiz2", kind: "quiz", name: "Gặp trong đề 2", q: "Đặt tên tác phẩm là quyền gì?", options: ["Tài sản", "Nhân thân", "Sử dụng"], answer: 1,
    wait: "Lật bài hát...", after: "Đặt tên, đứng tên, toàn vẹn: nhân thân.",
    scene: K.quiz({ draw: (c, W, H, k) => song(c, W, H, { act: k }), ask: ["Đặt tên", "thuộc quyền nào?"], frames: ["", "name", ""], end: ["Nhân thân", "gắn với tác giả"] }) },
  { id: "quiz3", kind: "quiz", name: "Gặp trong đề 3", q: "Mua quyền dùng Windows, bản quyền thuộc ai?", options: ["Hãng phần mềm", "Người mua", "Cửa hàng"],
    answer: 0, wait: "Mở hộp...", after: "Em chỉ mua quyền sử dụng.",
    scene: K.quiz({ draw: (c, W, H, k) => (k ? computers(c, W, H, { m: ["run", "off"], keys: 1 }) : chat(c, W, H, { step: 0 })),
      ask: ["Mua quyền dùng", "bản quyền của ai?"], frames: [1, 1], end: ["Của hãng", "em chỉ được dùng"] }) },
];

const I = {
  law: '<path d="M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6zM8 21h8"/>', news: '<path d="M4 5h16v11H9l-5 4z"/>',
  person: '<path d="M12 4a4 4 0 100 8 4 4 0 000-8zM4 20c1-5 15-5 16 0"/>', money: '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v10M9 10h6M9 14h6"/>',
  use: '<path d="M4 5h16v11H4zM9 20h6M12 16v4"/>', q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["law", "Luật", I.law, "đạo đức pháp luật"], ["news", "Đăng tin", I.news, "tin giả nguồn chia sẻ"],
  ["person", "Tên", I.person, "nhân thân đặt tên đứng tên toàn vẹn"], ["money", "Tiền", I.money, "tài sản sao chép cho thuê phái sinh"],
  ["use", "Dùng", I.use, "quyền sử dụng bản lậu"], ["quiz1", "Đề 1", I.q, "gặp trong đề tin bịa"], ["quiz2", "Đề 2", I.q, "gặp trong đề nhân thân"],
  ["quiz3", "Đề 3", I.q, "gặp trong đề windows"],
];
export const toc = K.toc("#3a3157", "#ffe3a6");
