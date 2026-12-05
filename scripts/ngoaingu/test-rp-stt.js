"use strict";
/* Test ngôn ngữ nhận dạng giọng nói theo ngữ cảnh (rp-stt-lang.js, hàm thuần): node scripts/ngoaingu/test-rp-stt.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rps-"));
fs.copyFileSync(path.join(__dirname, "../../landing/ngoaingu/js/rp/rp-stt-lang.js"), path.join(dir, "rp-stt-lang.mjs"));
let ok = 0;
const t = (n, fn) => (fn(), ok++);
import(path.join(dir, "rp-stt-lang.mjs")).then(({ expectLang: E }) => {
  const A2 = (last, o = {}) => E({ ui: "vi", level: "A2", last, ...o });
  t("giao diện EN: luôn tiếng Anh", () => assert.strictEqual(E({ ui: "en", level: "A2", last: "Chào bạn! Bạn muốn gì?" }), "en"));
  t("chưa có câu nào: tiếng Anh", () => assert.strictEqual(A2(""), "en"));
  t("A2: AI kết bằng câu Anh để bắt chước → en", () => assert.strictEqual(A2("Tuyệt vời! Bạn thử nói nhé. Can I have a coffee, please?"), "en"));
  t("A2: câu Anh trong ngoặc kép sau dấu hai chấm → en", () => assert.strictEqual(A2('Bạn thử nói nhé: "Can I have a coffee, please?"'), "en"));
  t("A2: AI hỏi bằng tiếng Việt → vi", () => assert.strictEqual(A2("Tuyệt! Bạn muốn luyện tình huống nào?"), "vi"));
  t("A1: menu mở đầu tiếng Việt → vi", () => assert.strictEqual(E({ ui: "vi", level: "A1", last: "Hi, I'm Buddy! Chào bạn! Bạn muốn làm gì nào? Một, trò chuyện. Hai, luyện một tình huống. Ba, học từ mới." }), "vi"));
  t("B1/B2: AI nói tiếng Việt vẫn nhận dạng tiếng Anh (người khá phải luyện nói Anh)", () => { assert.strictEqual(E({ ui: "vi", level: "B1", last: "Itinerary là lịch trình. Bạn có đang chuẩn bị chuyến đi nào không?" }), "en"); assert.strictEqual(E({ ui: "vi", level: "B2", last: "Chào bạn!" }), "en"); });
  t("B2: câu Anh → en", () => assert.strictEqual(E({ ui: "vi", level: "B2", last: "Would you like rice or potatoes?" }), "en"));
  t("người học ép VI/EN thì theo ép", () => { assert.strictEqual(A2("Can I have a coffee?", { override: "vi" }), "vi"); assert.strictEqual(A2("Bạn muốn gì?", { override: "en" }), "en"); });
  t("override lạ bị bỏ qua", () => assert.strictEqual(A2("Bạn muốn gì?", { override: "fr" }), "vi"));
  console.log("✓ " + ok + " ca đạt");
}).catch((e) => (console.log("✗", e.message), process.exit(1)));
