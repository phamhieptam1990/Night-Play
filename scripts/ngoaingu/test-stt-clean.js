"use strict";
/* Test làm sạch chữ Whisper (landing/ngoaingu/js/stt/clean.js) bằng Node: node scripts/ngoaingu/test-stt-clean.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "stc-"));
fs.copyFileSync(path.join(__dirname, "../../landing/ngoaingu/js/stt/clean.js"), path.join(dir, "clean.mjs"));
(async () => {
  const { clean } = await import(path.join(dir, "clean.mjs"));
  let ok = 0;
  const t = (n, a, b) => (assert.strictEqual(clean(a).replace(/[.,]$/, ""), b, n), ok++);
  t("lặp hàng trăm lần 'no, ' → 'But no'", "But " + "no, ".repeat(300) + "no", "But no");
  t("bỏ thẻ tiếng ồn", "Hôm nay mình đi supermarket (laughs) [Music]", "Hôm nay mình đi supermarket");
  t("go, go, go → go", "I want to go, go, go home", "I want to go home");
  t("yes ×5 → yes", "yes yes yes yes yes", "yes");
  t("lặp tự nhiên 2 lần: giữ nguyên", "I said no, no thank you", "I said no, no thank you");
  t("lặp cả câu", "Thank you. Thank you. Thank you. Thank you.", "Thank you");
  t("'so so good' giữ nguyên", "So so good", "So so good");
  t("chữ trống", "", "");
  assert.strictEqual(clean("no, ".repeat(400) + "no"), "no"); ok++;
  assert.strictEqual(clean("a b c d e f g h i j k l m".split(" ").concat("a b".repeat(0)).join(" ")), "a b c d e f g h i j k l m"); ok++;   // câu dài nhiều từ khác nhau không bị coi là ảo giác
  console.log("✓ tất cả đạt (" + ok + " kiểm)");
})().catch((e) => { console.log("✗", e.message); process.exit(1); });
