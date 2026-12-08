/* Hàm dựng cho khoá tiếng Hàn B1: dùng lại bộ hàm của KO A1 (a1/k.js), chỉ đổi mã cấp thành "b1". */
const K = require("../a1/k");
const H = require("../../en/a1/h");
module.exports = { ...K, unit: (u, d) => H.unit(u, d, "b1", "ko") };
