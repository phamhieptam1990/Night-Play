/* KHO TRI THỨC TẠI CHỖ (không gọi AI), đứng giữa ý định quen thuộc (rp-intents.js) và AI: dùng lại tài nguyên đã có thay vì hỏi AI.
   1) DẠY TỪ: "What does cook mean?", "How do you say quả táo?", "cook là gì" → lấy từ bộ từ vựng/từ điển (nghĩa Việt, ví dụ).
   2) TỪ THEO CHỦ ĐỀ: "teach me words about food" → 3 từ trong chủ đề của data/vocab/topics.json.
   3) TÌNH HUỐNG: "let's practise ordering food", "luyện đi khám bệnh" → chuyển sang tình huống trong Kho (r.switch); "what situations do you have?" → liệt kê.
   4) CÂU HỎI HAY GẶP: câu hỏi độc lập mà AI đã trả lời một lần thì LƯU lại (localStorage ng-rp-faq, tối đa 200 câu × 3 biến thể) và lần sau lấy lên, khỏi gọi AI.
   Phần lõi là hàm thuần (test: scripts/ngoaingu/test-rp-kb.js); dữ liệu (từ điển, chủ đề, kho tình huống) do trang truyền vào qua deps. */
const STOP = new Set("a an the to of in on at for with and or is are do does can you me my i we let lets us want would like please practice practise role play situation scene something some about words word teach learn new try do it this that".split(" "));
const clean = (t) => String(t || "").toLowerCase().normalize("NFC").replace(/[’‘]/g, "'").replace(/["“”?!.,;]/g, " ").replace(/\s+/g, " ").trim();
const toks = (s, min = 3) => clean(s).split(/[^\p{L}\p{N}']+/u).filter((w) => w.length >= min && !STOP.has(w));
const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
const shuffle = (a, rnd) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/* ---- 1. nhận ra "hỏi nghĩa / dạy từ" → từ cần tra, hoặc null ---- */
const WORD_RES = [
  /^what (?:does|do) (.+?) mean(?: in vietnamese)?$/, /^(?:what is|what's|whats) the meaning of (.+)$/, /^(?:meaning of|translate) (.+)$/,
  /^(?:how (?:do|can|would) (?:you|i) say|how to say) (.+?)(?: in english)?$/, /^(?:what is|what's) (.+?) in (?:vietnamese|english)$/,
  /^(?:từ |chữ )?(.+?) (?:là gì|nghĩa là gì|có nghĩa là gì|tiếng anh là gì|trong tiếng anh là gì|dịch là gì)$/,
  /^(?:teach me|explain|dạy mình|dạy tôi|giải thích) (?:the )?(?:word |từ |chữ )?(.+)$/,
];
export function wordAsked(text) {
  const s = clean(text).replace(/^(?:um+|uh+|so|ok(?:ay)?|hey|please|hi),?\s+/, "");
  for (const re of WORD_RES) {
    const m = re.exec(s);
    if (!m) continue;
    const w = m[1].replace(/^["']|["']$/g, "").replace(/^(?:the )?(?:word|từ|chữ) /, "").trim();
    if (w && w.split(" ").length <= 3 && !/\b(?:words|vocabulary|vocab|từ vựng|từ mới|about|về)\b/.test(w)) return w;
  }
  return null;
}
/* ---- 2. từ theo chủ đề ---- */
const TOPIC_RE = /(?:teach me|give me|show me|learn|dạy mình|dạy tôi|cho mình|học|tell me)\b.*\b(?:words|vocabulary|vocab|từ vựng|từ mới|từ)\b(.*)$/;
export function topicAsked(text, topics, rnd = Math.random) {
  const m = TOPIC_RE.exec(clean(text));
  if (!m) return null;
  const rest = toks(m[1].replace(/\b(?:about|on|of|for|về|chủ đề|related to)\b/g, " "), 2);
  if (!rest.length) return { topic: pick(topics, rnd), asked: false };
  const hit = topics.map((t) => [t, rest.filter((w) => clean(t.title.en + " " + t.title.vi).includes(w)).length]).sort((a, b) => b[1] - a[1])[0];
  return hit && hit[1] > 0 ? { topic: hit[0], asked: true } : { topic: null, asked: true };
}
/* ---- 3. tình huống ---- */
const WANT = /(?:practi[sc]e|role ?play|situation|scenario|let me try|let's (?:do|try|play)|tình huống|luyện|đóng vai|thử)/;
const LISTQ = /(?:what (?:situations|scenes|scenarios) (?:do you have|can we)|show me (?:the )?(?:situations|scenes)|which situations|có (?:những )?tình huống nào|có những tình huống gì)/;
export function sceneAsked(text, scenes) {
  const s = clean(text);
  if (LISTQ.test(s)) return { list: true };
  if (!WANT.test(s)) return null;
  const w = toks(s);
  let best = null;
  for (const sc of scenes) {
    const bag = clean([sc.te, sc.ste, sc.t, sc.st].join(" "));
    const n = w.filter((x) => bag.includes(x)).length;
    if (n > 0 && (!best || n > best[1])) best = [sc, n];
  }
  return best ? { scene: best[0] } : null;
}
/* ---- 3b. ngữ pháp ("difference between much and many") và cụm hữu ích của tình huống ---- */
const GR_MARK = /(?:difference|different|when (?:do|should|can) i use|when to use|how (?:do|to|can) (?:i )?(?:use|make|form|ask)|which (?:one )?(?:do i|should i|is)|what is the (?:rule|use|plural|past)|versus|\bvs\b|should i (?:use|say)|do i (?:use|say)|plural of|past tense)/;
export function grammarAsked(text, bank) {
  const s = clean(text);
  if (!GR_MARK.test(s)) return null;
  const w = new Set(s.split(/[^\p{L}\p{N}']+/u));
  let best = null;
  for (const g of bank) if (g.k.every((x) => w.has(x)) && (!best || g.k.length > best.k.length)) best = g;
  return best;
}
const TIP_RE = /(?:useful|helpful) (?:phrases?|sentences?|expressions?)|what (?:can|should) i say|give me (?:a |some )?(?:phrase|example|sentence)|cụm (?:từ )?hữu ích|mình nên nói gì|gợi ý câu/;
export const tipAsked = (text, scene) => TIP_RE.test(clean(text)) && scene && scene.tips && scene.tips.length ? scene.tips : null;
/* ---- 4. câu hỏi hay gặp (lưu → lấy lên) ---- */
const FAQ_KEY = "ng-rp-faq", FAQ_MAX = 200, VAR_MAX = 3;
const ASKING = /^(?:what|where|who|which|when|how|why|do you|are you|can you|could you|did you|have you|is it|tell me|what's|how's|bạn có|bạn là|ở đâu|tại sao|như thế nào)\b|\?$/;
const CONTEXT = /\b(?:it|that|this|these|those|they|them|he|she|him|her|one|ones|there|then|also|too|more|again|other|another|why|because)\b/;
/* câu hỏi ĐỘC LẬP (hiểu được mà không cần các lượt trước) và không chứa thông tin riêng → mới được lưu/lấy */
export function faqKey(text, ctx = {}) {
  const raw = String(text || ""), s = clean(raw);
  const n = s.split(" ").length;
  if (n < 3 || n > 12 || !(ASKING.test(s) || /\?\s*$/.test(raw))) return null;
  if (CONTEXT.test(s) || /\d/.test(s) || /\b(?:my|i am|i'm|me|mine|myself|name is)\b/.test(s)) return null;
  return [ctx.sit || "free", ctx.lang || "en", ctx.level || "A2", ctx.ui || "vi", s].join("|");
}
const store = (st) => { try { return JSON.parse(st.getItem(FAQ_KEY) || "{}"); } catch (e) { return {}; } };
export function faqGet(key, st, rnd = Math.random) {
  const e = key && store(st)[key];
  return e && e.r.length ? { reply: pick(e.r, rnd), mood: e.m || "neutral" } : null;
}
export function faqPut(key, reply, mood, st) {
  if (!key || !reply || /[{}]\s*$|https?:|@/.test(reply)) return;
  const all = store(st), e = all[key] || { r: [], m: mood, t: 0 };
  if (!e.r.includes(reply) && e.r.length < VAR_MAX) e.r.push(reply);
  e.t = Date.now();
  all[key] = e;
  const keys = Object.keys(all);
  if (keys.length > FAQ_MAX) keys.sort((a, b) => all[a].t - all[b].t).slice(0, keys.length - FAQ_MAX).forEach((k) => delete all[k]);
  try { st.setItem(FAQ_KEY, JSON.stringify(all)); } catch (e2) {}
}
const PERSONA = /\b(?:Bubi|Sunny|Quinn|Momo|Vivi|Zippy|Jojo|Cocoa|Misty)\b/;   // câu có tên linh vật: không lưu chung (mỗi bạn một tên)
/* ---- ghép câu trả lời ---- */
const vi = (ctx, s) => (ctx.ui === "vi" && s ? " {vi}" + s + "{/vi}" : "");
export function wordReply(e, ctx) {
  const w = e.lang === "en" ? e.w : e.tr && e.tr.en ? e.tr.en.w : e.gloss && /^[a-z ]+$/i.test(e.gloss) ? e.gloss : "";
  if (!w) return null;
  const def = String(e.gloss || "").split(";")[0].slice(0, 90),
    lead = ctx.ui === "vi" && e.vi ? `${w}.${vi(ctx, `“${w}” nghĩa là “${e.vi}”.`)}` : def && e.lang === "en" ? `"${w}" means ${def}.` : `${w}.`,
    ex = e.ex && e.exlang !== "vi" ? `For example: ${e.ex} ` : "";
  return { reply: `${lead} ${ex}Can you say a sentence with "${w}"?`, mood: "happy", intent: "kb-word" };
}
export function grammarReply(g, ctx) {
  return { reply: `${g.en}${vi(ctx, g.vi)} Can you make a sentence?`, mood: "happy", intent: "kb-grammar" };
}
export function tipReply(tips, ctx, rnd = Math.random) {
  const t = pick(tips, rnd);
  return { reply: `You can say: ${t[0]}${vi(ctx, t[1])} Try it now!`, mood: "happy", intent: "kb-tip" };
}
export function topicReply(t, words, ctx) {
  const parts = words.map((w) => `${w[0]}.${vi(ctx, w[2] + ".")}`).join(" ");
  return { reply: (ctx.ui === "vi" ? `{vi}Ba từ về “${t.title.vi}” nè.{/vi} ` : `Here are three words about ${t.title.en}. `) + parts + " Can you say them after me?", mood: "excited", intent: "kb-topic" };
}
/* ---- bọc api ---- */
/* base: { post, postStream }. deps: { topics(): Promise<[{id,title,words:{en:[[w,pos,vi,ex]...]}}]>, grammar(): Promise<[{k,en,vi}]>, scene(): sit hiện tại (cụm hữu ích), word(q): Promise<entry|null>, scenes(): Promise<[sit]>, storage, rnd }.
   Chỉ tiếng Anh (lang "en") mới dùng 1-3; câu hỏi hay gặp dùng cho mọi ngôn ngữ. Lỗi gì cũng lùi về AI. */
export function withKb(base, deps) {
  const rnd = deps.rnd || Math.random, st = deps.storage;
  const done = (onDelta, onMood, r, extra) => (onMood && onMood(r.mood), onDelta(r.reply), { reply: r.reply, mood: r.mood, done: false, fast: true, intent: r.intent, ...extra });
  return {
    ...base,
    async postStream(path, body, onDelta, onMood) {
      if (path !== "turn" || !body || !body.userText) return base.postStream(path, body, onDelta, onMood);
      const ctx = { ui: body.ui, lang: body.lang || "en", level: body.level, sit: body.scenarioId }, said = body.userText;
      let asked = false;   // đã gọi AI thật chưa: lỗi từ chính lần gọi đó (login / hết giờ / quá tải) phải ném ra, KHÔNG gọi AI lần hai (nhân đôi hạn mức)
      try {
        if (ctx.lang === "en") {
          const w = wordAsked(said);
          if (w) { const e = await deps.word(w), r = e && wordReply(e, ctx); if (r) return done(onDelta, onMood, r); }
          const ta = topicAsked(said, await deps.topics(), rnd);
          if (ta && ta.topic) { const ws = shuffle(ta.topic.words.en, rnd).slice(0, 3); return done(onDelta, onMood, topicReply(ta.topic, ws, ctx)); }
          const ga = grammarAsked(said, await deps.grammar());
          if (ga) return done(onDelta, onMood, grammarReply(ga, ctx));
          const tp = deps.scene && tipAsked(said, deps.scene());
          if (tp) return done(onDelta, onMood, tipReply(tp, ctx, rnd));
          const sa = sceneAsked(said, await deps.scenes());
          if (sa && sa.list) {
            const l = shuffle(await deps.scenes(), rnd).slice(0, 3).map((x) => x.te).join(", ");
            return done(onDelta, onMood, { reply: `I have many situations, for example: ${l}. Which one would you like?${vi(ctx, "Bạn muốn luyện tình huống nào?")}`, mood: "excited", intent: "kb-scenes" });
          }
          if (sa && sa.scene && sa.scene.id !== body.scenarioId) return done(onDelta, onMood, { reply: `Sure! Let's practise "${sa.scene.te}".${vi(ctx, `Mình luyện “${sa.scene.t}” nhé.`)}`, mood: "excited", intent: "kb-scene" }, { switch: sa.scene.id });
        }
        const key = faqKey(said, ctx), hit = key && faqGet(key, st, rnd);
        if (hit) return done(onDelta, onMood, { ...hit, intent: "kb-faq" });
        asked = true;
        const r = await base.postStream(path, body, onDelta, onMood);
        if (key && r && !r.fast && r.reply && !r.switch && !r.done && !r.filtered && !r.heard && !PERSONA.test(r.reply)) faqPut(key, String(r.reply), r.mood, st);
        return r;
      } catch (e) {
        if (asked) throw e;
        return base.postStream(path, body, onDelta, onMood);   // lỗi ở bước tra kho cục bộ (không phải ở AI): lùi về AI
      }
    },
  };
}
