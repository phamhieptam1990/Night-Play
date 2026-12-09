"use strict";
/* Test logic thuần của bộ thẻ tự tạo (CSV/TSV, trùng, xuất, kho thẻ, đồng bộ): node scripts/ngoaingu/test-review-decks.js */
const fs = require("fs"), os = require("os"), path = require("path"), assert = require("assert");
const J = path.join(__dirname, "../../landing/ngoaingu/js");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ngdeck-"));
fs.mkdirSync(path.join(tmp, "vocab")); fs.mkdirSync(path.join(tmp, "retention"));
fs.writeFileSync(path.join(tmp, "package.json"), '{"type":"module"}');
for (const f of ["deck-csv", "deck-store", "notebook", "srs"]) fs.copyFileSync(`${J}/vocab/${f}.js`, `${tmp}/vocab/${f}.js`);
for (const f of ["due", "sync-merge"]) fs.copyFileSync(`${J}/retention/${f}.js`, `${tmp}/retention/${f}.js`);
const mem = {};
global.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => (mem[k] = String(v)), removeItem: (k) => delete mem[k] };
(async () => {
  const C = await import(path.join(tmp, "vocab/deck-csv.js"));
  const S = await import(path.join(tmp, "vocab/deck-store.js"));
  const NB = await import(path.join(tmp, "vocab/notebook.js"));
  const M = await import(path.join(tmp, "retention/sync-merge.js"));
  // TSV từ Excel + tiêu đề
  let r = C.parseCards("front\tback\texample\tnote\napple\tquả táo\tI eat an apple.\tfruit\npear\tquả lê\n");
  assert.ok(r.header); assert.strictEqual(r.cards.length, 2); assert.strictEqual(r.cards[1].ex, "");
  // 2 cột không tiêu đề, CRLF, hàng trống, dòng lỗi
  r = C.parseCards("a\tb\r\n\r\nc\t\r\n\td\r\nonly\r\n");
  assert.deepStrictEqual(r.cards.map((c) => c.front), ["a"]);
  assert.deepStrictEqual(r.errors.map((e) => e.reason), ["empty-back", "empty-front", "one-col"]);
  assert.deepStrictEqual(r.errors.map((e) => e.line), [3, 4, 5]);
  // CSV: dấu phẩy, ngoặc kép, "" thoát, xuống dòng trong ô, BOM, tiếng Nhật/Hàn
  r = C.parseCards('﻿"a, b","he said ""hi""","line1\nline2",ok\n猫,ねこ,"私は猫が好きです。",\n고양이,cat\n');
  assert.strictEqual(r.cards[0].front, "a, b"); assert.strictEqual(r.cards[0].back, 'he said "hi"'); assert.strictEqual(r.cards[0].ex, "line1\nline2");
  assert.strictEqual(r.cards[1].front, "猫"); assert.strictEqual(r.cards[1].ex, "私は猫が好きです。"); assert.strictEqual(r.cards[2].front, "고양이");
  // dấu chấm phẩy (Excel VN) + tiêu đề tiếng Việt, cột đảo thứ tự
  r = C.parseCards("nghĩa;từ\nquả táo;apple\n");
  assert.strictEqual(r.cards[0].front, "apple"); assert.strictEqual(r.cards[0].back, "quả táo");
  // quá dài
  assert.strictEqual(C.parseCards("a\t" + "x".repeat(400)).errors[0].reason, "too-long");
  // loại trùng (không phân biệt hoa thường/khoảng trắng)
  const d = C.dedupe([{ front: "Apple" }, { front: " apple " }, { front: "pear" }, { front: "fig" }], new Set(["pear"]));
  assert.strictEqual(d.fresh.length, 2); assert.strictEqual(d.dupFile.length, 1); assert.strictEqual(d.dupHave.length, 1);
  // xuất → nhập lại giống hệt
  const rows = [{ front: "a, b", back: 'q"q', ex: "l1\nl2", note: "" }, { front: "猫", back: "ねこ", ex: "私は猫。", note: "n" }, { front: " sp", back: "x", ex: "", note: "" }];
  const csv = C.toCsv(rows);
  assert.ok(csv.startsWith("﻿front,back,example,note\r\n")); assert.ok(csv.includes('"a, b","q""q","l1\nl2",'));
  const back = C.parseCards(csv);
  assert.deepStrictEqual(back.cards.map(({ front, back, ex, note }) => ({ front, back, ex, note })), rows.map((x) => ({ ...x, front: x.front.trim() })));
  assert.strictEqual(Buffer.from(csv, "utf8").slice(0, 3).toString("hex"), "efbbbf");
  // kho thẻ: tạo bộ, thêm, trùng, import, sửa (giữ SRS), xoá bộ có bia mộ
  const dk = S.createDeck("Từ vựng ngày 1", "ja");
  assert.ok(S.addCard({ lang: "ja", front: "猫", back: "con mèo", deck: dk.id }).ok);
  assert.ok(S.addCard({ lang: "ja", front: "猫", back: "x" }).dup); assert.ok(S.addCard({ lang: "ja", front: "", back: "x" }).bad);
  const imp = S.importCards(dk.id, "ja", [{ front: "犬", back: "chó", ex: "犬がいる", note: "n" }, { front: "猫", back: "dup" }]);
  assert.deepStrictEqual([imp.added, imp.skipped], [1, 1]);
  NB.grade({ lang: "ja", w: "犬" }, true); const ivl = NB.get("ja|犬").ivl; assert.ok(ivl > 0);
  assert.ok(S.updateCard("ja|犬", { front: "いぬ", back: "chó con", ex: "", note: "" }).ok);
  assert.strictEqual(NB.get("ja|いぬ").ivl, ivl); assert.strictEqual(NB.get("ja|犬"), null);
  assert.strictEqual(S.deckCards(dk.id).length, 2);
  const old = JSON.parse(mem["ng-notebook"]).length;
  S.deleteDeck(dk.id);
  assert.strictEqual(S.deckCards(dk.id).length, 0); assert.strictEqual(S.listDecks().length, 0);
  assert.ok(JSON.parse(mem["ng-notebook-del"]).some((x) => x.id === "deck:" + dk.id)); assert.ok(old === 2);
  // đồng bộ: bia mộ bộ thẻ chặn bộ cũ từ máy khác, bộ mới thắng bia mộ cũ
  const now = Date.now(), tomb = [{ id: "deck:x1", t: now - 1000 }], mergeLoc = { "ng-notebook-del": JSON.stringify(tomb) };
  let m = M.mergeAll(mergeLoc, { "ng-decks": JSON.stringify([{ id: "x1", name: "A", t: now - 5000 }, { id: "x2", name: "B", t: now - 5000 }]) });
  assert.deepStrictEqual(JSON.parse(m["ng-decks"]).map((x) => x.id), ["x2"]);
  m = M.mergeAll({ "ng-decks": JSON.stringify([{ id: "x1", name: "A", t: now }]), ...mergeLoc }, {});
  assert.strictEqual(JSON.parse(m["ng-decks"]).length, 1);
  assert.ok(require("../../server/ng-sync.js").pure.clean({ "ng-decks": "[]" })["ng-decks"]);
  // trần dung lượng: thẻ tự tạo nhỏ gọn, import cắt khi đầy
  const big = Array.from({ length: 2000 }, (_, i) => ({ front: "w" + i, back: "nghĩa dài " + "x".repeat(150), ex: "e".repeat(150) }));
  const d2 = S.createDeck("Lớn", "en"), res = S.importCards(d2.id, "en", big);
  assert.ok(res.truncated > 0 && res.added > 100); assert.ok(NB.bytes() <= S.CAP);
  let full = false; for (let i = 0; i < 20 && !full; i++) full = !!S.addCard({ lang: "en", front: "z" + i, back: "y".repeat(300) }).full;
  assert.ok(full); assert.ok(NB.bytes() <= S.CAP);
  // tương thích ngược: sổ cũ không có trường mới vẫn xuất/đọc được
  mem["ng-notebook"] = JSON.stringify([{ id: "en|cat", lang: "en", w: "cat", vi: "mèo", gloss: "cat", box: 1 }]);
  assert.deepStrictEqual(S.exportRows(""), [{ front: "cat", back: "mèo", ex: "", note: "" }]);
  console.log("✓ test bộ thẻ tự tạo đạt");
})().catch((e) => { console.error(e); process.exit(1); });
