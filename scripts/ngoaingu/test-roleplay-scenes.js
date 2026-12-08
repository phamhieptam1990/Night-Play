"use strict";
/* Ca thử bối cảnh dựng từ KHO TÌNH HUỐNG, trình độ tự đoán, lựa chọn đánh số/switch. Gọi từ test-roleplay.js: await require("./test-roleplay-scenes")(t) */
const fs = require("fs");
const path = require("path");
const install = require("../../server/roleplay");
const S = require("../../server/roleplay-scenes");
const P = require("../../server/roleplay-prompts");
const V = require("../../server/roleplay-check");
const F = require("../../server/roleplay-filter");
const kho = require("../../landing/ngoaingu/data/situations/en.json").list;
const groups = require("../../landing/ngoaingu/data/roleplay/groups.json");

function mk(llm, env) {
  const routes = [], cnt = new Map();
  const out = (status, body, type) => ({ status, body, type });
  const limited = async (k, max) => ((cnt.set(k, (cnt.get(k) || 0) + 1), cnt.get(k) > max));
  install({ route: (m, re, fn) => routes.push({ m, re, fn }), out, limited, env: (k, d) => (env && env[k] !== undefined ? env[k] : k === "ANTHROPIC_API_KEY" ? "x" : d), ipHash: (x) => x }, { llm, log: () => {} });
  let n = 0;
  return (p, body, m) => routes.find((r) => r.re.test(p) && (!m || r.m === m)).fn({ body, ip: "s" + ++n, headers: {} });
}
const ok = (o) => ({ obj: Object.assign({ reply: "Nice! What else?", tip_better: "", tip_why_vi: "", done: false, switch: "" }, o), usage: {} });

module.exports = async function (t) {
  t("kho có 50 tình huống", kho.length === 50);
  /* mọi id của kho: dựng bối cảnh + prompt không lỗi, câu mở/dự phòng qua bộ lọc đầu ra, có nhóm linh vật */
  let bad = [];
  for (const s of kho) {
    for (const lv of ["A1", "A2", "B1", "B2"]) {
      const sc = S.get(s.id, lv);
      const sys = JSON.stringify(P.turnSystem(sc, lv)) + JSON.stringify(P.reportSystem(sc, lv));
      if (!sc || !sc.goals.length || sc.goals.length > 3 || !/<scene>/.test(sys) || /undefined/.test(sys)) bad.push(s.id + lv);
      if (!F.checkOutput(sc.opener, "en").ok || !F.checkOutput(sc.fallbackLine, "en").ok) bad.push("filter:" + s.id);
    }
    if (!(groups.byId[s.id] || groups.byTopic[s.ic]) || !groups.variants.includes(groups.byId[s.id] || groups.byTopic[s.ic])) bad.push("group:" + s.id);
  }
  t("dựng prompt + opener + nhóm cho cả 50 id × 4 mức", !bad.length, bad.slice(0, 5).join());
  t("mọi biến thể có SVG linh vật + nền", [...groups.variants, "buddy"].every((v) => fs.existsSync(path.join(__dirname, "../../landing/ngoaingu/assets/rp", v + ".svg")) && fs.existsSync(path.join(__dirname, "../../landing/ngoaingu/assets/rp/bg-" + v + ".svg"))));
  t("id lạ/prototype bị null", !S.get("khong-co", "A2") && !S.get("constructor", "A2") && !S.get("__proto__", "A2") && !S.has("toString"));

  let seen;
  const call = mk(async (a) => ((seen = a), ok()));
  for (const id of ["coffee", "interview", "free-chat"]) {
    const r = await call("/api/roleplay/turn", { scenarioId: id, lang: "en", level: "A2", history: [] });
    t("opener " + id, r.status === 200 && r.body.reply && !("choices" in r.body), JSON.stringify(r.body));
  }
  let r = await call("/api/roleplay/turn", { scenarioId: "free-chat", lang: "en", history: [] });
  t("free-chat mở lời tự nhiên (chào + xã giao, KHÔNG đọc thực đơn đánh số)", /Bubi/.test(r.body.reply) && !/One, .*Two, /.test(r.body.reply) && /\?/.test(r.body.reply) && F.checkOutput(r.body.reply, "en").ok, r.body.reply);
  r = await call("/api/roleplay/turn", { scenarioId: "khong-co", lang: "en", userText: "hi" });
  t("id lạ 400", r.status === 400);
  r = await call("/api/roleplay/turn", { scenarioId: "free-chat", lang: "en", level: "B2", userText: "I want to practise an interview", history: [] });
  const sys = JSON.stringify(seen.system);
  t("free-chat vào LLM, prompt có tự điều chỉnh + danh mục + gợi ý B2", r.status === 200 && /ADAPT TO THE LEARNER/.test(sys) && /interview: A job interview/.test(sys) && /CEFR B2/.test(sys) && /Never mention CEFR/.test(sys));
  await call("/api/roleplay/turn", { scenarioId: "coffee", lang: "en", level: "constructor", userText: "hello" });
  t("level lạ -> A2", /CEFR A2/.test(JSON.stringify(seen.system)));
  t("prompt có mô tả an toàn cho cảnh người lớn", /adult-style/.test(sys) && /made-up/.test(sys));
  r = await call("/api/roleplay/status", {}, "GET");
  t("status báo có AI", r.status === 200 && r.body.ai === true);
  r = await mk(null, { ANTHROPIC_API_KEY: "" })("/api/roleplay/status", {}, "GET");
  t("status báo không có AI", r.body.ai === false);

  /* lựa chọn đánh số / switch qua validator */
  const v = (o) => V.validateTurn({ reply: "Hello!", tip_better: "", tip_why_vi: "", done: false, ...o }, { userText: "x", turns: 1, maxTurns: 8 });
  t("schema không còn choices", !("choices" in P.TURN_SCHEMA.properties) && !P.TURN_SCHEMA.required.includes("choices") && !("choices" in v({ choices: ["x"] }).value));
  /* lựa chọn đánh số nằm trong reply: không bị coi là số điện thoại; câu trả lời bằng số qua lọc đầu vào */
  for (const rep of ["Hi! What would you like to do? One, chat about anything. Two, practise a situation. Three, learn new words.", "Pick one: 1. ordering food 2. asking the way 3. a new friend. What number?", "One, a coffee. Two, a tea. Three, a juice. Four, water.", "1. Chat 2. Play 3. Learn"]) {
    const o = v({ reply: rep });
    t("reply đánh số qua bộ lọc ra: " + rep.slice(0, 30), o.ok && o.value.reply === rep, JSON.stringify(o));
  }
  for (const say of ["two", "2", "Two please", "number 3", "option one", "hai", "một", "số ba", "1", "to", "for"]) t("người học nói '" + say + "' qua lọc vào", F.checkInput(say).ok, JSON.stringify(F.checkInput(say)));
  const vu = (o, userText) => V.validateTurn({ reply: "Hello!", tip_better: "", tip_why_vi: "", done: false, ...o }, { userText, turns: 1, maxTurns: 8 });
  t("switch id kho được nhận khi người học muốn luyện", vu({ switch: "interview" }, "Let's practise a job interview").value.switch === "interview");
  t("switch được nhận khi người học đồng ý lời mời", vu({ switch: "dayoff" }, "Yes, sure").value.switch === "dayoff");
  t("switch BỊ BỎ khi người học chỉ nhắc chủ đề (lỗi: nhắc 'boss' là nhảy cảnh)", vu({ switch: "meeting" }, "I work as a designer, but my boss is very strict").value.switch === "" && vu({ switch: "dayoff" }, "What should I say to ask for a day off?").value.switch === "");
  t("switch id lạ / free-chat / không phải chuỗi bị bỏ", v({ switch: "hack" }).value.switch === "" && v({ switch: "free-chat" }).value.switch === "" && v({ switch: 5 }).value.switch === "");
  r = await mk(async () => ok({ switch: "interview" }))("/api/roleplay/turn", { scenarioId: "free-chat", lang: "en", userText: "I want to practise interviews", history: [{ r: "a", t: "Hi!" }] });
  t("turn trả switch", r.body.switch === "interview", JSON.stringify(r.body));
  r = await mk(async () => ok({ switch: "interview" }))("/api/roleplay/turn", { scenarioId: "free-chat", lang: "en", userText: "yes, let us do it", stream: true, history: [{ r: "a", t: "Hi!" }] });
  t("SSE done mang switch", /event: done[\s\S]*"switch":"interview"/.test(r.body), r.body);
  t("schema lượt có switch; prompt dặn đánh số bằng chữ + hiểu trả lời bằng số", P.TURN_SCHEMA.required.includes("switch") && /One, chat about anything/.test(sys) && /to\/too/.test(sys));

  /* báo cáo có level */
  const rep = { scores: { vocab: 70, grammar: 60, fluency: 50 }, mistakes: [], newWords: [], betterVersion: "I would like a latte.", summary_vi: "Bạn làm tốt!" };
  const rv = (lv) => V.validateReport({ ...rep, level: lv }, { learner: ["i want latte"] }).value.level;
  t("report level hợp lệ A1/A2/B1/B2 + chuẩn hoá chữ thường", rv("A1") === "A1" && rv("b1") === "B1" && rv(" B2 ") === "B2");
  t("report level lạ -> null", rv("C2") === null && rv("expert") === null && rv(undefined) === null && rv(3) === null);
  t("schema báo cáo có level enum", P.REPORT_SCHEMA.required.includes("level") && P.REPORT_SCHEMA.properties.level.enum.join() === "A1,A2,B1,B2");
  const rr = await mk(async () => ({ obj: { ...rep, level: "B1" }, usage: {} }))("/api/roleplay/report", { scenarioId: "interview", lang: "en", history: [{ r: "a", t: "Hi" }, { r: "b", t: "I want latte" }] });
  t("/report trả level", rr.status === 200 && rr.body.level === "B1", JSON.stringify(rr));
  const sw = await mk(async () => ok())("/api/roleplay/turn", { scenarioId: "coffee", lang: "en", switched: true, history: [] });
  t("switched không tính phiên", sw.status === 200);

  /* chế độ cơ bản (rp-local.js, ESM chạy ở trình duyệt): sao chép sang thư mục tạm có "type":"module" để thử trong node */
  const os = require("os");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rp-esm-"));
  fs.cpSync(path.join(__dirname, "../../landing/ngoaingu/js"), path.join(tmp, "js"), { recursive: true });
  fs.writeFileSync(path.join(tmp, "package.json"), '{"type":"module"}');
  const L = await import(path.join(tmp, "js/rp/rp-local.js"));
  const NOT_KID = "immigration bank rent exchange interview complaint noise support lostbag warranty doctor dentist appointment pharmacy meeting dayoff hotelbook checkout roomproblem sim".split(" ");
  let badPick = 0;
  for (let i = 0; i < 200; i++) {
    const s = L.pickScript(kho, Math.random);
    if (NOT_KID.includes(s.id) || s.d[0][0] !== "A" || s.lv !== "A1") badPick++;
  }
  t("pickScript: luôn hợp trẻ, A mở đầu, ưu tiên A1", badPick === 0, "sai " + badPick);
  const coffee = kho.find((x) => x.id === "coffee");
  const loc = L.createLocal(coffee, "Câu mẫu");
  const got = [];
  const run = (userText, turn) => loc.api.postStream("turn", { userText, turn }, (d) => got.push(d));
  const r0 = await run(undefined, 0);
  t("local: mở lời bằng câu A đầu của kho", r0.reply === coffee.d[0][1] && !r0.done, r0.reply);
  const r1 = await run(coffee.d[1][1], 1);
  t("local: câu khớp mẫu -> đáp câu kế, không câu đệm, không tip", r1.reply === coffee.d[2][1] && !r1.tip, JSON.stringify(r1));
  const r2 = await run("thank you very much", 2);
  t("local: câu lệch có đệm theo từ khoá + gợi ý câu mẫu, vẫn đáp câu kế", /^You're welcome! /.test(r2.reply) && r2.tip && r2.tip.better === coffee.d.filter((x) => x[0] === "B")[1][1], JSON.stringify(r2));
  let last = r2, k = 2;
  while (!last.done && k < 12) last = await run("okay", ++k);
  t("local: kết thúc đúng lúc hết kịch bản và có điểm trung bình", last.done && loc.avg() >= 0 && loc.avg() <= 100, k + "");
  t("filler theo từ khoá", L.filler("Sorry!", 0) === "No problem! " && L.filler("Please help", 0) === "Sure! " && L.filler("how much?", 0) === "Good question! " && L.filler("blah", 1) === "I see. ");
  const walk = L.createLocal(kho.find((x) => x.id === "walk"), "x");
  const w0 = await walk.api.postStream("turn", { turn: 0 }, () => {});
  t("local: tình huống người học nói trước -> mở lời chung rồi đáp A đầu", /How can I help/.test(w0.reply) && (await walk.api.postStream("turn", { userText: "Excuse me, how do I get to the museum?", turn: 1 }, () => {})).reply === kho.find((x) => x.id === "walk").d[1][1]);
  fs.rmSync(tmp, { recursive: true, force: true });
};
