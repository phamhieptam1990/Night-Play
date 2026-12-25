/* Sinh các trang của landing/tomgionghuyhoang từ scripts/tomgiong/trang/*.html + khung.js + hinh.js.
   Chạy: node scripts/tomgiong/build.js  (KHÔNG sửa tay index.html được sinh ra) */
"use strict";
const fs = require("fs"), path = require("path");
const K = require("./khung.js"), H = require("./hinh.js"), V = require("./hinh-trang.js"), A = require("./anh.js");
const root = path.join(__dirname, "..", "..", "landing", "tomgionghuyhoang");
const co = f => fs.existsSync(path.join(root, f));
/* 3D và ảnh tĩnh do phần khác làm: chỉ nối khi tệp đã có, để không sinh lỗi 404 */
const co3d = co("js/tom3d/index.js");
const coAnh = [0, 1, 2, 3, 4, 5, 6].every(i => co("img/canh-" + i + "-doc.webp") && co("img/canh-" + i + "-ngang.webp"));

/* ảnh có nước theo bộ màu: chỉ dùng thư mục của bộ nào đã đủ tệp, chưa đủ thì giữ ảnh cũ (không 404) */
const M = require("./mau-anh.js")(root);
const T = (slug, tep, ten, css, js, moTa) => ({ slug, tep: tep || slug, tieuDe: ten + " | " + K.TEN, css, js, moTa: moTa + " " + K.TEN + ".", lop: "tr-" + (slug || "chu") });
const TRANG = [
  { slug: "", tep: "trang-chu", tieuDe: K.TEN + " | Tôm càng xanh toàn đực, Đồng Tháp", css: ["con", "phim", "trang", "tinh", "anh", "tai-trai", "thau", "chu-thich", "cam-nang", "cam-nang-rong", "tay-chinh", "bao-dong", "so-bao", "cam-ket"], js: ["cam-nang", "chu-thich", "phim", "thau", "tinh/so-bao", "tinh-nhanh/viec", "bao-dong", "tay-chinh", "tinh/ui-so-bao"],
    moTa: K.TEN + ", " + K.DIACHI + ". Điện thoại 0376 337 151. Giống tôm càng xanh toàn đực và cẩm nang nuôi cho bà con.", lop: "tc" },
  T("tom-giong", "", "Tôm càng xanh toàn đực giống", ["con", "anh", "con-moi", "tom-giong", "video", "cam-ket", "tg-soi"], ["con-moi", "video", "tg-soi"], "Tôm càng xanh toàn đực giống. Cách chọn con khoẻ: đều cỡ, bám thành, lội ngược dòng, ruột đầy."),
  T("cham-soc", "", "Chăm sóc tôm con", ["con", "anh", "con-moi", "bieu-do", "cham-soc", "video", "cs-lich"], ["con-moi", "bieu-do", "video"], "Ương tôm con 24 ngày: nước, cho ăn, thay nước, thức ăn tháng đầu."),
  T("van-chuyen", "", "Chở tôm giống và thả giống", ["con", "anh", "tinh", "con-moi", "duong-nuoc", "bieu-do", "van-chuyen", "thanh-buoc", "tay-chinh", "bao-dong", "so-bao"], ["con-moi", "duong-nuoc", "bao", "bieu-do", "tinh/so-bao", "tinh-nhanh/viec", "bao-dong", "tay-chinh", "tinh/ui-so-bao"], "Đóng bao 1/3 nước 2/3 oxy, giữ mát, thả tôm đúng cách. Tính số bao cần chở."),
  T("lam-ao", "", "Làm ao đất và ruộng lúa", ["con", "con-moi", "lam-ao", "lam-ao-buoc", "thanh-buoc", "bieu-do", "video"], ["con-moi", "lam-ao", "bieu-do", "video"], "Cải tạo ao, phơi đáy, bón vôi, mương bao ruộng lúa nuôi tôm càng xanh."),
  T("benh", "", "Bệnh thường gặp", ["con", "benh", "video"], ["benh", "video"], "Nhìn dấu hiệu trên con tôm để đoán bệnh và phòng sớm."),
  T("tai-lieu", "", "Tài liệu và video", ["con", "video", "duong-nuoc", "tai-lieu", "tl-rap", "tl-san", "tl-ke-sach"], ["video", "duong-nuoc", "tai-lieu", "tl-ke-sach"], "Video của trại, video dạy nuôi tôm càng xanh và sách, tài liệu gốc."),
  T("lien-he", "", "Mua giống toàn đực, liên hệ và đường đi", ["con", "anh", "lien-he"], ["lien-he"], "Giống tôm càng xanh toàn đực: địa chỉ, bản đồ, điện thoại và Zalo của trại."),
  T("tinh-nhanh", "", "Tính nhanh cho bà con", ["con", "bieu-do", "tay-chinh", "bao-dong", "tinh-nhanh", "tn-mau"], ["tinh/so-bao", "tinh/so-con", "tinh/voi", "tinh/thuan", "tinh/thuc-an", "tinh-nhanh/viec", "tinh-nhanh/hinh", "bao-dong", "tay-chinh", "bieu-do", "tinh-nhanh"], "Tính số bao, số tôm con, lượng vôi, giờ thuần mặn, thức ăn tháng đầu.")
];
const NGUON = {
  1: ["https://www.fao.org/4/y4100e/y4100e.pdf", "FAO, Farming freshwater prawns, tài liệu kỹ thuật 428 (2002)"],
  2: ["https://khuyennongvn.gov.vn/data/documents/0/2024/11/20/hangweb/tomcangxanh-toanduc-quytrinh.pdf", "Cục Thủy sản, Viện NCNTTS II (2024): quy trình sản xuất giống tôm càng xanh toàn đực"],
  3: ["https://thuysanvietnam.com.vn/quy-trinh-nuoi-tom-cang-xanh-toan-duc-hai-giai-doan/", "Tạp chí Thủy sản Việt Nam (4/2022): quy trình nuôi hai giai đoạn"],
  4: ["https://tepbac.com/technical/full/351/mot-so-luu-y-ky-thuat-khi-nuoi-tom-cang-xanh-trong-ao-dat", "Tép Bạc: nuôi tôm càng xanh trong ao đất"],
  5: ["https://thuviennhadat.vn/phap-ly-nha-dat/cap-nhat-ten-xa-phuong-moi-tinh-dong-thap-va-tien-giang-sau-sap-nhap-tinh-xa-tai-nghi-quyet-1663-687032.html", "Nghị quyết 1663/NQ-UBTVQH15 về sắp xếp xã, phường"]
};
const CONG = '<p class="ghi-cong">Mô hình tôm 3D: <a href="https://sketchfab.com/3d-models/macrobrachium-rosenbergii-fbeca11a9b524df0b43f341d4152cc69">"Macrobrachium Rosenbergii" của BlueMesh</a>, giấy phép CC BY 4.0. Đã nén và thêm chuyển động.</p>';
const nguon = a => {
  const ds = a.split(" ");
  return '<section class="nguon" id="nguon" aria-labelledby="ng-ten">\n<h2 id="ng-ten">Nguồn số liệu</h2>\n<ol>\n' +
    ds.filter(n => NGUON[n]).map(n => '<li value="' + n + '"><a href="' + NGUON[n][0] + '">' + NGUON[n][1] + "</a></li>").join("\n") + "\n</ol>\n" + (ds.includes("cong") ? CONG + "\n" : "") + "</section>";
};

/* ảnh thật của trại (do anh.js xuất): {{anh tên}} tải lười, {{anh tên ngay}} cho ảnh đầu trang, thêm lớp viền mờ: {{anh tên mo}}; không bao giờ rộng hơn nét gốc */
const anh = a => {
  const [ten, ...them] = a.split(" "), ngay = them.includes("ngay"), tran = them.includes("tran"), lop = them.filter(x => x !== "ngay" && x !== "tran"), cc = A.co(ten), f = c => K.G + "img/that/" + ten + "-" + c.w + ".webp";
  return '<img class="' + ["anh-that", ...lop].join(" ") + '" src="' + f(cc[0]) + '" srcset="' + cc.slice().reverse().map(c => f(c) + " " + c.w + "w").join(", ") + '" sizes="(min-width: 52em) ' + (tran ? 58 : 45) + 'vw, 100vw" width="' +
    cc[0].w + '" height="' + cc[0].h + '"' + (tran ? "" : ' style="max-width:' + cc[0].w + 'px"') + ' alt="' + A.ANH[ten].alt + '"' + (ngay ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
};
const kit = require("./hinh-kit.js");
const the = {
  anh,
  camKet: a => require("./cam-ket.js")(a),
  thauXoay: () => require("./thau.js")(root, K.G, anh),
  ...kit.the(K.G),
  nguonGon: a => kit.gon(nguon(a), "Hình tôm con, ấu trùng, tôm ôm trứng là hình minh hoạ."),
  tom: c => H.tomSvg(c || "tom"), baoTom: () => H.baoTom(), thau: () => H.thau(), aoTha: () => H.aoTha(), icon: n => H.icon(n),
  mang: () => K.mang(), CHI: () => K.CHI_DUONG,
  G: () => K.G, TEL: () => K.TEL, ZALO: () => K.ZALO, DT: () => K.DT,
  url: s => K.url(s),
  kyThuat: () => K.KY_THUAT.map(m => '<li><a href="' + K.url(m[0]) + '"><b>' + m[1] + "</b><span>" + m[2] + "</span></a></li>").join("\n"),
  anhPhim: () => (coAnh ? M.anhPhim(K.G) : ""),
  co3d: () => (co3d ? "1" : "0"),
  nguon,
  lonDan: a => V.tomLon(Number(a))
};
for (const k of Object.keys(V)) if (!the[k]) the[k] = () => V[k]();
const dien = s => s.replace(/\{\{(\w+)(?: ([^}]*))?\}\}/g, (m, k, a) => { if (!the[k]) throw new Error("Không có thẻ " + m); return the[k](a); });

function trang(t) {
  let than = dien(fs.readFileSync(path.join(__dirname, "trang", t.tep + ".html"), "utf8"));
  if (t.slug && !than.includes('href="' + K.ZALO)) {
    const i = than.search(/<section class="nguon/);
    than = i < 0 ? than + "\n" + K.goiTrai() : than.slice(0, i) + K.goiTrai() + "\n" + than.slice(i);
  }
  const css = ["mau", "mau-anh", "nen", ...t.css.flatMap(n => (n === "video" ? [n, "video-day"] : [n])), "menu", "mep-song", "cuoi", "bang-mau", "chat-lieu", "mo-vien", "tang-nen", ...(t.slug && t.slug !== "van-chuyen" ? [] : ["tang-chu"]), "re-chuot", "menu-re"].map(n => '<link rel="stylesheet" href="' + K.G + "css/" + n + '.css">').join("\n");
  const js = ["chung", "mau", "menu-re", ...t.js].map(n => '<script src="' + K.G + "js/" + n + '.js" defer></script>').join("\n");
  const og = "https://nightplay.vn" + K.url(t.slug);
  return M.html('<!doctype html>\n<html lang="vi"' + M.attr + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
    "<title>" + t.tieuDe + "</title>\n" + '<meta name="description" content="' + t.moTa + '">\n<meta name="robots" content="noindex">\n<meta name="theme-color" content="' + M.sau + '">\n' + K.DAT_MAU + "\n" +
    '<meta property="og:type" content="website">\n<meta property="og:title" content="' + t.tieuDe + '">\n<meta property="og:description" content="' + t.moTa + '">\n' +
    '<meta property="og:url" content="' + og + '">\n<meta property="og:image" content="https://nightplay.vn' + K.G + 'img/og.png">\n' +
    '<link rel="icon" href="' + K.G + 'img/logo.svg" type="image/svg+xml">\n' + css + "\n" + js + "\n</head>\n" +
    '<body class="' + t.lop + '">\n' + K.dau(t.slug) + '\n<main id="noi-dung">\n' + than + "\n</main>\n" + K.cuoi(t.slug) + "\n" + K.day(t.slug) + "\n</body>\n</html>\n");
}

fs.writeFileSync(path.join(root, "img", "logo.svg"), H.logo());
fs.writeFileSync(path.join(root, "css", "mau-anh.css"), M.css());
for (const t of TRANG) {
  const dir = path.join(root, t.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), trang(t));
  console.log("✓ " + (t.slug || "trang chủ"));
}
console.log("3D:", co3d, "| ảnh tĩnh:", coAnh, "| ảnh theo màu:", M.tom);
