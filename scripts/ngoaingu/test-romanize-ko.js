/* Kiểm romanize-ko.js. node scripts/ngoaingu/test-romanize-ko.js
   Ngoại lệ KHÔNG xử lý (ghép từ / chèn ㄴ): 십육, 한여름, 꽃잎, 담요 -> bản sinh sẽ khác cách đọc thật; cần người rà. */
const { romanize } = require("./romanize-ko");
const C = {
  학교: "hakgyo", 좋아요: "joayo", 같이: "gachi", 먹는다: "meongneunda", 있어요: "isseoyo", 낮: "nat", 독립: "dongnip", 신라: "silla",
  한국어: "hangugeo", 국물: "gungmul", 종로: "jongno", 좋다: "jota", 맛있다: "masitda", 읽다: "ikda", 앉다: "anda", 값: "gap", 꽃이: "kkochi",
  괜찮다: "gwaenchanta", 많이: "mani", 싫어요: "sireoyo", 놓다: "nota", 어떻게: "eotteoke", 입니다: "imnida", 읽는: "ingneun", 설날: "seollal",
  한라산: "hallasan", 알아요: "arayo", 부엌: "bueok", 밖에: "bakke", 감사합니다: "gamsahamnida", 닫히다: "dachida", 책상: "chaeksang",
  옷: "ot", 밥: "bap", 강이: "gangi", 사랑: "sarang", 의사: "uisa", 좋네요: "jonneyo", 싫다: "silta", 물: "mul", 집: "jip", 앞: "ap", 없다: "eopda",
};
let bad = 0;
for (const [k, v] of Object.entries(C)) {
  const r = romanize(k);
  if (r !== v) { bad++; console.log("✗", k, "->", r, "(cần", v + ")"); }
}
console.log(bad ? "✗ " + bad + " ca sai" : "✓ romanize-ko đạt " + Object.keys(C).length + " ca");
process.exit(bad ? 1 : 0);
