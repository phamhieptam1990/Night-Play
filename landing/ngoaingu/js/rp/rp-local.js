/* Chế độ cơ bản (không có AI): chạy kịch bản `d` của kho tình huống NGAY TRONG màn gọi, qua cùng giao diện postStream/post của rp-api.js.
   Đối tác (A) nói đúng câu kế của kịch bản; câu người học được chấm nhẹ (scoring.js) và có câu đệm ngắn theo từ khoá cho bớt máy móc (không giả vờ hiểu). */
import { score } from "../learn/scoring.js";
import { put } from "./rp-vi-sub.js";
/* tình huống kiểu người lớn/nhạy cảm: không tự chọn cho người dùng (vẫn chọn tay được qua menu) */
const NOT_KID = new Set("immigration bank rent exchange interview complaint noise support lostbag warranty doctor dentist appointment pharmacy meeting dayoff hotelbook checkout roomproblem sim".split(" "));
const KEY = "ng-rp-last";
const recent = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch (e) {
    return [];
  }
};
/* chọn ngẫu nhiên: hợp trẻ, có lời A mở đầu, ưu tiên mức dễ (A1 rồi A2), tránh 6 lần gần nhất */
export function pickScript(list, rnd) {
  const last = recent(),
    ok = list.filter((s) => !NOT_KID.has(s.id) && s.d && s.d[0] && s.d[0][0] === "A");
  const pool = (lv) => ok.filter((s) => s.lv === lv && !last.includes(s.id));
  const c = pool("A1").length ? pool("A1") : pool("A2").length ? pool("A2") : ok.length ? ok : list;
  const s = c[Math.floor((rnd || Math.random)() * c.length)];
  try {
    localStorage.setItem(KEY, JSON.stringify([s.id, ...last].slice(0, 6)));
  } catch (e) {}
  return s;
}
/* câu đệm theo từ khoá của người học */
export function filler(text, k) {
  const s = String(text || "").toLowerCase();
  if (/\bthank/.test(s)) return "You're welcome! ";
  if (/\bsorry|excuse/.test(s)) return "No problem! ";
  if (/\bplease\b/.test(s)) return "Sure! ";
  if (/\?\s*$/.test(s)) return "Good question! ";
  return ["Okay! ", "I see. ", "Alright! "][k % 3];
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* sit.d: [["A"|"B", en, vi], ...]. Trả { api: {post, postStream}, avg() }; vi: lời giải thích câu mẫu (tiếng Việt khi giao diện VI) */
export function createLocal(sit, why, lang) {
  lang = lang || "en";
  const d = sit.d || [],
    As = d.filter((x) => x[0] === "A"),
    Bs = d.filter((x) => x[0] === "B"),
    aFirst = d[0] && d[0][0] === "A",
    scores = [];
  As.forEach((a) => put(a[1], a[2]));   // cột tiếng Việt của kịch bản → bản dịch dưới phụ đề (rp-vi-sub.js)
  const nextA = (k) => As[aFirst ? k : k - 1];
  async function postStream(path, body, onDelta) {
    await wait(350);
    const k = body.userText ? body.turn : 0;
    let pre = "",
      tip;
    if (k > 0) {
      const exp = Bs[k - 1];
      const sc = exp ? score(body.userText, { a: exp[1], r: "", alt: [] }, lang, "type") : null;
      if (sc) scores.push(sc.best || 0);
      if (exp && (!sc || (sc.best || 0) < 60)) {
        pre = lang === "en" ? filler(body.userText, k) : "";
        tip = { better: exp[1], why: why };
      }
    }
    const a = k === 0 && !aFirst ? ["A", "Hello! How can I help you?"] : nextA(k);
    const reply = a ? pre + a[1] : "Great job today! See you next time.";
    onDelta(reply);
    return { reply, tip, done: !a || !nextA(k + 1) };
  }
  return {
    api: { postStream, post: () => Promise.reject(new Error("local")), local: true },
    avg: () => (scores.length ? Math.round(scores.reduce((x, y) => x + y, 0) / scores.length) : 0),
  };
}
