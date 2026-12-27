/* Kịch bản robot b01. Mỗi cảnh một mảng bước: ["tap", khoá] · ["drag", từ, đến] · ["tt", từ, đến] (chạm rồi chạm) · ["move", khoá, dx, dy] · ["wait", ms].
   Nhánh chọn lệch phải có ở mọi cảnh có thể lệch. */
module.exports = [
  [["tap", "gau"], ["tap", "maytinhban"], ["tap", "laptop"], ["tap", "maybang"], ["tap", "dienthoai"]],
  [["drag", "bit", "gau"], ["wait", 900], ["drag", "bit", "maytinhban"], ["wait", 2200], ["tt", "bit", "laptop"], ["wait", 2200], ["drag", "bit", "maybang"]],
  [["drag", "bong", "be"], ["wait", 2800], ["drag", "dongho", "be"], ["wait", 3200], ["tt", "khoi", "be"], ["wait", 2400], ["tt", "hutbui", "be"], ["wait", 3200], ["drag", "maygiat", "be"]],
  [["tap", "ban"], ["drag", "ba", "dt"], ["wait", 900], ["tt", "ve", "bang"], ["wait", 900], ["drag", "phim", "ban"]],
  [["tap", "mau0"], ["drag", "star", "may"], ["wait", 500], ["tt", "heart", "may"], ["wait", 600], ["drag", "flower", "may"]],
];
