/* Trang sổ bài 8 và 8 ô mục lục. */
import { pageKit } from "../../core/phone-book.js";
import { netScreen } from "../../core/net-draw.js";
import { ROOM } from "../world.js";

const K = pageKit(ROOM);
const PC = (id, x, y, label) => [id, x, y, "💻", label];

function mang(c, W, H, k) {
  netScreen(c, W, H, {
    title: "Mạng máy tính", nodes: [["pr", 0.5, 0.3, "🖨", "Máy in"], PC("a", 0.2, 0.66, "Máy An"), PC("b", 0.8, 0.66, "Máy Bình")],
    links: k ? [["a", "pr"], ["b", "pr"], ["a", "b"]] : [["a", "pr", "plan"], ["b", "pr", "plan"]],
    cars: k === 1 ? [[0.33, 0.51], [0.67, 0.51]] : k === 2 ? [[0.5, 0.66]] : [],
    foot: ["Chưa nối: mỗi máy một mình", "Nối rồi: chung máy in", "Nối rồi: gửi tệp cho nhau"][k],
  });
}
function lan(c, W, H, k) {
  netScreen(c, W, H, {
    title: "LAN", nodes: [["sw", 0.5, 0.45, "⇄", "Switch", k === 2 ? "off" : ""], PC("a", 0.2, 0.68, "Máy An"), PC("b", 0.8, 0.68, "Máy Bình"),
      ["pr", 0.5, 0.24, "🖨", "Máy in"]],
    links: ["a", "b", "pr"].map((x) => [x, "sw", k === 2 ? "cut" : undefined]),
    cars: k === 0 ? [[0.35, 0.57]] : k === 1 ? [[0.5, 0.34]] : [],
    foot: ["An gửi Bình: qua switch", "In cũng qua switch", "Switch tắt: cả LAN đứt"][k],
  });
}
/* k: "lan" chỉ trong nhà, "wan" ra ngoài, "r1" đứt router 1 */
function net(c, W, H, k) {
  const two = k === "r1" || k === "two";
  netScreen(c, W, H, {
    title: "Internet", bar: "#2b4f9a",
    nodes: [["net", 0.5, 0.22, "☁", "Internet"], ["r1", two ? 0.2 : 0.5, 0.45, "R", two ? "Router 1" : "Router", k === "r1" ? "off" : ""],
      ...(two ? [["r2", 0.8, 0.45, "R", "Router 2", "on"]] : []), ["sw", 0.5, 0.68, "⇄", "Switch"]],
    links: [["sw", "r1", k === "r1" ? "cut" : k === "lan" ? "plan" : undefined], ["r1", "net", k === "r1" ? "cut" : k === "lan" ? "plan" : undefined],
      ...(two ? [["sw", "r2"], ["r2", "net"]] : [])],
    cars: k === "wan" ? [[0.5, 0.34]] : k === "r1" ? [[0.66, 0.56]] : k === "two" ? [[0.34, 0.56], [0.66, 0.34]] : [],
    foot: { lan: "Không router: chỉ quanh nhà", wan: "Có router: ra Internet", two: "Hai đường, chọn một", r1: "Đứt một đường: đi đường kia" }[k],
  });
}
const CLOUD = { iaas: ["🗄", "IaaS", "Thuê phần cứng: tự cài hết"], paas: ["🍳", "PaaS", "Thuê nền tảng để viết ứng dụng"], saas: ["🍽", "SaaS", "Phần mềm dùng ngay"] };
function cloud(c, W, H, k) {
  netScreen(c, W, H, {
    title: "Đám mây", bar: "#3d4a9a", nodes: [["net", 0.5, 0.22, "☁", "Đám mây"], ["x", 0.5, 0.46, CLOUD[k][0], CLOUD[k][1], "on"], ["me", 0.5, 0.69, "🏠", "Quán em"]],
    links: [["net", "x"], ["x", "me"]], cars: [[0.5, 0.57]], foot: CLOUD[k][2],
  });
}
function iot(c, W, H, k) {
  netScreen(c, W, H, {
    title: "IoT", bar: "#1f6f5a", nodes: [["hub", 0.5, 0.22, "🏠", "Trung tâm"], ["rt", 0.5, 0.45, "R", "Router"], ["cam", 0.2, 0.68, "🌱", "Cảm biến"], ["p", 0.8, 0.68, "🚿", "Vòi tưới"]],
    links: [["rt", "hub"], ["cam", "rt"], ["p", "rt"]],
    cars: [[[0.35, 0.57]], [[0.35, 0.57], [0.5, 0.34]], [[0.65, 0.57]]][k],
    foot: ["Cảm biến tự đo, tự gửi", "Ngày đêm, không nghỉ", "Đất khô: vòi tự tưới"][k],
  });
}

const sMang = K.page({
  first: 1, draw: mang, note: (k) => [["Mạng máy tính", "chưa nối", "#8a1c10"], ["Dùng chung", "một máy in"], ["Trao đổi", "dữ liệu, tệp", "#0f6b55"]][k],
  why: ["Lợi ích", "đỡ mua, đỡ chép"],
});
const sLan = K.page({
  first: 0, draw: lan, note: (k) => [["LAN", "mạng cục bộ"], ["Switch", "nối máy trong nhà"], ["Switch tắt", "LAN ngừng", "#8a1c10"]][k],
  why: ["LAN", "phạm vi nhỏ"],
});
const sNet = K.page({
  first: "wan", draw: net,
  note: (k) => ({ lan: ["Chỉ LAN", "chưa ra ngoài"], wan: ["Router", "đưa tin ra ngoài", "#0f6b55"], two: ["Dự phòng", "có đường khác", "#0f6b55"], r1: ["Một đường đứt", "vẫn thông", "#0f6b55"] })[k],
  why: ["Không chủ riêng", "nối rất nhiều mạng"],
});
const sCloud = K.page({
  first: "saas", draw: cloud, note: (k) => [CLOUD[k][1], { iaas: "hạ tầng", paas: "nền tảng", saas: "phần mềm" }[k]],
  why: ["Trả theo mức dùng", "linh hoạt, tiết kiệm"],
});
const sIot = K.page({
  first: 0, draw: iot, note: (k) => [["IoT", "vạn vật nối mạng"], ["30 giây một lần", "1 giờ: 120 lần"], ["Tự làm", "đỡ nhân công", "#0f6b55"]][k],
  why: ["Một ngày", "2 880 lần gửi"],
});

export const PAGES = [
  { id: "mang", kind: "steps", name: "Mạng", sub: "Nối để dùng chung.", scene: sMang,
    steps: [{ line: "Máy rời nhau thì chỉ dùng một mình.", state: 0 }, { line: "Mạng cho dùng chung tài nguyên.", state: 1 }, { line: "Mạng cho trao đổi dữ liệu.", state: 2 }],
    why: { text: "Mạng máy tính là các máy được nối để trao đổi dữ liệu và dùng chung máy in, tệp.", view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "lan", kind: "steps", name: "LAN, switch", keepName: true, sub: "Mạng trong phạm vi nhỏ.", scene: sLan,
    steps: [{ line: "Các máy nối nhau qua switch.", state: 0 }, { line: "Máy in cũng là một thành viên.", state: 1 }, { line: "Switch hỏng: các máy mất liên lạc.", state: 2 }],
    why: { text: "LAN là mạng cục bộ như nhà, trường, công ty. Tin trong LAN không cần ra Internet.", view: { yaw: -0.3, pitch: 0.2 } } },
  { id: "net", kind: "compare", name: "Internet", line: "Mạng toàn cầu, nhờ router.", sub: "Chọn một cảnh.", scene: sNet,
    items: [{ id: "lan", name: "Chỉ LAN", line: "Chưa có router: tin ở trong nhà." }, { id: "wan", name: "Ra ngoài", line: "Router đưa tin ra Internet." },
      { id: "two", name: "Hai đường", line: "Nhiều đường tới cùng một nơi." }, { id: "r1", name: "Đứt một", line: "Đường này đứt, đi đường khác." }],
    why: { text: "Vì sao mạng khó sập cả? Có đường dự phòng: một router hỏng, dữ liệu đi qua router khác.", view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "cloud", kind: "compare", name: "Đám mây", line: "Thuê qua Internet thay vì mua.", sub: "Ba kiểu thuê.", scene: sCloud,
    items: [{ id: "iaas", name: "IaaS", line: "Thuê máy chủ, ổ lưu trữ." }, { id: "paas", name: "PaaS", line: "Thuê nền tảng để làm ứng dụng." },
      { id: "saas", name: "SaaS", line: "Soạn văn bản, họp trực tuyến." }],
    why: { text: "Điện toán đám mây: trả tiền theo mức dùng, linh hoạt, chất lượng cao, tiết kiệm.", view: { yaw: -0.3, pitch: 0.2 } } },
  { id: "iot", kind: "steps", name: "IoT", sub: "Đồ vật tự gửi dữ liệu.", scene: sIot,
    steps: [{ line: "Cảm biến thu thập số đo.", state: 0 }, { line: "Gửi liên tục qua mạng.", state: 1 }, { line: "Hệ thống tự phản ứng.", state: 2 }],
    why: { text: "IoT tự thu thập, trao đổi dữ liệu, hoạt động liên tục, đỡ công sức con người.", view: { yaw: 0.3, pitch: 0.2 } } },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề 1", q: "SaaS là thuê gì qua mạng?", options: ["Phần cứng", "Phần mềm", "Nền tảng"], answer: 1,
    wait: "Dọn món...", after: "S là Software: phần mềm dùng ngay.",
    scene: K.quiz({ draw: cloud, ask: ["SaaS", "thuê cái gì?"], frames: ["iaas", "paas", "saas"], end: ["Phần mềm", "dùng ngay"] }) },
  { id: "quiz2", kind: "quiz", name: "Gặp trong đề 2", q: "Thiết bị nối các máy trong LAN?", options: ["Switch", "Máy in", "Cảm biến"], answer: 0,
    wait: "Lần theo dây...", after: "Switch nối các máy trong một LAN.",
    scene: K.quiz({ draw: lan, ask: ["Trong LAN", "ai nối các máy?"], frames: [2, 1, 0], end: ["Switch", "nối máy trong nhà"] }) },
  { id: "quiz3", kind: "quiz", name: "Gặp trong đề 3", q: "Đứt một router, còn đường khác thì sao?", options: ["Mất hết mạng", "Đi đường khác"], answer: 1,
    wait: "Xe quay đầu...", after: "Có đường dự phòng thì vẫn thông.",
    scene: K.quiz({ draw: net, ask: ["Một router đứt", "xe đi đâu?"], frames: ["two", "r1"], end: ["Đường kia", "vẫn thông"] }) },
];

const I = {
  mang: '<path d="M5 6h6v5H5zM13 13h6v5h-6zM8 11v5h5"/>', lan: '<path d="M3 9h18v6H3zM7 12h.1M11 12h.1M15 12h.1"/>',
  net: '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c-4 4-4 14 0 18M12 3c4 4 4 14 0 18"/>',
  cloud: '<path d="M7 18h10a4 4 0 000-8 6 6 0 00-11 1 3.5 3.5 0 001 7z"/>', iot: '<path d="M12 18v-7M12 11c-4 0-6-2-6-6 4 0 6 2 6 6zm0 0c0-4 2-6 6-6 0 4-2 6-6 6zM7 21h10"/>',
  q: '<path d="M9 9a3 3 0 115 2c-1.4 1-2 1.6-2 3M12 18h.1"/>',
};
export const ENTRIES = [
  ["mang", "Mạng", I.mang, "mạng máy tính dùng chung tài nguyên máy in"], ["lan", "LAN", I.lan, "lan switch cục bộ"],
  ["net", "Internet", I.net, "router đường dự phòng"], ["cloud", "Mây", I.cloud, "đám mây iaas paas saas"], ["iot", "IoT", I.iot, "vạn vật cảm biến"],
  ["quiz1", "Đề 1", I.q, "gặp trong đề saas"], ["quiz2", "Đề 2", I.q, "gặp trong đề switch"], ["quiz3", "Đề 3", I.q, "gặp trong đề router"],
];
export const toc = K.toc("#2f4a6e", "#ffe3a6");
