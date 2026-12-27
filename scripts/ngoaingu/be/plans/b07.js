/* Kịch bản robot b07: chạm phím và cả phím thật, gõ nhầm chữ, bấm xuống dòng khi còn chữ thừa. */
const k = (id) => ["tap", "phim-" + id];
const w = ["wait"];
module.exports = [
  [k("b"), k("c"), ["go", "KeyG"], k("m")],
  [k("a"), k("b"), ["go", "KeyO"], w, k("c"), k("a"), w, k("g"), ["go", "KeyA"]],
  [k("cach"), w, ["go", "Space"], w, k("cach")],
  [k("xuong"), k("xoa"), w, ["go", "Backspace"], w, k("xuong"), k("xoa"), w, k("xoa"), w, ["go", "Enter"], k("xoa"), w, k("xuong")],
  [k("b"), k("c"), k("xuong"), k("g"), k("m"), ["go", "KeyV"], k("xuong")],
];
