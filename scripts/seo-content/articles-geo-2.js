/* Đợt bài thứ hai (23/12/2026): Vũ Trụ, Titanic, Rubik, Học Vui. Mỗi nhóm một tệp để dễ sửa; số liệu sản phẩm đọc từ dữ liệu của chính sản phẩm. Ảnh: dùng ảnh thật có sẵn trong landing/lp/img. */
"use strict";
const IMG = "/lp/img/", EXTRA = require("./articles-extra");
const P = {
  "he-mat-troi-co-bao-nhieu-hanh-tinh": ["Vũ Trụ", "home/vt-sao-tho.webp", "Sao Thổ và vành đai trong Khám Phá Vũ Trụ 3D", 800, 512],
  "hanh-tinh-lun-la-gi-sao-diem-vuong": ["Vũ Trụ", "vutru/trai-dat.webp", "Trái Đất nhìn từ vũ trụ trong Khám Phá Vũ Trụ 3D", 1000, 750],
  "nhat-thuc-toan-phan-2-8-2027-co-thay-o-viet-nam-khong": ["Vũ Trụ", "vutru/trai-dat.webp", "Địa cầu 3D trong Khám Phá Vũ Trụ, nơi xem bóng nhật thực", 1000, 750],
  "sao-hoa-trong-nhu-the-nao": ["Vũ Trụ", "home/vt-sao-hoa.webp", "Sao Hỏa trong Khám Phá Vũ Trụ 3D", 800, 512],
  "cuc-quang-la-gi-vi-sao-viet-nam-khong-thay": ["Vũ Trụ", "home/vt-cuc-quang.webp", "Cực quang xanh lục và tím quanh cực bắc trên địa cầu 3D", 800, 512],
  "tau-titanic-chim-nhu-the-nao-dong-thoi-gian": ["Titanic", "titanic/dem.webp", "RMS Titanic ban đêm trong chế độ Đêm định mệnh của Khám Phá Titanic", 1000, 750],
  "vi-sao-titanic-chim-du-khong-the-chim": ["Titanic", "titanic/chuyen-di.webp", "Ảnh lịch sử RMS Titanic trên biển", 800, 600],
  "tau-carpathia-cuu-705-nguoi-titanic": ["Titanic", "titanic/carpathia.webp", "Ảnh lịch sử tàu RMS Carpathia", 800, 600],
  "xac-tau-titanic-hom-nay-o-do-sau-3800-m": ["Titanic", "titanic/xac-tau.webp", "Xác tàu Titanic dựng 3D dưới ánh đèn pha", 1000, 750],
  "khoi-rubik-3x3-co-bao-nhieu-cach-xep-so-than": ["Rubik", "rubik/hero.webp", "Khối Rubik 3x3 trong Rubik 3D", 1000, 750],
  "be-lop-1-hoc-toan-gi-chuong-trinh-gdpt-2018": ["Học Vui", "worlds/hocvui.webp", "Màn hình Học Vui với ba linh vật Mochi, Mầm và Bibi", 1000, 750],
  "cho-be-hoc-tieng-anh-lop-1-5-tai-nha-khong-can-gia-su": ["Học Vui", "worlds/hocvui.webp", "Màn hình Học Vui với linh vật Bibi English", 1000, 750],
  "hen-gio-hoc-cho-be-bao-lau-la-du": ["Học Vui", "worlds/hocvui.webp", "Màn hình Học Vui cho bé tiểu học", 1000, 750],
};
module.exports = [].concat(require("./articles-vutru"), require("./articles-titanic"), require("./articles-hoc")).map((a) => {
  const p = P[a.slug]; if (!p) throw new Error("thiếu ảnh cho " + a.slug);
  const ex = EXTRA[a.slug]; if (ex) a.sec.splice(a.sec.length - 1, 0, ...ex);
  return Object.assign(a, { cat: p[0], img: IMG + p[1], imgAlt: p[2], imgW: p[3], imgH: p[4] });
});
