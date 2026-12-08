"use strict";
/* Bối cảnh AI nhập vai: dựng thẳng từ KHO TÌNH HUỐNG (landing/ngoaingu/data/situations/en.json), nguồn duy nhất, không nhân bản dữ liệu.
   Từ mỗi tình huống: te/ste (tiêu đề/mô tả EN) -> bối cảnh; chủ đề ic -> gợi ý vai; hội thoại mẫu d (bên A = AI, bên B = người học) -> ví dụ giọng điệu,
   mục tiêu 2-3 bước (các câu B rải đều), câu mở đầu theo trình độ. Thêm id đặc biệt "free-chat" (trò chuyện tự do, cần AI thật). id lạ -> null. */
const FREE = "free-chat";
let LIST = [];
try {
  LIST = require("../landing/ngoaingu/data/situations/en.json").list;
} catch (e) {
  console.error("roleplay: không đọc được kho tình huống");
}
const BY = new Map(LIST.map((s) => [s.id, s]));
/* bản Nhật/Hàn của cùng kho (cùng id, cùng số dòng, cùng vai): dùng cho phần hội thoại mẫu / mục tiêu / câu mở đầu khi luyện tiếng đó */
const TL = {};
for (const l of ["ja", "ko"]) {
  try {
    TL[l] = new Map(require("../landing/ngoaingu/data/situations/" + l + ".json").list.map((s) => [s.id, s]));
  } catch (e) {
    TL[l] = new Map();
  }
}
const RANK = { A1: 1, A2: 2, B1: 3, B2: 4 };
const WORDS = { A1: 12, A2: 20, B1: 35, B2: 45 };
const NAMES = ["Mina", "Sam", "Lily", "Ben", "Anna", "Tom", "Nora", "Leo"];
/* gợi ý vai theo chủ đề ic của kho (chỉ là gợi ý; vai thật suy ra từ hội thoại mẫu) */
const ROLE = {
  food: "a friendly staff member at a restaurant or cafe",
  shopping: "a friendly shop assistant",
  directions: "a helpful local or transport worker",
  hotel: "a polite hotel receptionist",
  travel: "a polite travel-service worker",
  health: "a kind helper (the learner only practises phrases; give NO real medical advice)",
  work: "a friendly colleague or manager",
  tech: "a patient shop or support worker",
  city: "a polite service-desk worker",
  smalltalk: "a friendly new friend or neighbour",
  home: "a polite neighbour or helper",
  school: "a kind teacher or school staff member",
};
/* chủ đề an toàn trẻ em dùng để gợi ý ở trò chuyện tự do */
const TOPIC = { food: "food", shopping: "shopping", directions: "places in town", travel: "travel", smalltalk: "friends and hobbies", school: "school", tech: "phones" };
const GENERIC_OPEN = "Hello! How can I help you today?";

const clip = (s, n) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);
const nWords = (s) => String(s).split(/\s+/).filter(Boolean).length;
/* rút gọn theo trình độ: lấy câu đầu nếu quá dài */
function fit(line, level) {
  const max = WORDS[level] || 20;
  if (nWords(line) <= max) return line;
  const first = (line.match(/^.*?[.!?](?=\s|$)/) || [line])[0];
  return nWords(first) <= max ? first : line.split(/\s+/).slice(0, max).join(" ");
}
const bLines = (s) => s.d.filter((x) => x[0] === "B").map((x) => clip(x[1], 90));
function goalsOf(s) {
  const b = bLines(s), n = Math.min(3, b.length), out = [];
  for (let i = 0; i < n; i++) out.push(b[Math.floor((i * b.length) / n)]);
  return out.map((x) => 'get the learner to say something like "' + x + '"');
}
const sampleOf = (s) => s.d.slice(0, 10).map((x) => x[0] + ": " + clip(x[1], 120)).join("\n");

/* các chủ đề an toàn có tình huống phù hợp trình độ (cho gợi ý mở đầu trò chuyện tự do) */
function topicsFor(level) {
  const r = RANK[level] || 2, seen = new Set();
  for (const s of LIST) if ((RANK[s.lv] || 2) <= r && TOPIC[s.ic]) seen.add(s.ic);
  return [...seen];
}
const FREE_TL = {
  ja: { opener: "こんにちは、Bubiです。 なにを したいですか。 いち、じゆうに はなす。 に、じょうきょうを れんしゅうする。 さん、あたらしい ことばを まなぶ。", head: "こんにちは、Bubiです。", fb: "たのしい はなしを しましょう。 がっこうの あとで なにを しますか。" },
  ko: { opener: "안녕하세요, Bubi예요! 뭐 하고 싶어요? 하나, 자유롭게 이야기해요. 둘, 상황을 연습해요. 셋, 새 단어를 배워요.", head: "안녕하세요, Bubi예요!", fb: "재미있는 이야기를 해요. 학교 끝나고 뭐 해요?" },
};
function freeScene(level, rnd, tl) {
  const f = FREE_TL[tl];
  const sc = freeBase();
  return f ? { ...sc, role: sc.role.replace("English", tl === "ja" ? "Japanese" : "Korean"), opener: f.opener, openerHead: f.head, fallbackLine: f.fb, tl } : sc;
}
function freeBase() {
  return {
    id: FREE,
    free: true,
    role: "Bubi, a friendly English tutor and chat friend who follows what the learner wants",
    situation: "Free chat tutor session. Do what the learner asks: chat about a friendly everyday topic, practise a situation from the catalog (use the \"switch\" field), teach new words on a topic, explain a grammar point briefly, fix a sentence, speak slower or simpler, or translate a short phrase. Never force a script.",
    goals: ["ask what the learner wants to do and follow it", "when useful, speak 2-3 numbered options (One, ... Two, ...) for what to do next", "keep every topic healthy and everyday; if it drifts to anything unsuitable, kindly steer back to a friendly topic"],
    sample: "",
    opener: "Hi, I'm Bubi! Nice to meet you. How's your day going so far?",
    openers: ["Hi, I'm Bubi! Nice to meet you. How's your day going so far?", "Hello there! I'm Bubi. Did you have a good day today?", "Hey, I'm Bubi! Great to see you. What have you been up to today?", "Hi! I'm Bubi. How are you feeling today?"],   // chào tự nhiên + 1–2 câu xã giao (không đọc thực đơn 1-2-3 ngay từ đầu)
    openerHead: "Hi, I'm Bubi!",   // phần Anh ngắn khi ghép với bản Việt (người mới + giao diện VI): chào ngắn rồi menu bằng tiếng Việt, khỏi đọc menu hai lần
    openerVi: "Chào bạn! Mình là Bubi, rất vui được gặp bạn. Hôm nay của bạn thế nào?",
    fallbackLine: "Let's talk about something fun. What do you like to do after school?",
  };
}
function sceneOf(s, level, tl) {
  const name = NAMES[LIST.indexOf(s) % NAMES.length],
    x = tl !== "en" && TL[tl] && TL[tl].get(s.id);
  if (x) {
    const f = x.d[0],
      first = f[0] === "A" ? clip(f[1], 200) : "";
    return {
      id: s.id,
      tl,
      role: name + ', who plays side "A" of this scene, ' + (ROLE[s.ic] || "a friendly, polite person"),
      situation: clip(s.te, 80) + ". " + clip(s.ste, 160) + " The learner plays side \"B\".",
      goals: goalsOf(x),
      sample: sampleOf(x),
      opener: first || (tl === "ja" ? "こんにちは。 なにを おてつだいしましょうか。" : "안녕하세요. 뭘 도와드릴까요?"),
      openerVi: f[0] === "A" && f[2] ? clip(f[2], 200) : "Xin chào! Mình giúp được gì cho bạn nào?",
      fallbackLine: first || (tl === "ja" ? "はなしを つづけましょう。" : "이야기를 계속해요."),
    };
  }
  const first = s.d[0];
  return {
    id: s.id,
    role: name + ', who plays side "A" of this scene, ' + (ROLE[s.ic] || "a friendly, polite person"),
    situation: clip(s.te, 80) + ". " + clip(s.ste, 160) + " The learner plays side \"B\".",
    goals: goalsOf(s),
    sample: sampleOf(s),
    opener: first[0] === "A" ? fit(clip(first[1], 200), level) : GENERIC_OPEN,
    openerVi: first[0] === "A" && first[2] ? clip(first[2], 200) : "Xin chào! Mình giúp được gì cho bạn nào?",   // bản dịch tiếng Việt của câu mở đầu (cho chế độ song ngữ)
    fallbackLine: "Let's get back to our scene. " + (first[0] === "A" ? fit(clip(first[1], 200), "A1") : "How can I help you?"),
  };
}
const has = (id) => id === FREE || BY.has(String(id));
/* trả bối cảnh theo id (null nếu id lạ); level quyết định độ dài câu mở đầu; rnd chỉ dùng cho gợi ý ngẫu nhiên của trò chuyện tự do */
function get(id, level, rnd, tl) {
  id = String(id || "");
  tl = tl || "en";
  if (id === FREE) return freeScene(level, rnd || Math.random, tl);
  const s = BY.get(id);
  return s ? sceneOf(s, level, tl) : null;
}
/* danh mục (id: tiêu đề) để AI biết các tình huống có thể "switch" tới */
const catalog = () => LIST.map((s) => s.id + ": " + s.te).join("; ");
/* tiêu đề tiếng Anh của tình huống (cho bộ nhớ người học); free-chat không có tiêu đề -> rỗng */
const titleOf = (id) => (BY.get(String(id)) || {}).te || "";
module.exports = { FREE, has, get, catalog, titleOf, ids: () => LIST.map((s) => s.id), topicsFor, TOPIC };
