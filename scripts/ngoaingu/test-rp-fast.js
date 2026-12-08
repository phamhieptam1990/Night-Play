"use strict";
/* Test ĐƯỜNG NHANH (landing/ngoaingu/js/rp/rp-fast.js): nói đúng câu kịch bản thì trả lời ngay không gọi AI; lệch thì AI lo và tắt đường nhanh. Dùng kịch bản THẬT của kho tình huống.
   Chạy: node scripts/ngoaingu/test-rp-fast.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const js = path.join(__dirname, "../../landing/ngoaingu/js/");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rpf-"));
fs.writeFileSync(path.join(dir, "package.json"), '{"type":"module"}');
fs.copyFileSync(js + "learn/scoring.js", path.join(dir, "scoring.js"));
fs.copyFileSync(js + "rp/rp-vi-sub.js", path.join(dir, "rp-vi-sub.js"));
fs.cpSync(js + "learn/lang-rules", path.join(dir, "lang-rules"), { recursive: true });
fs.writeFileSync(path.join(dir, "rp-fast.js"), fs.readFileSync(js + "rp/rp-fast.js", "utf8").replace("../learn/scoring.js", "./scoring.js"));
const sits = JSON.parse(fs.readFileSync(path.join(__dirname, "../../landing/ngoaingu/data/situations/en.json"), "utf8")).list;
const sit = sits.find((s) => s.id === "restaurant"), B = sit.d.filter((x) => x[0] === "B"), A = sit.d.filter((x) => x[0] === "A");
let ok = 0;
const t = (n, c, m) => { assert.ok(c, n + (m ? " — " + m : "")); ok++; console.log("  ✓ " + n); };
(async () => {
  const { matches, expand, withFast } = await import(path.join(dir, "rp-fast.js"));
  /* khớp / không khớp */
  t("khớp: đúng câu mẫu, bỏ dấu câu, hoa/thường", matches("table for two please", "Table for two, please.") && matches("TABLE FOR TWO, PLEASE!", "Table for two, please."));
  t("khớp: thêm mạo từ 'a'", matches("A table for two please", "Table for two, please."));
  t("khớp: viết tắt I'd = I would", matches("I would like a latte please", "I'd like a latte, please.") && matches("I'd like a latte, please", "I would like a latte, please."));
  t("KHÔNG khớp: sai số (two → four)", !matches("Table for four, please.", "Table for two, please."));
  t("KHÔNG khớp: đổi món (latte → cappuccino)", !matches("I would like a cappuccino please", "I'd like a latte, please."));
  t("KHÔNG khớp: thêm ý (dài hơn câu mẫu)", !matches("Table for two, please, and a window seat.", "Table for two, please."));
  t("KHÔNG khớp: lạc đề / rỗng", !matches("Do you have a table outside?", "Table for two, please.") && !matches("", "Table for two, please.") && !matches("hello", "Table for two, please."));
  t("expand: viết tắt + dấu câu + nháy cong", expand("I’d like it, please!") === "i would like it please");
  /* chạy qua api bọc ngoài */
  const calls = [];
  const base = { post: async () => ({ ok: 1 }), postStream: async (path, body, onDelta) => { calls.push(body.turn); onDelta("AI reply"); return { reply: "AI reply", mood: "neutral" }; } };
  const run = async (api, turn, said, extra = {}) => { const got = { d: "", mood: "" }; const r = await api.postStream("turn", { turn, userText: said, ...extra }, (x) => (got.d += x), (m) => (got.mood = m)); return { r, got }; };
  let api = withFast(sit, "en", "B1", base);
  let x = await run(api, 1, B[0][1]);
  t("lượt 1 đúng câu mẫu → trả lời NGAY bằng câu A kế tiếp, không gọi AI", x.r.fast === true && x.r.reply === A[1][1] && x.got.d === A[1][1] && calls.length === 0 && x.got.mood === "happy", JSON.stringify(x.r));
  t("api.post giữ nguyên (báo cáo cuối phiên vẫn qua base)", (await api.post("report", {})).ok === 1);
  x = await run(api, 2, B[1][1].toUpperCase().replace(/[.!?]/g, ""));
  t("lượt 2 đúng câu mẫu (hoa, bỏ dấu câu) → đường nhanh tiếp", x.r.fast === true && x.r.reply === A[2][1] && calls.length === 0);
  x = await run(api, 3, "Actually, can I change my table please?");
  t("lượt 3 lệch kịch bản → AI trả lời (gọi base)", !x.r.fast && x.got.d === "AI reply" && calls.length === 1 && calls[0] === 3);
  x = await run(api, 4, B[3][1]);
  t("sau khi lệch: TẮT hẳn đường nhanh (dù lượt sau đúng câu mẫu) → AI lo", !x.r.fast && calls.length === 2);
  /* lượt đầu đã lệch → không bao giờ bật */
  calls.length = 0; api = withFast(sit, "en", "B1", base);
  x = await run(api, 1, "Hello there, how are you?"); x = await run(api, 2, B[1][1]);
  t("lệch từ lượt 1 → không còn đường nhanh", !x.r.fast && calls.length === 2);
  /* lệch nhịp lượt (turn không khớp số lần trúng) → không dùng đường nhanh */
  calls.length = 0; api = withFast(sit, "en", "B1", base);
  x = await run(api, 2, B[0][1]);
  t("số lượt không khớp kịch bản (turn=2 mà chưa trúng lượt nào) → AI lo", !x.r.fast && calls.length === 1);
  /* người mới + giao diện Việt: kèm lời dịch {vi}; nói bằng giọng: heard = câu mẫu chuẩn */
  api = withFast(sit, "vi", "A2", base);
  x = await run(api, 1, "table for 2 please".replace("2", "two"), { voice: true });
  t("người mới + giao diện Việt: kèm {vi}lời dịch{/vi}", x.r.fast === true && x.r.reply === A[1][1] + " {vi}" + A[1][2] + "{/vi}", x.r.reply);
  t("nói bằng giọng, chữ khác câu mẫu → heard = câu mẫu chuẩn (ghi vào hộp thoại)", x.r.heard === B[0][1], JSON.stringify(x.r.heard));
  x = await run(withFast(sit, "vi", "A2", base), 1, B[0][1], { voice: true });
  t("nói đúng y câu mẫu → không có heard (không cần sửa)", x.r.fast === true && x.r.heard === undefined);
  /* hết kịch bản → done */
  const mini = { d: [["A", "Hello! Can I help you?", "Xin chào!"], ["B", "I'd like a coffee, please.", "Cho mình cà phê."], ["A", "Sure, coming right up.", "Vâng ngay đây."]] };
  x = await run(withFast(mini, "en", "B1", base), 1, "I would like a coffee please");
  t("kịch bản kết thúc ngay sau câu A này → done = true", x.r.fast === true && x.r.done === true && x.r.reply === "Sure, coming right up.");
  /* không có kịch bản / kịch bản mở đầu bằng B → không bật */
  x = await run(withFast({ id: "free" }, "en", "B1", base), 1, "hello");
  t("trò chuyện tự do (không có kịch bản) → luôn AI", !x.r.fast);
  x = await run(withFast({ d: [["B", "Hi", ""], ["A", "Hello", ""]] }, "en", "B1", base), 1, "Hi");
  t("kịch bản mở đầu bằng B (người học nói trước) → không bật", !x.r.fast);
  console.log("✓ tất cả đạt (" + ok + " kiểm)");
})().catch((e) => { console.log("✗", e.message); process.exit(1); });
