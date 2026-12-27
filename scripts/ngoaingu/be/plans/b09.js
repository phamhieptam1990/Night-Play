/* Kịch bản robot b09: đảo thứ tự ở mọi cảnh (kem lên mũi, súc miệng sớm, bánh đổ, ủng trước tất, chọn món chơi, đi học khi chưa dậy). */
const t = (k) => ["tap", k];
const w = ["wait"];
const many = (...k) => k.flatMap((x) => [t(x), w]);
module.exports = [
  many("kem", "coc", "bit", "chai", "bit", "kem", "bit", "coc"),
  many("trung", "banh1", "rau", "banh2", "banh1", "trung", "rau", "banh2"),
  [["tt", "ung", "bit"], w, ["drag", "tat", "bit"], w, ["drag", "tat", "bit"], w, ["tt", "ung", "bit"], w, ["drag", "aomua", "bit"], w, ["tt", "oche", "bit"]],
  many("mu", "gieo", "tatchan", "xaphong"),
  [...many("chay", "hoc", "an"), t("an"), w, ...many("thuc", "an", "rang", "chay", "hoc", "hoc", "chay")],
];
