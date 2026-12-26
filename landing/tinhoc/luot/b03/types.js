/* Luật của các máy (không đụng màn hình). Kết quả phải khớp Python: xem scripts/ngoaingu/luot/extra-b03.js. */
export const MACHINES = [
  { id: "so", name: "Số", color: "#ff9f43", icon: "plus" },
  { id: "vb", name: "Văn bản", color: "#4d94ff", icon: "aa" },
  { id: "lg", name: "Lôgic", color: "#22c99a", icon: "bulb" },
  { id: "dpt", name: "Đa phương tiện", color: "#f0609e", icon: "photo" },
];
export const ITEMS = [
  { id: "n", kind: "int", value: 36, tag: "36", note: "36 bạn", home: "so" },
  { id: "s", kind: "str", value: "Minh An", tag: "Minh An", note: "tên bạn", home: "vb" },
  { id: "b", kind: "bool", value: true, tag: "Đúng", note: "còn hạn?", home: "lg" },
  { id: "i", kind: "img", value: [255, 216, 255, 224], tag: "ảnh", note: "tấm ảnh", home: "dpt" },
  { id: "a", kind: "snd", value: [255, 251], tag: "chuông", note: "tiếng chuông", home: "dpt" },
];
const latin = (bytes) => String.fromCharCode(...bytes);
const py = (it) => (it.kind === "bool" ? (it.value ? "True" : "False") : String(it.value));

/* feed(máy, món, tổng đang có) -> { keep, screen, say, fx, total, out }; out là giá trị Python tính ra */
export function feed(machine, item, total = 0) {
  const keep = item.home === machine, k = item.kind;
  const r = { keep, total, fx: keep ? "good" : "bad" };
  if (machine === "so") {
    if (k === "int" || k === "bool") {
      r.out = total + Number(item.value);
      r.total = keep ? r.out : total;
      r.screen = `${total} + ${py(item)} = ${r.out}`;
      r.say = keep ? "Số thì cộng được liền!" : "Ủa, Đúng mà cộng ra 1?";
    } else {
      r.screen = "Lỗi kiểu!";
      r.say = k === "str" ? "Lấy số cộng tên? Máy sặc!" : "Ảnh với tiếng thì cộng sao?";
    }
  } else if (machine === "vb") {
    if (k === "str") { r.out = item.value; r.screen = `“${item.value}”`; r.say = "Chữ vào máy chữ, chuẩn!"; }
    else if (k === "int" || k === "bool") {
      r.out = py(item);
      r.screen = `“${r.out}”`;
      r.say = k === "int" ? "Thành chữ rồi, hết cộng được." : "Chỉ còn 4 chữ cái, đèn đâu?";
    } else { r.out = latin(item.value); r.screen = r.out; r.say = k === "img" ? "Đọc ảnh như chữ: toàn kí tự lạ!" : "Đọc tiếng như chữ: toàn kí tự lạ!"; }
  } else if (machine === "lg") {
    r.out = k === "img" || k === "snd" ? item.value.length > 0 : Boolean(item.value);
    r.screen = keep ? "Đúng" : `${k === "str" ? "“" + item.value + "”" : item.tag} → Đúng?!`;
    r.say = keep ? "Đúng hay Sai, đèn hiểu ngay." : "Đèn chỉ biết bật tắt thôi!";
  } else {
    r.screen = keep ? (k === "img" ? "pic" : "ring") : "noise";
    r.say = keep ? (k === "img" ? "Hiện ảnh rồi nè!" : "Reng reng! Nghe chưa?") : "Xẹt xẹt... chẳng xem được gì.";
  }
  return r;
}

/* mã kí tự và số byte khi gửi bằng UTF-8 */
export const code = (ch) => ch.codePointAt(0);
export const bytes = (s) => new TextEncoder().encode(s).length;
export const chars = (s) => [...s.normalize("NFC")];
export const toAscii = (s) => chars(s).map((c) => (code(c) < 128 ? c : "?")).join("");
export const bitChar = (n) => (!n ? "…" : n === 32 ? "dấu cách" : n > 32 && n < 127 ? String.fromCharCode(n) : n < 128 ? "lệnh ẩn" : "mã mở rộng");
