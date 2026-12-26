/* Trang sổ bài 2, đúng ý bài gốc. */
import { roomScene, townScene, eraScene, stairScene } from "./scenes.js";

const smart = (id) => (room) => {
  const net = id !== "plain";
  ["camera", "speaker"].forEach((k) => room.wire(k, net, true));
  room.speak(net);
  room.look(net);
};
const iot = (room, n) => {
  ["camera", "speaker", "fan", "lamp"].forEach((k, i) => room.wire(k, i < (n === 1 ? 2 : 4), true));
  room.home(n >= 3, true);
  room.fan(n >= 3);
  room.lamp(n >= 3);
};
const FIELD = [["bank", "Quản lí", "Quản lí: sổ ngân hàng."], ["robot", "Tự động", "Tự động hoá: robot."], ["storm", "Khoa học", "Khoa học, kĩ thuật: dự báo bão."],
  ["school", "Làm việc", "Đổi cách làm việc: học, mua online."]];

const quizRoom = roomScene((room, s) => { room.wire("speaker", !!s, true); room.speak(!!s); });
const quizScene = (ctx) => {
  const a = quizRoom(ctx);
  a.run = (done) => { a.set(1); ctx.later(900, done); };
  return a;
};

export const PAGES = [
  { id: "device", kind: "compare", name: "Thông minh", line: "Kết nối mạng và tự làm được.", sub: "Chọn một loại.", keepName: true,
    items: [{ id: "smart", name: "Loa, camera", line: "Trao đổi dữ liệu, tự xử lí một số việc." }, { id: "plain", name: "Lịch, cân", line: "Chỉ làm một việc riêng lẻ." }],
    scene: roomScene((room, id) => smart(id)(room)) },
  { id: "iot", kind: "steps", name: "IoT", sub: "Internet vạn vật.", scene: roomScene(iot),
    steps: [{ line: "Vài thiết bị nối mạng.", state: 1 }, { line: "Nhiều thiết bị nối Internet, gửi dữ liệu.", state: 2 },
      { line: "Điều khiển từ xa, tự làm theo luật.", state: 3 }] },
  { id: "fields", kind: "compare", name: "Lĩnh vực", line: "Bốn lĩnh vực.", sub: "Chọn một nơi.", keepName: true,
    items: FIELD.map(([id, short, line]) => ({ id, name: short, short, line })), scene: townScene((town, id) => town.set(id ? [id] : ["bank", "robot", "storm", "school"])) },
  { id: "steps", kind: "steps", name: "Bốn mốc", sub: "Từ ngôn ngữ tới Web.", scene: eraScene(),
    steps: [{ line: "1957: FORTRAN, sau có COBOL, C, Pascal, Python.", state: 3 }, { line: "1964: OS/360, hệ điều hành.", state: 2 },
      { line: "1983: TCP/IP, máy trao đổi dữ liệu.", state: 1 }, { line: "1989–1991: World Wide Web ra đời.", state: 0 }],
    why: { text: "Web đề xuất năm 1989 và chạy 1990–1991. Bài học của trang ghi 1992.", view: { yaw: 0.35, pitch: 0.2 } } },
  { id: "cmcn", kind: "steps", name: "Công nghiệp", sub: "Bốn cuộc cách mạng.", scene: stairScene(),
    steps: [{ line: "Hơi nước, điện, máy tính, thiết bị thông minh.", state: 1 }, { line: "Tri thức, phần mềm chiếm giá trị ngày càng lớn.", state: 2 }] },
  { id: "quiz1", kind: "quiz", name: "Gặp trong đề", q: "Đâu là thiết bị thông minh?", options: ["Cân", "Loa Wi-Fi", "Lịch"], answer: 1,
    after: "Loa nối mạng, nhận lệnh.", scene: quizScene },
];
export const ENTRIES = [
  { id: "device", label: "Thiết bị" }, { id: "iot", label: "IoT" }, { id: "fields", label: "Lĩnh vực" }, { id: "steps", label: "Bốn mốc", key: "fortran web tcp" },
  { id: "cmcn", label: "Công nghiệp" }, { id: "quiz1", label: "Đề" },
];
