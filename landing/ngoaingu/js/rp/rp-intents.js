/* NGÂN HÀNG Ý ĐỊNH DÙNG CHUNG (không gọi AI): những câu quen thuộc của người học (chào, cảm ơn, "How are you?", hỏi tên, "nói lại", tạm biệt…) trả lời NGAY bằng câu soạn sẵn,
   cho mọi tình huống kể cả trò chuyện tự do (xưng đúng tên linh vật). Khớp theo CẢ CÂU (neo ^…$): có thêm nội dung thật ("Thank you, and can I have the bill?") thì giao cho AI. Bọc ngoài api
   như rp-fast.js (cùng giao diện post/postStream). Câu trả lời xoay vòng "túi xáo trộn" (không lặp liền nhau). Có cả ý định nói bằng tiếng Việt (kèm {vi}lời dịch). */
import { expand } from "./rp-fast.js";
const NAME = "(?: (?:buddy|sunny|quinn|momo|vivi|zippy|jojo|cocoa|misty))?";
const PLS = "(?: please)?";
/* mỗi ý định: re (trên câu đã chuẩn hoá: chữ thường, bỏ dấu câu, mở rộng viết tắt), ctx (tuỳ chọn: lời AI cuối phải khớp, tránh hiểu nhầm "good" khi AI không hỏi thăm), vi (câu Việt),
   en/vi: các câu trả lời; {name} = tên linh vật; {last} = lời AI vừa nói (ý định "nói lại"); mood; done = kết thúc phiên */
const INTENTS = [
  { id: "greet", re: new RegExp("^(?:(?:oh )?(?:hi|hello|hey|hiya|howdy)(?: there| everyone| again)?|good (?:morning|afternoon|evening))" + NAME + "$"), mood: "happy",
    en: ["Hi there! Nice to see you.", "Hello! Great to hear from you.", "Hey! Good to see you.", "Hi! I'm glad you're here.", "Hello, hello! Welcome."], follow: true,
    gloss: ["Chào bạn! Rất vui được gặp bạn.", "Xin chào! Mình rất vui."] },
  { id: "greetVi", re: new RegExp("^(?:xin chào|chào|chào bạn|xin chào bạn|alo)" + NAME + "$"), mood: "happy",
    en: ["Hello! Nice to see you.", "Hi there! Welcome."], follow: true, gloss: ["Chào bạn! Mình rất vui được gặp bạn.", "Xin chào! Hôm nay mình cùng luyện nhé."], vi: true },
  { id: "thanks", re: new RegExp("^(?:(?:ok(?:ay)? )?(?:thanks|thank you|thank you so much|thank you very much|thanks a lot|thanks so much|many thanks|thank you again|thanks again))" + NAME + "$"), mood: "happy",
    en: ["You're welcome!", "No problem at all!", "Anytime!", "My pleasure!", "Happy to help!"], follow: false, gloss: ["Không có gì đâu!", "Rất sẵn lòng!"] },
  { id: "thanksVi", re: new RegExp("^(?:cảm ơn|cám ơn|cảm ơn bạn|cảm ơn bạn nhiều|cảm ơn nhiều|cảm ơn nha|cảm ơn nhé)" + NAME + "$"), mood: "happy",
    en: ["You're welcome!", "No problem!"], follow: false, gloss: ["Không có gì đâu nha!", "Rất sẵn lòng!"], vi: true },
  { id: "how", re: new RegExp("^(?:how are you(?: doing| today| feeling)?|how is it going|how are things|how do you do|how is your day)" + NAME + "$"), mood: "happy",
    en: ["I'm doing great, thanks! How about you?", "I'm really good, thank you! And you?", "Feeling happy today! How are you?", "I'm wonderful, thanks for asking! How about you?"], follow: false,
    gloss: ["Mình khỏe lắm, cảm ơn bạn! Còn bạn thì sao?"] },
  { id: "howVi", re: new RegExp("^(?:bạn khỏe không|bạn có khỏe không|bạn thế nào|dạo này bạn thế nào|hôm nay bạn thế nào)$"), mood: "happy",
    en: ["I'm doing great, thanks! How about you?"], follow: false, gloss: ["Mình khỏe lắm, cảm ơn bạn! Còn bạn thì sao?"], vi: true },
  { id: "fine", ctx: /how are you|how is it going|how about you|how do you feel|how is your day/i,
    re: new RegExp("^(?:(?:i am|i am feeling|i am doing) (?:fine|good|great|ok|okay|well|happy|very well|very good|so good|doing well|not bad)|(?:fine|good|great|not bad|pretty good|very well))(?: thank you| thanks)?(?: and you)?$"), mood: "happy",
    en: ["Glad to hear it!", "That's wonderful!", "Nice, I'm happy for you!", "Great to hear!"], follow: true, gloss: ["Vui quá, mình mừng cho bạn!"] },
  { id: "nameAsk", re: new RegExp("^(?:what is your name|what are you called|who are you|may i ask your name|can i ask your name|do you have a name|your name)" + PLS + NAME + "$"), mood: "happy",
    en: ["My name is {name}! What's yours?", "I'm {name}! Nice to meet you.", "Call me {name}! And you?", "{name} is my name. What about you?"], follow: false,
    gloss: ["Mình tên là {name}! Còn bạn tên gì?"] },
  { id: "nameAskVi", re: new RegExp("^(?:bạn tên là gì|bạn tên gì|tên bạn là gì|tên của bạn là gì|bạn tên gì vậy|bạn tên là gì vậy)$"), mood: "happy",
    en: ["My name is {name}! What's yours?"], follow: false, gloss: ["Mình tên là {name}! Còn bạn tên gì?"], vi: true },
  { id: "myName", re: new RegExp("^(?:my name is|call me|you can call me|my nickname is) [a-z]{2,15}$"), mood: "happy",
    en: ["Nice to meet you! A nickname is perfect for practice.", "Nice to meet you! No need for real names here, a nickname is great."], follow: true,
    gloss: ["Rất vui được gặp bạn! Dùng biệt danh để luyện tập là hay nhất."] },
  { id: "niceMeet", re: new RegExp("^(?:nice to meet you(?: too)?|pleased to meet you(?: too)?|glad to meet you(?: too)?|nice meeting you(?: too)?)" + NAME + "$"), mood: "happy",
    en: ["Nice to meet you too!", "Likewise! I'm happy to meet you.", "The pleasure is mine!"], follow: true, gloss: ["Mình cũng rất vui được gặp bạn!"] },
  { id: "apology", re: new RegExp("^(?:i am sorry|sorry about that|my bad|i apologize|i am so sorry)" + PLS + "$"), mood: "sympathetic",
    en: ["No problem at all!", "Don't worry about it!", "That's okay, no worries."], follow: true, gloss: ["Không sao đâu, đừng lo!"] },
  { id: "repeat", needLast: true,
    re: new RegExp("^(?:sorry|pardon|pardon me|excuse me|what|huh|come again|say that again|say it again|can you say that again|could you say that again|can you repeat that|could you repeat that|can you repeat|could you repeat|repeat" + PLS + "|repeat that" + PLS + "|one more time|once more|again" + PLS + "|what did you say|what was that|say again)" + PLS + NAME + "$"),
    mood: "neutral", en: ["Sure! {last}", "Of course! {last}", "No problem, here it is again: {last}", "Okay, once more: {last}"], follow: false, raw: true },
  { id: "repeatVi", needLast: true, re: new RegExp("^(?:nói lại|nói lại đi|nhắc lại|bạn nói lại được không|bạn nhắc lại được không|nói lại được không|bạn nói gì|sao cơ|hả)(?: nhé| nha| đi| giúp mình)?$"),
    mood: "neutral", en: ["Sure! {last}", "Of course! {last}"], follow: false, raw: true, vi: true },
  { id: "dontKnow", re: new RegExp("^(?:i do not know|i have no idea|i am not sure|no idea|help|help me|hint|i need help|i need a hint|can i have a hint|i do not know what to say)" + PLS + NAME + "$"), mood: "sympathetic",
    en: ["No worries! Open the menu for a hint, or try a short, simple sentence.", "That's okay! Tap the menu for a hint, or just say it your own way.", "No problem! Try a few simple words, or open the menu for a hint."], follow: false,
    gloss: ["Đừng lo! Mở menu để xem gợi ý, hoặc thử nói một câu ngắn nhé."] },
  { id: "bye", re: new RegExp("^(?:bye|goodbye|good bye|bye bye|see you|see you later|see you soon|see you next time|talk to you later|i have to go|i must go|i need to go|good night)" + NAME + "$"), mood: "happy", done: true,
    en: ["Bye! You did great today!", "See you next time! Great practice today!", "Goodbye! Keep practising, you're doing well!", "Take care! That was a great session."], follow: false, gloss: ["Tạm biệt nhé! Hôm nay bạn làm tốt lắm!"] },
  { id: "byeVi", re: new RegExp("^(?:tạm biệt|chào tạm biệt|hẹn gặp lại|mình đi đây|mình phải đi đây|bye bye)" + NAME + "$"), mood: "happy", done: true,
    en: ["Bye! You did great today!"], follow: false, gloss: ["Tạm biệt nhé! Hôm nay bạn làm tốt lắm!"], vi: true },
];
/* "túi xáo trộn": đi hết các câu rồi mới xáo lại, câu đầu vòng mới khác câu cuối vòng cũ */
const bags = {}, lastOf = {};
function draw(id, arr, rnd) {
  let b = bags[id];
  if (!b || !b.length) {
    b = bags[id] = arr.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    if (b.length > 1 && b[0] === lastOf[id]) b.push(b.shift());
  }
  return (lastOf[id] = b.shift());
}
/* câu nối tiếp để cuộc trò chuyện không dừng: trò chuyện tự do hỏi chủ đề; tình huống thì hỏi cần gì */
const FOLLOW_FREE = ["What would you like to talk about?", "What shall we chat about today?", "What's on your mind?"];
const FOLLOW_SCENE = ["How can I help you?", "What can I do for you?", "What would you like?"];
const norm = (t) => expand(String(t || "").normalize("NFC").replace(/^(?:um+|uh+|er+|ah+|well|so|oh),?\s+/i, ""));
const lastAi = (h) => { for (let i = (h || []).length - 1; i >= 0; i--) if (h[i] && h[i].r === "a" && h[i].t) return String(h[i].t); return ""; };
/* Trả { reply, mood, done?, intent } hoặc null. ctx: { persona, ui, level, free, history }. rnd: nguồn ngẫu nhiên (test). */
export function intentReply(said, ctx = {}, rnd = Math.random) {
  const s = norm(said);
  if (!s || s.split(" ").length > 9) return null;   // dài: gần như chắc có nội dung thật → AI
  const last = lastAi(ctx.history), name = ctx.persona || "Bubi";
  const beginner = ctx.ui === "vi" && (ctx.level === "A1" || ctx.level === "A2") && !ctx.free;   // tình huống kịch bản: người mới có lời Việt như cũ; trò chuyện tự do: không dịch lại
  for (const it of INTENTS) {
    if (!it.re.test(s)) continue;
    if (it.ctx && !it.ctx.test(last)) continue;
    if (it.needLast && !last) continue;
    let en = draw(it.id, it.en, rnd).replace(/\{name\}/g, name);
    if (it.raw) en = en.replace("{last}", last.replace(/\{\/?(?:vi|en)\}/gi, ""));
    else if (it.follow) en += " " + draw("follow" + (ctx.free ? "F" : "S"), ctx.free ? FOLLOW_FREE : FOLLOW_SCENE, rnd);
    const gl = it.gloss && (it.vi || beginner) && ctx.ui === "vi" ? " {vi}" + draw(it.id + "g", it.gloss, rnd).replace(/\{name\}/g, name) + "{/vi}" : "";
    return { reply: en + gl, mood: it.mood, ...(it.done ? { done: true } : {}), intent: it.id };
  }
  return null;
}
/* base: { post, postStream }. Trả api cùng giao diện; ý định khớp thì trả lời ngay, không thì chuyển cho base (rp-fast.js / AI). */
export function withIntents(base) {
  return {
    ...base,
    async postStream(path, body, onDelta, onMood) {
      if (path === "turn" && body && body.userText) {
        const r = intentReply(body.userText, { persona: body.persona, ui: body.ui, level: body.level, free: body.scenarioId === "free-chat", history: body.history });
        if (r) {
          onMood && onMood(r.mood);
          onDelta(r.reply);
          return { reply: r.reply, mood: r.mood, done: !!r.done, fast: true, intent: r.intent };
        }
      }
      return base.postStream(path, body, onDelta, onMood);
    },
  };
}
