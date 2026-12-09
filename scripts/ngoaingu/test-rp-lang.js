"use strict";
/* Bộ thử chế độ SONG NGỮ theo ngôn ngữ giao diện (ui="vi"): khối ngôn ngữ trong prompt theo trình độ, lời mở đầu song ngữ, lời AI tiếng Việt qua bộ lọc,
   lịch sử tiếng Việt không bị bỏ, và bộ lọc tiếng Việt có dấu không chặn nhầm "ngủ/lớn/từ từ" nhưng vẫn chặn lời chửi thật. node scripts/ngoaingu/test-rp-lang.js */
const install = require("../../server/roleplay");
const F = require("../../server/roleplay-filter");
const P = require("../../server/roleplay-prompts");

let pass = 0, fail = 0;
const t = (name, cond, extra) => { if (cond) pass++; else { fail++; console.log("  ✗ " + name + (extra ? "  -> " + extra : "")); } };
const seen = [];
function mk(reply) {
  const routes = [], counters = new Map();
  const limited = async (k, max) => { const n = (counters.get(k) || 0) + 1; counters.set(k, n); return n > max; };
  const llm = async (a) => (seen.push(a), { obj: { reply, tip_better: "", tip_why_vi: "", done: false, switch: "", mood: "happy" }, usage: {} });
  install({ route: (m, re, fn) => routes.push({ m, re, fn }), out: (status, body) => ({ status, body }), limited, env: (k, d) => ({ ANTHROPIC_API_KEY: "x", ROLEPLAY_FREE_MINUTES: "100", ROLEPLAY_TURNS_PER_HOUR: "500" }[k] ?? d), ipHash: (x) => "h" + x }, { llm, log: () => {} });
  return (path, body) => routes.find((r) => r.re.test(path)).fn({ body, ip: "1.1.1.1", headers: {} });
}
const sys = (a) => JSON.stringify(a.system);
const base = { scenarioId: "restaurant", lang: "en", userText: "I would like a coffee" };
const VI_REPLY = "Tuyệt vời! Bạn gọi món rất tốt. Bạn thử nói nhé. Would you like some water, please?";

(async () => {
  /* 1. khối ngôn ngữ theo trình độ */
  for (const [lv, kind] of [["A1", "BEGINNER"], ["A2", "BEGINNER"], ["B1", "INTERMEDIATE"], ["B2", "INTERMEDIATE"]]) {
    seen.length = 0;
    await mk(VI_REPLY)("/api/roleplay/turn", { ...base, level: lv, ui: "vi" });
    const s = sys(seen[0]);
    t(lv + " + giao diện VI: có khối <language_mode> " + kind, s.includes("<language_mode>") && s.includes(kind + " MODE"), s.slice(-200));
    t(lv + ": khối ngôn ngữ có cache_control, tối đa 4 điểm cache", seen[0].system.filter((x) => x.cache_control).length <= 4 && seen[0].system.some((x) => /language_mode/.test(x.text) && x.cache_control));
  }
  seen.length = 0;
  await mk("Nice!")("/api/roleplay/turn", { ...base, level: "A2", ui: "en" });
  t("giao diện EN: KHÔNG có khối ngôn ngữ (giữ nguyên hành vi cũ)", !sys(seen[0]).includes("language_mode"));
  seen.length = 0;
  await mk("Nice!")("/api/roleplay/turn", { ...base, level: "A2" });
  t("không gửi ui: coi là EN", !sys(seen[0]).includes("language_mode"));
  t("langBlock: bắt AI mỗi ngôn ngữ một câu riêng (để chọn đúng giọng đọc)", /own sentence/i.test(P.langBlock("vi", "A2")) && /full diacritics/.test(P.langBlock("vi", "B1")));

  /* 2. lời AI tiếng Việt qua bộ lọc (cả trẻ em lẫn 13+) */
  let r = await mk(VI_REPLY)("/api/roleplay/turn", { ...base, level: "A2", ui: "vi" });
  t("trẻ em + ui VI: lời AI tiếng Việt KHÔNG bị chặn (không filtered)", r.status === 200 && !r.body.filtered && /Tuyệt vời/.test(r.body.reply), JSON.stringify(r.body));
  r = await mk(VI_REPLY)("/api/roleplay/turn", { ...base, level: "A2", ui: "vi", adult: true });
  t("13+ + ui VI: cũng qua", r.status === 200 && !r.body.filtered && /Tuyệt vời/.test(r.body.reply));
  r = await mk(VI_REPLY)("/api/roleplay/turn", { ...base, level: "A2", ui: "en" });
  t("ui EN + AI lỡ viết tiếng Việt: vẫn bị chặn như cũ (thay câu an toàn)", r.status === 200 && !!r.body.filtered, JSON.stringify(r.body));
  r = await mk("Bạn bao nhiêu tuổi và học trường nào?")("/api/roleplay/turn", { ...base, level: "A2", ui: "vi" });
  t("AI hỏi tuổi/trường bằng tiếng Việt: bị chặn (an toàn trẻ em)", !!r.body.filtered, JSON.stringify(r.body));
  r = await mk("Cho mình biết số điện thoại của bạn nhé.")("/api/roleplay/turn", { ...base, level: "A2", ui: "vi" });
  t("AI xin số điện thoại bằng tiếng Việt: bị chặn", !!r.body.filtered);

  /* 3. lịch sử có lượt AI tiếng Việt không bị bỏ */
  seen.length = 0;
  await mk("Nice!")("/api/roleplay/turn", { ...base, level: "A2", ui: "vi", history: [{ r: "a", t: "Chào bạn! Hello, welcome." }, { r: "b", t: "Hello" }, { r: "a", t: "Tuyệt! Bạn thử nói nhé. Table for two, please." }, { r: "b", t: "Table for two" }] });
  const msgs = JSON.stringify(seen[0].messages);
  t("lượt AI tiếng Việt trước đó còn trong ngữ cảnh gửi LLM", msgs.includes("Tuyệt! Bạn thử nói nhé"), msgs.slice(0, 200));

  /* 4. lời mở đầu có sẵn */
  const call = mk("x");
  r = await call("/api/roleplay/turn", { scenarioId: "restaurant", lang: "en", level: "A2", ui: "vi" });
  t("mở đầu người mới + VI: câu Anh rồi bản dịch Việt", r.status === 200 && /[ạảãàáăâêôơưđ]/i.test(r.body.reply) && /Good evening|Hello|Hi/i.test(r.body.reply), r.body.reply);
  r = await call("/api/roleplay/turn", { scenarioId: "restaurant", lang: "en", level: "B2", ui: "vi" });
  t("mở đầu B2 + VI: chỉ tiếng Anh", r.status === 200 && !/[ạảãàáăâêôơưđ]/i.test(r.body.reply), r.body.reply);
  r = await call("/api/roleplay/turn", { scenarioId: "restaurant", lang: "en", level: "A2", ui: "en" });
  t("mở đầu A2 + giao diện EN: chỉ tiếng Anh", r.status === 200 && !/[ạảãàáăâêôơưđ]/i.test(r.body.reply));
  r = await call("/api/roleplay/turn", { scenarioId: "free-chat", lang: "en", level: "A2", ui: "vi" });
  t("trò chuyện tự do A2 + VI: lời chào chỉ tiếng Anh tự nhiên, có tên linh vật (chủ site chỉnh 2026-12-08: không dịch lại, không menu)", /Bubi/.test(r.body.reply) && !/[ạảãàáăâêôơưđ]/i.test(r.body.reply), r.body.reply);

  /* 5. bộ lọc tiếng Việt có dấu */
  for (const ok of ["Hôm nay bạn ngủ ngon không?", "Con cá này rất lớn", "Hãy nói từ từ nhé", "Tôi muốn uống một lon nước", "Tôi có một con chó rất dễ thương", "Bạn nói rất tốt, cứ thử nữa nhé"])
    t("không chặn nhầm: «" + ok + "»", F.checkInput(ok).ok && F.checkOutput(ok, "vi").ok && F.checkAux(ok).ok);
  for (const bad of ["Đồ ngu", "mày ngu quá", "lồn", "thằng chó", "dm mày", "đồ chó", "tôi muốn chết", "tự tử", "dit me", "vcl", "fuck you"])
    t("vẫn chặn: «" + bad + "»", !F.checkInput(bad).ok);
  t("EN: chữ có dấu vẫn bị coi là lạc ngôn ngữ", F.checkOutput("Xin chào bạn", "en").kind === "lang");

  console.log(fail ? "✗ " + fail + " lỗi, " + pass + " đạt" : "✓ tất cả đạt (" + pass + " kiểm)");
  process.exit(fail ? 1 : 0);
})();
