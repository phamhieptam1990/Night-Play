/* Bốn cam kết của trại (PLAN §19): một chỗ duy nhất, dùng ở trang chủ ({{camKet}}) và trang Tôm giống ({{camKet gon}}).
   Trang dùng phải nạp css "cam-ket". */
"use strict";
const { icon } = require("./icon.js");
const K = require("./khung.js");

/* true khi trại xác nhận có phiếu xét nghiệm sạch bệnh: đổi một chỗ là đổi hết */
const SACH_BENH = false;
const DAU = SACH_BENH ? ["Giống sạch bệnh", "An toàn, khoẻ mạnh"] : ["Giống khoẻ mạnh", "Chọn kỹ trước khi giao"];
const MUC = [
  ["khien", ...DAU],
  ["giot", "Đóng bao kỹ", "Bơm oxy, giữ mát khi chở"],
  ["tainghe", "Gọi là có người chỉ", "Điện thoại hoặc Zalo", K.TEL],
  ["troichuyen", "Thả rồi vẫn hỏi được", "Cho ăn, nước, bệnh"]
];

/* icon gọi đi liền chữ cuối, không rớt một mình xuống dòng */
const lien = chu => chu.replace(/\S+$/, c => '<span class="ck-lien">' + c + icon("goi") + "</span>");
const muc = ([hinh, ten, phu, goi]) => {
  const than = '<span class="ck-hinh">' + icon(hinh) + "</span><h3>" + ten + "</h3><p>" + (goi ? lien(phu) : phu) + "</p>";
  return "<li>" + (goi ? '<a href="' + goi + '" aria-label="' + ten + ", " + phu + ". Bấm để gọi trại " + K.DT + '">' + than + "</a>" : "<div>" + than + "</div>") + "</li>";
};

module.exports = a => '<section class="ck ' + (a === "gon" ? "ck-gon tang-sau tang-song" : "tang-trang tang-nga cl-sang") + '" aria-labelledby="ck-ten">\n<h2 class="an" id="ck-ten">Trại cam kết với bà con</h2>\n<ul>' + MUC.map(muc).join("") + "</ul>\n</section>";
