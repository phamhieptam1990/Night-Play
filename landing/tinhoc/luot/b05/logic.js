/* Phép lôgic, lời trong cảnh và "những lần em đã thử" (lưu trên máy, không gửi đi đâu). */
export const OPS = {
  AND: (a, b) => a & b,
  OR: (a, b) => a | b,
  XOR: (a, b) => a ^ b,
};
export const TITLES = [
  "Cả phố mất điện", "Hai cầu dao một dây", "Dây tách đôi", "Đèn hiên tự sáng",
  "Cầu thang tối", "Bảng em tự làm", "Cửa hầm bí mật", "Phòng của em",
];
export const CAP = {
  s1: ["Cả phố mất điện. Chạm cầu dao đi!", "Sáng rồi! Có điện: Đúng, là 1.", "Tối thui: Sai, là 0. Chỉ vậy."],
  s2: ["Hai cầu dao, một dây. Bật đèn coi?", "Điện kẹt ngay chỗ hở kìa.", "Phải đóng CẢ HAI. Đó là AND.",
    "Hở một chỗ là tắt liền."],
  s3: ["Dây tách đôi rồi. Thử một cái thôi.", "Một đường là đủ. Đó là OR.", "Cả hai đường thông: vẫn sáng.",
    "Hở cả hai mới chịu tắt."],
  s4: ["Ủa, ai bật đèn? Kéo trăng đi!", "Nắng vào: cảm biến 1, đèn 0.", "Trời tối: cảm biến 0, đèn 1.",
    "Vào một đằng ra một nẻo: NOT."],
  s5: ["Cầu thang tối om. Bật đầu nào?", "Hai cầu dao lệch nhau: sáng.", "Giống nhau: tắt. Lên lầu bật tiếp!",
    "Khác nhau mới sáng. Đó là XOR."],
  s6: ["Nhớ hết rồi nè. Chạm ? xem lại.", "Bảng chân trị của em đó!"],
  s7: ["Mở cửa lấy cá: (A và B) hoặc C.", "Đom đóm nào tối là chưa khớp.", "MỞ RỒI! (A AND B) OR C.",
    "Đã cắm đủ. Gạt A B C thử cửa."],
  s8: ["Tầng trệt là của em. Chế đi!", "Bạn thách: gạt thử, rồi đoán mạch.", "Đoán trúng mạch của bạn! Đỉnh."],
};

const KEY = "th-luot-b05";
function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
}
export const save = Object.assign({ i: 0, seen: {}, done: {} }, load());
export function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
}
/* op: AND/OR/XOR/NOT; khoá "a b" (NOT chỉ có a) */
export function record(op, a, b) {
  (save.seen[op] ||= {})[op === "NOT" ? "" + a : "" + a + b] = 1;
  persist();
}
export function known(op, a, b) {
  return !!save.seen[op]?.[op === "NOT" ? "" + a : "" + a + b];
}
export function finish(k) {
  if (!save.done[k]) { save.done[k] = 1; persist(); return true; }
  return false;
}

/* mạch hai cổng: (A op1 B) op2 C, có thể đảo C */
export const GATES = ["AND", "OR", "XOR"];
export function circuit(c, a, b, cc) {
  return OPS[c.g2](OPS[c.g1](a, b), c.neg ? 1 - cc : cc);
}
export const formula = (c) => `(A ${c.g1 || "?"} B) ${c.g2 || "?"} ${c.neg ? "NOT C" : "C"}`;
export const encode = (c) => GATES.indexOf(c.g1) + "" + GATES.indexOf(c.g2) + (c.neg ? 1 : 0) + (c.color || 0);
export function decode(s) {
  const m = /^([0-2])([0-2])([01])([0-4])$/.exec(s || "");
  return m ? { g1: GATES[m[1]], g2: GATES[m[2]], neg: m[3] === "1", color: +m[4] } : null;
}
