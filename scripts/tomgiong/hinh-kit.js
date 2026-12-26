/* Thẻ chèn hình bộ kit (img/kit/ + kit.json) và ảnh thật cho các trang con kiểu mới. Đối số ngăn nhau bằng "|".
   {{kit ten|sizes|lớp|ngay|alt}}     ảnh kit có srcset, kích thước thật (không nhảy bố cục). alt trống = hình trang trí
   {{chi ten|diem|chữ|hướng}}         chữ chỉ vào điểm của hình (đặt trong .kit-khung); hướng: tren (mặc định) | duoi
   {{nenNuoc lớp}}                    nền nước tia nắng (ảnh do biến --anh-nen-* trong CSS), lớp "toi" = bản tối
   {{that ten|sizes|lớp}}             ảnh thật của trại (anh.js), mặc định nên gắn lớp mo / mo-2 (mo-vien.css) */
"use strict";
const fs = require("fs"), path = require("path");
const A = require("./anh.js");
const DIR = path.join(__dirname, "..", "..", "landing", "tomgionghuyhoang", "img", "kit");
const KIT = JSON.parse(fs.readFileSync(path.join(DIR, "kit.json"), "utf8"));
const lay = ten => { if (!KIT[ten]) throw new Error("kit.json không có " + ten); return KIT[ten]; };

const the = G => {
  const u = t => G + "img/kit/" + t;
  const bo = k => u(k.nho.tep) + " " + k.nho.w + "w, " + u(k.lon.tep) + " " + k.lon.w + "w";
  const tai = ngay => (ngay ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"';
  const ra = {
    kit: a => {
      const [ten, sizes = "100vw", lop = "", ngay = "", alt = ""] = a.split("|"), k = lay(ten);
      /* cảnh có nước: đánh dấu để mau.js đổi ảnh theo bộ màu */
      const mau = ten === "dan-bam-thanh" ? ' data-anh-mau="' + ten + '"' : "";
      return '<img class="kit' + (lop ? " " + lop : "") + '"' + mau + ' src="' + u(k.nho.tep) + '" srcset="' + bo(k) + '" sizes="' + sizes + '" width="' +
        k.lon.w + '" height="' + k.lon.h + '" alt="' + alt + '"' + tai(ngay) + ">";
    },
    chi: a => {
      const [ten, diem, chu, huong = "tren"] = a.split("|"), d = lay(ten).diem[diem];
      if (!d) throw new Error(ten + " không có điểm " + diem);
      return '<span class="kit-chi ' + huong + '" style="left:' + d[0] + "%;top:" + d[1] + "%;--x-lat:" + d[0] + '%"><span>' + chu + "</span></span>";
    },
    nenNuoc: a => '<div class="cm-nen' + (a ? " " + a.split("|")[0] : "") + '" aria-hidden="true"></div>',
    that: a => {
      const [ten, sizes = "100vw", lop = ""] = a.split("|"), cc = A.co(ten), f = c => G + "img/that/" + ten + "-" + c.w + ".webp";
      return '<img class="anh-that' + (lop ? " " + lop : "") + '" src="' + f(cc[0]) + '" srcset="' + cc.slice().reverse().map(c => f(c) + " " + c.w + "w").join(", ") +
        '" sizes="' + sizes + '" width="' + cc[0].w + '" height="' + cc[0].h + '" alt="' + A.ANH[ten].alt + '" loading="lazy" decoding="async">';
    }
  };
  return { ...ra, ...require("./bieu-do.js")(ra), ...require("./video.js")(G) };
};
/* khối nguồn thu gọn: nhận HTML của {{nguon}} trong build.js, bọc danh sách vào <details> */
const gon = (html, ghiChu) => html.replace('<section class="nguon"', '<section class="nguon cm-nguon"')
  .replace('<h2 id="ng-ten">Nguồn số liệu</h2>', '<details><summary id="ng-ten">Nguồn số liệu và ghi công</summary>')
  .replace("</section>", (ghiChu ? '<p class="ghi-cong">' + ghiChu + "</p>\n" : "") + "</details>\n</section>");
module.exports = { the, gon, KIT };
