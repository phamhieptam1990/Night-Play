/* Trang sổ bài 7 và 8 ô mục lục. */
import { pageKit } from "../../core/phone-book.js";
import { text, app, fit, round } from "../../core/phone-kit.js";
import { ROOM } from "../world.js";
import { back, os, camera, files, gallery, screen, catPic, INK } from "../draw.js";

const K = pageKit(ROOM);
const ALL = { pin: true, cam: true, loa: true, sim: true };

/* PDA chỉ có chữ, theo kịch bản */
function pda(c, W, H, k) {
  app(c, W, H, "PDA", "#4a5570", "#eef1fa");
  round(c, W * 0.08, H * 0.18, W * 0.84, H * 0.72, 34, "#fff");
  if (k === "now") {
    text(c, "Ngày nay", W / 2, H * 0.29, W * 0.7, 54);
    ["Wi-Fi", "Bluetooth", "Cổng USB"].forEach((t, i) => fit(c, t, W / 2, H * (0.44 + i * 0.14), W * 0.7, 52, "#0f5a48"));
  } else if (k === "old") {
    text(c, "PDA đời đầu", W / 2, H * 0.29, W * 0.7, 54);
    text(c, "gửi dữ liệu bằng tia hồng ngoại: hai máy phải chĩa vào nhau", W / 2, H * 0.47, W * 0.72, 44, "#8a3f00");
  } else {
    text(c, "Thiết bị hỗ trợ cá nhân", W / 2, H * 0.29, W * 0.72, 48);
    ["Lịch hẹn", "Sổ địa chỉ", "Ghi chú"].forEach((t, i) => fit(c, t, W / 2, H * (0.53 + i * 0.12), W * 0.7, 46, "#4a2fa0"));
  }
}

const phones = K.page({
  first: "Android", draw: (c, W, H, k) => os(c, W, H, { name: k, view: "home" }),
  note: (k) => [k, k === "iOS" ? "của Apple" : "của Google", "#0f6b55"], why: ["Nút khoá", "bật máy, tắt màn"],
});
const parts = K.page({
  first: "all", draw: (c, W, H, k) => back(c, W, H, { got: k === "all" ? ALL : k === "pin" ? { pin: true } : { pin: true, [k]: true } }),
  note: (k) => ({ all: ["Bốn linh kiện", "mỗi món một việc"], pin: ["Pin", "cấp điện"], cam: ["Camera", "chụp ảnh"], loa: ["Loa", "phát âm thanh"],
    sim: ["SIM", "nối mạng di động"] })[k],
  why: ["Không pin", "món khác nằm im"],
});
const apps = K.page({
  first: "cs", draw: (c, W, H, k) => screen(c, W, H, {
    placed: k === "cs" ? { cam: "cs", clock: "cs" } : k === "ht" ? { zoom: "ht", meet: "ht" } : { od: "dm", gd: "dm" },
  }),
  note: (k) => ({ cs: ["Có sẵn", "cài cùng máy"], ht: ["Học online", "lớp qua mạng"], dm: ["Đám mây", "tệp nằm trên mạng"] })[k],
});
const tree = K.page({
  first: 0, draw: (c, W, H, k) => files(c, W, H, { path: [["root"], ["root", "dcim"], ["root", "dcim", "camera"], ["root", "dcim", "camera", "photo"]][k] }),
  note: (k) => [["Thư mục gốc", "tầng đầu tiên"], ["DCIM", "ảnh và video"], ["Camera", "ảnh tự chụp"], ["Tệp ảnh", "lá của cây"]][k],
  why: ["SD, đám mây", "cũng là cây thư mục"],
});
const backup = K.page({
  first: 0, draw: (c, W, H, k) => {
    if (k === 0) return camera(c, W, H, { mode: "shot", n: 1 });
    if (k === 1) return camera(c, W, H, { mode: "pic", n: 1 });
    if (k === 2) return camera(c, W, H, { mode: "pic", n: 1, shared: true });
    gallery(c, W, H, { up: [0, 1, 2], mode: k === 3 ? "pick" : "new" });
  },
  note: (k) => [["Chụp", "ra một tệp ảnh"], ["Xem, xoá", "xoá ảnh của mình"], ["Chia sẻ", "gửi cho bạn"], ["Sao lưu", "thêm bản trên mây"],
    ["Máy mới", "ảnh đã đẩy vẫn còn", "#0f6b55"]][k],
  why: ["Cần mạng", "và tài khoản"],
});
const pdaPage = K.page({
  first: "what", draw: pda, note: (k) => ({ what: ["PDA", "trước smartphone"], old: ["Hồng ngoại", "hay gặp ở PDA cũ"], now: ["Điện thoại nay", "ít dùng hồng ngoại"] })[k],
});

export const PAGES = [
  { id: "os", kind: "compare", name: "Hệ điều hành", keepName: true, line: "Điện thoại thông minh có hệ điều hành.", sub: "Chọn một hệ.", scene: phones,
    items: [
      { id: "iOS", name: "iOS", line: "iOS của Apple, chạy trên iPhone." },
      { id: "Android", name: "Android", line: "Android có nút Quay lại, Tổng quan." },
    ],
    why: { text: "Hệ điều hành quản lí máy và cho ứng dụng chạy. Thanh trạng thái cho biết sóng, giờ, pin. iPhone đời mới dùng vuốt thay nút.",
      view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "parts", kind: "compare", name: "Linh kiện", keepName: true, line: "Mỗi linh kiện một việc.", sub: "Chạm một món.", scene: parts,
    items: [
      { id: "pin", name: "Pin", line: "Pin cấp điện cho máy." },
      { id: "cam", name: "Camera", line: "Camera chụp ảnh, quay phim." },
      { id: "loa", name: "Loa", line: "Loa phát âm thanh." },
      { id: "sim", name: "SIM", line: "SIM nối mạng di động." },
    ],
    why: { text: "Không có SIM máy vẫn vào mạng được bằng Wi-Fi, nhưng không gọi qua mạng di động như thường.", view: { yaw: -0.3, pitch: 0.2 } } },
  { id: "apps", kind: "compare", name: "Ba nhóm app", keepName: true, line: "Có sẵn, học online, đám mây.", sub: "Chọn một nhóm.", scene: apps,
    items: [
      { id: "cs", name: "Có sẵn", line: "Máy ảnh, Báo thức: có ngay." },
      { id: "ht", name: "Học", line: "Zoom, Meet: học trực tuyến." },
      { id: "dm", name: "Mây", line: "OneDrive, Google Drive: lưu tệp." },
    ],
    why: { text: "Ứng dụng ngoài nhóm có sẵn thì tải thêm từ kho ứng dụng của hệ điều hành.", view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "tree", kind: "steps", name: "Cây thư mục", sub: "Đi từ gốc tới lá.", scene: tree,
    steps: [
      { line: "Mọi thứ bắt đầu ở thư mục gốc.", state: 0 },
      { line: "Trong gốc có thư mục DCIM.", state: 1 },
      { line: "Trong DCIM có Camera.", state: 2 },
      { line: "Ảnh nằm ở cuối đường đó.", state: 3 },
    ],
    why: { text: "Bộ nhớ trong, thẻ nhớ SD và đám mây đều tổ chức thành cây thư mục. Tên thư mục có thể hơi khác giữa các máy.", view: { yaw: -0.3, pitch: 0.2 } } },
  { id: "backup", kind: "steps", name: "Sao lưu", sub: "Năm việc với ảnh.", scene: backup,
    steps: [
      { line: "Chụp: máy tạo một tệp ảnh.", state: 0 },
      { line: "Xem lại, ảnh hỏng thì xoá.", state: 1 },
      { line: "Chia sẻ: gửi cho người khác.", state: 2 },
      { line: "Sao lưu: cất thêm bản trên mây.", state: 3 },
      { line: "Hỏng máy vẫn lấy lại được.", state: 4 },
    ],
    why: { text: "Chỉ ảnh đã sao lưu mới lấy lại được. Chạm giữ một ảnh để chọn nhiều ảnh cùng lúc.", view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "pda", kind: "compare", name: "PDA", keepName: true, line: "Máy cầm tay trước smartphone.", sub: "Xưa và nay.", scene: pdaPage,
    items: [
      { id: "old", name: "Xưa", line: "PDA đời đầu hay dùng hồng ngoại." },
      { id: "now", name: "Nay", line: "Giờ chủ yếu Wi-Fi, Bluetooth, USB." },
    ],
    why: { text: "PDA là thiết bị hỗ trợ cá nhân: lịch, địa chỉ, ghi chú. Điện thoại thông minh đã gộp luôn các việc này.", view: { yaw: -0.3, pitch: 0.2 } } },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề 1", q: "Điện thoại thông minh khác ở đâu?", options: ["Pin to hơn", "Hệ điều hành", "Gọi rõ hơn"], answer: 1,
    wait: "Bật máy...", after: "Có hệ điều hành nên chạy được ứng dụng.",
    scene: K.quiz({ draw: (c, W, H, k) => os(c, W, H, { view: k }), ask: ["Smartphone", "khác gì máy thường?"], frames: ["home", "app", "recent", "home"],
      end: ["Hệ điều hành", "chạy nhiều ứng dụng"] }) },
  { id: "quiz2", kind: "quiz", name: "Gặp trong đề 2", q: "Ảnh tự chụp thường nằm ở đâu?", options: ["Music", "Download", "DCIM"], answer: 2,
    wait: "Mở Tệp...", after: "Vào DCIM rồi Camera.",
    scene: K.quiz({ draw: (c, W, H, k) => files(c, W, H, { path: k }), ask: ["Ảnh tự chụp", "nằm đâu?"],
      frames: [["root"], ["root", "dcim"], ["root", "dcim", "camera"], ["root", "dcim", "camera", "photo"]], end: ["DCIM", "rồi Camera"] }) },
];

const I = {
  os: '<path d="M8 3h8v18H8zM11 18h2"/>', parts: '<path d="M4 8h14v8H4zM20 10v4"/>', apps: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  tree: '<path d="M12 3v5M5 14v-3h14v3M5 14v5M19 14v5M12 8v11"/>', backup: '<path d="M7 18a4 4 0 010-8 5 5 0 0110 0 4 4 0 010 8zM12 17v-6M9 13l3-3 3 3"/>',
  pda: '<path d="M6 3h12v18H6zM9 7h6M9 11h6M17 3l3-1"/>', q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["os", "Hệ máy", I.os, "hệ điều hành iOS Android nút khoá thanh trạng thái quay lại"], ["parts", "Linh kiện", I.parts, "pin camera loa SIM"],
  ["apps", "App", I.apps, "ứng dụng có sẵn học trực tuyến đám mây"], ["tree", "Thư mục", I.tree, "cây thư mục tệp DCIM thẻ SD"],
  ["backup", "Sao lưu", I.backup, "chụp xem xoá chia sẻ đám mây"], ["pda", "PDA", I.pda, "hồng ngoại hỗ trợ cá nhân"],
  ["quiz1", "Đề 1", I.q, "gặp trong đề smartphone"], ["quiz2", "Đề 2", I.q, "gặp trong đề DCIM"],
];
export const toc = K.toc("#3a3a6e", "#ffe3a6");
