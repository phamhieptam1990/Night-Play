/* So khớp cụm mustUse Nhật/Hàn/Anh trong chế độ bài học (rp-lesson.js said / track). Chạy: node scripts/ngoaingu/test-rp-lesson-match.js */
(async () => {
  const { said, track, levelCode } = await import("../../landing/ngoaingu/js/rp/rp-lesson.js");
  const fs = require("fs"), path = require("path");
  let bad = 0;
  const is = (name, text, phrase, want = true) => {
    const got = said(text, phrase);
    if (got !== want) bad++;
    console.log((got === want ? "  ✓ " : "  ✗ ") + name + (got === want ? "" : " (được " + got + ")"));
  };
  is("Nhật: 私は学生です → わたしは", "私は学生です", "わたしは");
  is("Nhật: 私は学生です → です", "私は学生です", "です");
  is("Nhật: 私は学生です → がくせい", "私は学生です。", "がくせい");
  is("Nhật: ７時に起きます → おきます", "７時に起きます", "おきます");
  is("Nhật: 起きました ~ おきます (gốc ます)", "六時におきました", "おきます");
  is("Nhật: 何歳ですか → なんさい", "何歳ですか？", "なんさい");
  is("Nhật: 何時 → なんじ", "今、何時ですか", "なんじ");
  is("Nhật: katakana → hiragana", "コンニチハ", "こんにちは");
  is("Nhật: 食べます → たべます", "パンを食べます", "たべます");
  is("Nhật: không khớp thì sai", "ありがとう", "おきます", false);
  is("Hàn: 저는 학생 이에요 → 학생이에요", "저는 학생 이에요", "학생이에요");
  is("Hàn: bỏ dấu câu", "안녕하세요!", "안녕하세요");
  is("Hàn: 몇 살 ~ 몇살", "몇살이에요?", "몇 살");
  is("Anh vẫn theo ranh giới từ", "What's that?", "at", false);
  is("Anh: không phân biệt hoa/thường", "MY NAME IS Bo", "My name is");
  const t = track({ mustUse: ["わたしは", "です", "おきます"] });
  const got = t.add("私は学生です").concat(t.add("７時に起きます"));
  if (got.join() !== "わたしは,です,おきます") (bad++, console.log("  ✗ track: " + got));
  else console.log("  ✓ track tích đủ 3 cụm qua 2 lượt");
  /* mọi cụm mustUse của khoá ja/ko phải tự khớp chính nó */
  for (const lang of ["ja", "ko"]) {
    const dir = path.join(__dirname, "../../landing/ngoaingu/data/course", lang);
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")))
      for (const u of JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")).units)
        for (const l of u.lessons) for (const p of l.mustUse || []) if (!said(p, p)) (bad++, console.log("  ✗ tự khớp " + p));
  }
  const lc = (a, w) => { const g = levelCode(...a); if (g !== w) bad++; console.log((g === w ? "  ✓ " : "  ✗ ") + "levelCode " + a.join(",") + " → " + g); };
  lc(["en", "b2", 3], "B2"); lc(["en", "ielts", 5], "IELTS"); lc(["en", "toeic", 2], "TOEIC");
  lc(["ja", "jlpt", 2], "N5"); lc(["ja", "jlpt", 5], "N4"); lc(["ja", "jlpt", 8], "N3");
  lc(["ko", "topik", 3], "TOPIK1"); lc(["ko", "topik", 8], "TOPIK2");
  console.log(bad ? bad + " lỗi" : "✓ tất cả đạt");
  process.exit(bad ? 1 : 0);
})();
