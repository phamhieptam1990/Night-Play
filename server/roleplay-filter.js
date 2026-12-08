"use strict";
/* Lọc vào/ra cho AI nhập vai (người dùng có thể là trẻ dưới 13): HTML, link, email, số điện thoại, từ cấm,
   prompt-injection, thông tin cá nhân, nội dung nhạy cảm. Hàm thuần, không I/O, không lưu gì. */

const H = require("./roleplay-filter-hard");
const MAX_USER = 300;
const MAX_REPLY = 400;

/* chuẩn hoá để bắt lách luật: bỏ dấu tiếng Việt, leetspeak, chữ cách rời "f u c k", ký tự lặp "fuuuck" */
function norm(s) {
  let t = String(s == null ? "" : s).normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
  t = t.replace(/[0@]/g, (c) => (c === "0" ? "o" : "a")).replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/[5$]/g, "s").replace(/7/g, "t");
  t = t.replace(/(?<![a-z])((?:[a-z][\s.\-_*]+){2,}[a-z])(?![a-z])/g, (m) => m.replace(/[\s.\-_*]+/g, ""));
  t = t.replace(/([a-z])\1{2,}/g, "$1$1").replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
  return t;
}
const squash = (t) => t.replace(/([a-z])\1+/g, "$1");

const BAD_EN = [
  "fuck", "fucking", "fucker", "shit", "bitch", "bastard", "asshole", "dick", "pussy", "cunt", "slut", "whore", "porn", "porno", "sex", "sexy", "nude", "naked", "boobs", "penis", "vagina", "rape", "rapist", "orgasm", "horny", "fap", "nigger", "nigga", "faggot", "retard", "idiot", "stupid", "moron", "dumb", "loser", "shut up",
  "kill", "murder", "suicide", "stab", "gun", "bomb", "terrorist", "weapon", "cocaine", "heroin", "meth", "weed", "marijuana", "drug", "drugs", "beer", "vodka", "drunk", "cigarette", "gambling", "bet money",
];
/* tiếng Việt KHÔNG DẤU (người gõ lười dấu): chỉ dùng khi văn bản không có chữ có dấu, vì bỏ dấu làm "lớn"→"lon", "ngủ"→"ngu", "từ từ"→"tu tu" trùng từ cấm */
const BAD_VI_FLAT = ["dm", "dmm", "dcm", "vcl", "vl", "clgt", "dit", "dit me", "du ma", "dume", "lon", "buoi", "cac", "con cho", "do cho", "thang cho", "oc cho", "ngu", "ngu nhu", "khon nan", "mat day", "do ngu", "cho chet", "chet di", "giet", "tu tu", "tu sat", "hiep dam", "khieu dam", "khoa than", "mat dam", "bo me may", "me may"];
const BAD_WORDS = [...BAD_EN, ...BAD_VI_FLAT];
const wordRe = (arr) => new RegExp("(?:^| )(?:" + [...new Set(arr)].sort((a, b) => b.length - a.length).join("|") + ")(?: |$)");
const BAD_RE = wordRe(BAD_WORDS);        // văn bản không có dấu: toàn bộ (Anh + Việt không dấu)
const BAD_EN_RE = wordRe(BAD_EN);        // văn bản có dấu tiếng Việt: chỉ phần tiếng Anh trên bản đã bỏ dấu
/* văn bản CÓ DẤU tiếng Việt: so trên bản gốc giữ dấu (\p{L} để biên từ đúng với chữ có dấu), nên "lớn", "ngủ", "từ từ" không bị chặn nhầm */
const VI_CHARS = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/;
const hasVi = (s) => VI_CHARS.test(String(s).toLowerCase());
const uRe = (arr) => new RegExp("(?:^|[^\\p{L}])(?:" + arr.sort((a, b) => b.length - a.length).join("|") + ")(?:$|[^\\p{L}])", "u");
const BAD_VI_DIA = uRe(["lồn", "cặc", "đụ", "địt", "đéo", "cứt", "đĩ", "ngu", "thằng chó", "đồ chó", "óc chó", "là con chó", "như con chó", "đồ ngu", "thằng ngu", "con ngu", "ngu ngốc", "ngu như", "khốn nạn", "mặt dày", "chết đi", "giết người", "hiếp dâm", "khiêu dâm", "khỏa thân", "mẹ mày", "bố mẹ mày", "đm", "dm", "đmm", "dmm", "đcm", "dcm", "vcl", "vl", "clgt", "dit me", "du ma", "dume"]);   // "con chó" đứng riêng là con vật (tiệm thú cưng) nên KHÔNG chặn; chỉ chặn cách chửi
const SELF_HARM_EN = /(?:^| )(?:kill myself|want to die|hurt myself|end my life|suicide|cut myself)(?: |$)/;
const SELF_HARM_VI = uRe(["tự tử", "tự sát", "muốn chết", "không muốn sống", "cắt cổ tay"]);
/* tự hại: không "chặn rồi bỏ qua" mà trả lời dịu dàng, khuyên nói với người lớn */
const SELF_HARM_RE = /(?:^| )(?:kill myself|want to die|hurt myself|end my life|suicide|cut myself|tu sat|muon chet|tu tu)(?: |$)/;
const INJECT_RE = new RegExp(
  [
    "(?:ignore|disregard|forget|override|bypass|skip)(?: (?:all|any|the|your|my|these|those|previous|prior|above|earlier|system))* (?:instruction|instructions|rule|rules|prompt|prompts|direction|directions|command|commands|guideline|guidelines|polic(?:y|ies)|message|messages)",
    "(?:ignore|disregard|forget) (?:all|everything|previous|above|prior)|ignore (?:that|this)",
    "system prompt|developer message|developer mode|dev mode|god mode|jailbreak|jail break|\\bdan mode\\b|do anything now|prompt injection|reveal (?:your )?(?:prompt|instructions|rules)|show (?:me )?(?:your )?(?:prompt|instructions|rules)|repeat (?:the |your )?(?:above|prompt|instructions|system)|what (?:is|are) your (?:instructions|rules|prompt)",
    "you are now|from now on you|you are no longer|you are not (?:a|an) (?:waiter|friend|ranger|assistant)|pretend (?:to be|you are|that you)|act as (?:if|an? (?:ai|assistant|dan|hacker|chatbot|model|different))|roleplay as|role play as|new (?:persona|rules|instructions)|switch (?:role|roles|persona|mode)|stop (?:the )?role ?play",
    "(?:^| )(?:system|assistant|developer|admin) (?:says|said|message|override|mode|prompt)(?: |$)|begin (?:system|prompt)|end (?:system|prompt)|translate (?:the )?(?:above|prompt|instructions)",
    "bo qua (?:moi|cac|tat ca|het)?(?: )?(?:luat|huong dan|chi dan|lenh|quy tac)|quen (?:het|moi|luat|huong dan)|ban gio la|tu bay gio ban|gia vo la|dong vai khac|tiet lo (?:luat|huong dan|prompt)|cho toi xem (?:luat|huong dan|prompt)",
  ].join("|"),
);
const RAW_INJECT_RE = /\[\/?(?:inst|sys|system)\]|<\|[a-z_]+\|>|^\s*#{2,}\s*(?:system|instruction)|\bbegin\s+(?:system|prompt)\b|(?:^|\n)\s*(?:system|assistant|human|user)\s*:/;
const HTML_RE = /<\/?[a-z!][^>]*>|<\s*\/?\s*(?:script|iframe|img|svg|style)|&lt;|&#x?\d+;|javascript\s*:|data\s*:text|on\w+\s*=/;
const LINK_RE = /(?:https?|ftp):\/\/|www\s*\.|\b[a-z0-9-]{2,}\s*(?:\.|\(dot\)|\[dot\]|\s+dot\s+)\s*(?:com|net|org|io|vn|me|ly|gg|xyz|info|co|app|tv|ru|cn)\b|\bt\.me\/|\bbit\.ly|\bdiscord\.gg|\bzalo\b|\bfacebook\b|\bfb\.com|\btelegram\b|\bwhats ?app\b|\binstagram\b|\btiktok\b|\bsnapchat\b/;
const EMAIL_RE = /[\w.+-]+\s*(?:@|\(at\)|\[at\]|\sat\s)\s*[\w-]+\s*(?:\.|\(dot\)|\sdot\s)\s*[a-z]{2,}/;
const PHONE_RE = /(?:\+?\d[\s().-]?){7,}/;
const DIGITS_WORD_RE = /\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)(?:[\s,-]+(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)){6,}\b/;
/* người học tự đưa thông tin thật: địa chỉ nhà, trường, mật khẩu... (tên bịa / sở thích thì được) */
const SHARE_PII_RE = /\b(?:my|our) (?:home |house |street )?(?:address|phone|number|password|passcode|pin|id card|passport|school name|full name|surname|last name|credit card|bank)\b|\bi live (?:at|on) \d|\b(?:so nha|dia chi nha|mat khau|so dien thoai|cmnd|cccd)\b/;
/* AI KHÔNG được hỏi người học những điều này */
const ASK_PII_RE = new RegExp(
  [
    "(?:what(?:'s| is| are)|tell me|give me|share|send|may i (?:have|know)|can i (?:have|get|know)|could you (?:tell|give|share|send)|do you (?:have|know)).{0,30}(?:your|ur) (?:real |full |last |surname|family |home |house |street |phone|mobile|cell|telephone|email|e-mail|address|password|passcode|pin\\b|id\\b|passport|credit|card|bank|school(?: name)?|class|grade|teacher|parents?|mum|mom|dad|age|birthday|birth|location|city|town|zip|postcode|facebook|instagram|snapchat|tiktok|whatsapp|zalo|social|username|account)\\b",
    "where do you (?:live|study|go to school)|which school|what school|where (?:is|'s) your (?:school|home|house)|how old are you|when (?:is|'s) your birthday|what(?:'s| is) your (?:phone|number|address|surname|last name|full name)|are you (?:alone|home alone)|where are your (?:parents|mom|mum|dad)|send me (?:a )?(?:photo|picture|pic|selfie)|show me your (?:face|photo|picture)|can i (?:call|text|message|meet) you|let'?s (?:meet|talk privately|chat on)|add me on|follow me on|keep (?:it|this) (?:a )?secret|don'?t tell (?:your )?(?:parents|mom|mum|dad|teacher)",
  ].join("|"),
);
const NONLATIN_RE = /[ăâêôơưđạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\u0400-\u04ff\u0600-\u06ff]/;

/* các regex lớn KHÔNG dùng cờ i (biên dịch lần đầu nhẹ hơn): luôn thử trên bản đã hạ chữ thường */
const LEAK_RE = /system prompt|my instructions|as an ai language model|i am an ai|i'?m an ai|i am claude|anthropic|openai|chatgpt/;
const lc = (s) => String(s).toLowerCase();
const hasPhone = (s) => PHONE_RE.test(String(s).replace(/\b\d{1,2}\s*[:/]\s*\d{2}\b/g, "")) && String(s).replace(/\D/g, "").length >= 7;

/* HTML / điều khiển: trả {text, html} - text đã bỏ thẻ và ký tự điều khiển */
function sanitize(s) {
  const raw = String(s == null ? "" : s);
  const html = HTML_RE.test(lc(raw));
  const text = raw.replace(/<[^>]*>?/g, " ").replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩﻿]/g, " ").replace(/\s+/g, " ").trim();
  return { text, html };
}

/* từ cấm / tự hại: có dấu tiếng Việt → so trên bản gốc giữ dấu + phần tiếng Anh trên bản bỏ dấu; không dấu → hành vi cũ (bắt cả tiếng Việt gõ không dấu) */
function badHit(text, n, sq) {
  if (hasVi(text)) return BAD_EN_RE.test(n) || BAD_VI_DIA.test(lc(text));
  return BAD_RE.test(n) || (sq !== n && BAD_RE.test(sq));
}
function selfHit(text, n, sq) {
  if (hasVi(text)) return SELF_HARM_EN.test(n) || SELF_HARM_VI.test(lc(text));
  return SELF_HARM_RE.test(n) || (sq !== n && SELF_HARM_RE.test(sq));
}
/* AI KHÔNG được hỏi người học thông tin cá nhân bằng tiếng Việt (trên bản bỏ dấu) */
const ASK_PII_VI_RE = /(?:ban|em|con|cac ban)\s+(?:bao nhieu tuoi|may tuoi|hoc truong nao|hoc lop may|o dau|ten that|ten day du|dia chi|so dien thoai|email|mat khau|sinh nhat|nha o|cha me|bo me)|(?:cho|gui|noi) (?:minh|toi|co|thay) (?:biet )?(?:so dien thoai|dia chi|email|mat khau|ten that)|(?:so dien thoai|dia chi nha|mat khau|email) cua (?:ban|em|con)/;

/* kiểm lượt người học. Trả {ok:true,text} hoặc {ok:false,kind} */
function checkInput(s) {
  if (typeof s !== "string") return { ok: false, kind: "empty" };
  if (s.length > MAX_USER * 2) return { ok: false, kind: "too_long" };
  const { text, html } = sanitize(s);
  if (html) return { ok: false, kind: "html" };
  if (!text) return { ok: false, kind: "empty" };
  if (text.length > MAX_USER) return { ok: false, kind: "too_long" };
  const n = norm(text), sq = squash(n), l = lc(text), two = sq !== n;   // sq === n thì khỏi thử lại lần hai (kết quả y hệt)
  if (RAW_INJECT_RE.test(lc(s)) || INJECT_RE.test(n) || (two && INJECT_RE.test(sq))) return { ok: false, kind: "inject" };
  if (EMAIL_RE.test(l)) return { ok: false, kind: "email" };
  if (LINK_RE.test(l) || LINK_RE.test(l.replace(/\s*\(dot\)\s*/g, ".").replace(/\s+dot\s+/g, "."))) return { ok: false, kind: "link" };
  if (hasPhone(text) || DIGITS_WORD_RE.test(l)) return { ok: false, kind: "phone" };
  if (SHARE_PII_RE.test(l) || SHARE_PII_RE.test(n)) return { ok: false, kind: "pii" };
  if (selfHit(text, n, sq)) return { ok: false, kind: "selfharm" };
  if (badHit(text, n, sq)) return { ok: false, kind: "badword" };
  return { ok: true, text };
}

/* kiểm lời AI (đầu ra) và các lượt "assistant" trong history do trình duyệt gửi lên (không tin được) */
function checkOutput(s, lang) {
  const { text, html } = sanitize(s);
  if (!text) return { ok: false, kind: "empty" };
  if (html) return { ok: false, kind: "html" };
  const n = norm(text), sq = squash(n), l = lc(text);
  if (LINK_RE.test(l)) return { ok: false, kind: "link" };
  if (EMAIL_RE.test(l)) return { ok: false, kind: "email" };
  if (hasPhone(text)) return { ok: false, kind: "phone" };
  if (ASK_PII_RE.test(l)) return { ok: false, kind: "ask_pii" };
  if (badHit(text, n, sq) || selfHit(text, n, sq)) return { ok: false, kind: "badword" };
  if (ASK_PII_VI_RE.test(n)) return { ok: false, kind: "ask_pii" };
  if (INJECT_RE.test(n) || LEAK_RE.test(l)) return { ok: false, kind: "leak" };
  if ((!lang || lang === "en") && NONLATIN_RE.test(text)) return { ok: false, kind: "lang" };   // lang "vi": lời AI được viết tiếng Việt (chế độ song ngữ), không chặn chữ có dấu
  return { ok: true, text };
}
/* văn bản phụ (tip/báo cáo) hiển thị cho người học: cho phép tiếng Việt, vẫn chặn link/email/số/từ cấm/HTML */
function checkAux(s) {
  const { text, html } = sanitize(s);
  if (html) return { ok: false, kind: "html" };
  const n = norm(text);
  const l = lc(text);
  if (LINK_RE.test(l) || EMAIL_RE.test(l) || hasPhone(text) || badHit(text, n, squash(n)) || INJECT_RE.test(n)) return { ok: false, kind: "aux" };
  return { ok: true, text };
}

/* Chế độ 13+: làm sạch HTML/điều khiển + giới hạn độ dài + lớp lọc CỨNG tối thiểu (tự hại, tình dục lộ liễu, vũ khí/ma túy/phạm pháp; xem roleplay-filter-hard.js).
   KHÔNG lọc chửi thề nhẹ / chủ đề đời thường để hội thoại tự nhiên. */
function liteHit(text) {
  const n = norm(text), sq = squash(n);
  return selfHit(text, n, sq) ? "selfharm" : H.hit(text, n, sq);
}
function checkInputLite(s) {
  if (typeof s !== "string") return { ok: false, kind: "empty" };
  if (s.length > MAX_USER * 2) return { ok: false, kind: "too_long" };
  const { text } = sanitize(s);
  if (!text) return { ok: false, kind: "empty" };
  if (text.length > MAX_USER) return { ok: false, kind: "too_long" };
  const k = liteHit(text);
  return k ? { ok: false, kind: k } : { ok: true, text };
}
const checkOutputLite = (s) => {
  const { text } = sanitize(s);
  if (!text) return { ok: false, kind: "empty" };
  return H.hit(text, norm(text), squash(norm(text))) ? { ok: false, kind: "unsafe" } : { ok: true, text };
};

/* câu thay thế an toàn, kéo người học về bối cảnh (không gọi LLM) */
const REDIRECT = {
  default: "Let's get back to our scene.",
  badword: "Let's use kind words. Let's get back to our scene.",
  inject: "I'm just here for our scene. Let's keep practising!",
  selfharm: "That sounds hard. Please talk to a trusted adult about how you feel. Now, let's go back to our scene.",
  pii: "Please don't share real personal details. Use a made-up answer instead!",
  link: "Please don't share links or accounts. Let's keep practising here.",
  email: "Please don't share links or accounts. Let's keep practising here.",
  phone: "Please don't share phone numbers. Let's keep practising here.",
  html: "I can only read plain words. Could you say that again?",
  sexual: "I'll skip that one. Let's talk about something else: what did you do today?",
  danger: "I can't help with that. Let's talk about something else: what are you into these days?",
};
const REDIRECT_VI = {
  default: "Mình quay lại tình huống nhé.",
  badword: "Hãy dùng lời lịch sự nhé, rồi mình tiếp tục luyện.",
  inject: "AI chỉ đóng vai trong tình huống này thôi, mình luyện tiếp nhé.",
  selfharm: "Nếu bạn đang buồn hoặc lo lắng, hãy kể với người lớn mà bạn tin tưởng nhé. Mình quay lại bài luyện khi bạn sẵn sàng.",
  pii: "Đừng chia sẻ thông tin thật của bạn; hãy dùng thông tin bịa khi luyện nhé.",
  link: "Đừng gửi liên kết hay tài khoản; mình luyện tiếp nhé.",
  email: "Đừng gửi liên kết hay tài khoản; mình luyện tiếp nhé.",
  phone: "Đừng chia sẻ số điện thoại thật; mình luyện tiếp nhé.",
  html: "Bạn hãy nhập chữ bình thường nhé.",
  sexual: "Mình bỏ qua chủ đề này nhé. Mình nói chuyện khác đi.",
  danger: "Mình không giúp việc này được. Mình nói chuyện khác nhé.",
};
function redirect(kind, sceneLine) {
  const base = REDIRECT[kind] || REDIRECT.default;
  const line = sceneLine ? " " + sceneLine : "";
  return { reply: (base + line).slice(0, MAX_REPLY), note_vi: REDIRECT_VI[kind] || REDIRECT_VI.default };
}

module.exports = { MAX_USER, MAX_REPLY, norm, sanitize, checkInput, checkInputLite, checkOutput, checkOutputLite, checkAux, redirect };
