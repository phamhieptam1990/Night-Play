/* Khung dùng chung cho mọi trang (đầu trang, thanh đáy, tấm trượt, cuối trang). Sửa ở đây rồi chạy build.js là đổi hết. */
"use strict";
const { logo } = require("./hinh.js");
const { icon, iconDac, iconHai } = require("./icon.js");
const nho = require("./hinh-nho.js"), A = require("./anh.js");

const G = "/tomgionghuyhoang/";
const DT = "0376 337 151", TEL = "tel:0376337151", ZALO = "https://zalo.me/0376337151";
const TEN = "Trại Tôm Giống Huy Hoàng";
const MANG = [["tiktok", "TikTok", "https://www.tiktok.com/@phuocthanhvlute"], ["facebook", "Facebook", "https://www.facebook.com/phuoc.thanh.890007"],
  ["youtube", "YouTube", "https://www.youtube.com/channel/UCIMVk8J9TVgJ4HwacGTCmKg"]];   // TikTok đứng đầu: trại đăng đều
/* mã bản đồ trại in trên bao (ghim tên "Trại Tôm Giống Huy Hoàng 2") */
const CHI_DUONG = "https://maps.app.goo.gl/hyxo5xbfige7etDc9";
const DIACHI = "Vĩnh Thuận, Vĩnh Thạnh, Lấp Vò, Đồng Tháp";
const KY_THUAT = [
  ["tom-giong", "Tôm giống", "Chọn con khoẻ trước khi bắt"],
  ["cham-soc", "Chăm sóc", "Nước, cho ăn, lịch từng ngày"],
  ["van-chuyen", "Vận chuyển", "Đóng bao, giữ mát, thả giống"],
  ["lam-ao", "Làm ao", "Ao đất, ruộng lúa, bón vôi"],
  ["benh", "Bệnh", "Nhìn dấu hiệu, phòng sớm"],
  ["tai-lieu", "Tài liệu và video", "Video, sách gốc"]
];
const MUC = [["", "Trang chủ"], ...KY_THUAT.map(m => [m[0], m[0] === "tai-lieu" ? "Tài liệu" : m[1]]), ["tinh-nhanh", "Tính nhanh"], ["lien-he", "Liên hệ"]];
/* đặt data-mau trước khi nạp CSS để không chớp màu; giá trị lạ thì về duong */
const DAT_MAU = '<script>!function(h){var m="duong";try{var v=localStorage.getItem("tom-mau");if(/^(ngoc|la|dem)$/.test(v))m=v}catch(e){}h.dataset.mau=m;h.classList.add("co-mau")}(document.documentElement)</script>';
const BO = [["duong", "Xanh dương"], ["ngoc", "Xanh ngọc"], ["la", "Xanh lá"], ["dem", "Đêm đỏ tôm"]];
/* ở chân trang chỉ hiện chấm màu (tên để cho trình đọc màn hình và khi rê chuột), trong bảng thả thì hiện cả tên */
const hangMau = noi => '<fieldset class="bm-hang"><legend>Màu trang</legend>' + BO.map(b => '<label' + (noi === "cuoi" ? ' title="' + b[1] + '"' : "") + '><input type="radio" name="mau-' + noi + '" value="' + b[0] + '"' +
  (noi === "cuoi" ? ' aria-label="' + b[1] + '"' : "") + (b[0] === "duong" ? " checked" : "") +
  '><span class="bm-muc"><i data-cham="' + b[0] + '" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>' + (noi === "cuoi" ? "" : "<span>" + b[1] + "</span>") + "</span></label>").join("") + "</fieldset>";
const nutMau = noi => '<details class="bm bm-' + noi + '"><summary aria-label="Màu trang" title="Màu trang"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3.6 4.3 6 7.6 6 10.8a6 6 0 0 1-12 0C6 10.6 8.4 7.3 12 3Z"/></svg></summary><div class="bm-bang">' + hangMau(noi) + "</div></details>";
const url = s => G + (s ? s + "/" : "");
/* chân trang: 3 mạng xã hội, chỉ icon */
const xaHoi = () => '<ul class="cuoi-mxh" aria-label="Mạng xã hội của trại">' + MANG.map(m => '<li><a href="' + m[2] + '" target="_blank" rel="noopener" aria-label="' + m[1] + '" title="' + m[1] + '">' + icon(m[0]) + "</a></li>").join("") + "</ul>";
const mang = () => '<ul class="mang">' + MANG.map(m => '<li><a href="' + m[2] + '" target="_blank" rel="noopener" aria-label="' + m[1] + '">' + icon(m[0]) + "<span>" + m[1] + "</span></a></li>").join("") + "</ul>";
const cur = (a, b) => (a === b ? ' aria-current="page"' : "");
const trongKt = slug => KY_THUAT.some(m => m[0] === slug);
/* 5 trang kỹ thuật có hình nhỏ: dùng cho tấm trượt (điện thoại) và bảng thả (máy tính) */
const dsKyThuat = slug => "<ul>" + KY_THUAT.map(m => '<li><a href="' + url(m[0]) + '"' + cur(m[0], slug) + ">" + nho(m[0]) + "<span><b>" + m[1] + "</b><small>" + m[2] + "</small></span></a></li>").join("") + "</ul>";

const dau = slug => {
  const muc = (s, ten) => '<li><a href="' + url(s) + '"' + cur(s, slug) + '><span data-chu="' + ten + '">' + ten + "</span></a></li>";
  return '<a class="bo-qua" href="#noi-dung">Tới nội dung</a>\n' + nutMau("noi") + "\n" +
    '<header class="dau"><a class="hieu" href="' + url("") + '"><img src="' + G + 'img/logo.svg" alt="" width="52" height="52"><span>Trại Tôm Giống <b>Huy Hoàng</b></span></a>\n' +
    '<nav aria-label="Mục chính"><ul>' + muc("", "Trang chủ") + '<li><details class="kt' + (trongKt(slug) ? " dang" : "") + '"><summary><span data-chu="Kỹ thuật">Kỹ thuật</span>' + '</summary><div class="bang-kt">' + dsKyThuat(slug) + "</div></details></li>" +
    muc("tinh-nhanh", "Tính nhanh") + muc("lien-he", "Liên hệ") + "</ul></nav>\n" + nutMau("dau") + "\n" +
    '<a class="nut nut-goi" href="' + TEL + '" aria-label="Gọi trại ' + DT + '">' + iconDac("goi") + "<span>" + DT + "</span></a></header>";
};

const day = slug => {
  const item = (href, ic, ten, on, extra = "") => '<a href="' + href + '"' + (on ? ' aria-current="page"' : "") + extra + ">" + iconHai(ic) + "<span>" + ten + "</span></a>";
  return '<nav class="day" aria-label="Thanh đáy">' + item(url(""), "home", "Trang chủ", slug === "") +
    item(url("") + "#cam-nang", "lop", "Kỹ thuật", trongKt(slug), ' data-mo-tam aria-haspopup="dialog"') +
    '<a class="goi" href="' + TEL + '" aria-label="Gọi trại ' + DT + '">' + iconDac("goi") + "</a>" +
    item(url("tinh-nhanh"), "tinh", "Tính nhanh", slug === "tinh-nhanh") + item(url("lien-he"), "lienhe", "Liên hệ", slug === "lien-he") + "</nav>\n" +
    '<dialog class="tam" id="tam" aria-labelledby="tam-ten"><div class="tam-trong"><i class="tay-nam" aria-hidden="true"></i><div class="tam-dau"><h2 id="tam-ten">Kỹ thuật</h2>' +
    '<button type="button" data-dong aria-label="Đóng">' + icon("dong") + "</button></div>" + dsKyThuat(slug) + "</div></dialog>";
};

/* chân trang hai mảng: mảng nhấn (ảnh cổng sáng rõ + số điện thoại thật to, hai mép sóng) rồi mảng ngà gọn.
   Trang Liên hệ đã có ảnh cổng và số ở đầu trang nên chỉ còn mảng ngà */
const anhCong = () => {
  const cc = A.co("cong-trai-chan"), f = c => G + "img/that/cong-trai-chan-" + c.w + ".webp";
  return '<img class="cuoi-anh" src="' + f(cc[0]) + '" srcset="' + cc.slice().reverse().map(c => f(c) + " " + c.w + "w").join(", ") +
    '" sizes="(min-width: 68em) 45vw, 100vw" width="' + cc[0].w + '" height="' + cc[0].h +
    '" alt="' + A.ANH["cong-trai-chan"].alt + '" loading="lazy" decoding="async">';
};
const mep = lop => '<i class="mep-song ' + lop + '" aria-hidden="true"></i>';
const mangNhan = () => '<div class="cuoi-nhan">\n' + mep("mep-tren") + mep("mep-day mep-nho") + "\n" + anhCong() +
  '\n<div class="cuoi-goi">\n<p class="cuoi-hoi">Cần giống toàn đực? Gọi trại.</p>\n' +
  '<a class="cuoi-so" href="' + TEL + '" aria-label="Gọi trại ' + DT + '">' + iconDac("goi") + "<span>" + DT + "</span></a>\n" +
  '<a class="nut nut-vien cuoi-zalo" href="' + ZALO + '" target="_blank" rel="noopener">' + icon("zalo") + "<span>Nhắn Zalo</span></a>\n" +
  '<p class="cuoi-dc"><span>' + DIACHI + '</span> <a href="' + CHI_DUONG + '" target="_blank" rel="noopener">Chỉ đường</a></p>\n</div>\n</div>';
const bienTen = () => '<p class="cuoi-ten"><img src="' + G + 'img/logo.svg" alt="" width="56" height="56" loading="lazy">' +
  '<span><b>Trại Tôm Giống <em>Huy Hoàng</em></b><small>Tôm càng xanh giống toàn đực</small></span></p>';
const cuoi = slug => '<footer class="cuoi' + (slug === "lien-he" ? " cuoi-gon" : "") + '" id="lien-lac">\n' + (slug === "lien-he" ? "" : mangNhan() + "\n") +
  '<div class="cuoi-duoi">\n<div class="cuoi-trong">\n' + bienTen() + "\n" + xaHoi() + "\n" +
  '<nav class="cuoi-trang" aria-label="Các trang"><ul>' + MUC.map(m => '<li><a href="' + url(m[0]) + '"' + cur(m[0], slug) + ">" + m[1] + "</a></li>").join("") + "</ul></nav>\n" +
  '<div class="bm bm-cuoi">' + hangMau("cuoi") + "</div>\n</div></div></footer>";

/* mảng nhấn ở chân trang đã lo việc "gọi trại" nên không chèn thêm khối gọi trước nó (build.js vẫn gọi hàm này) */
const goiTrai = () => "";
module.exports = { goiTrai, DAT_MAU, mang, CHI_DUONG, G, DT, TEL, ZALO, TEN, DIACHI, KY_THUAT, url, dau, day, cuoi, logo };
