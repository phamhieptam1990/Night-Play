/* Ảnh có nước theo bộ màu (PLAN §14): dò tệp đã xuất, sinh css/mau-anh.css, đánh dấu trên <html>. */
"use strict";
const fs = require("fs"), path = require("path");
const BO = ["duong", "ngoc", "la", "dem"], MAC_DINH = "duong";
const CANH = [0, 1, 2, 3, 4, 5, 6].flatMap(n => ["canh-" + n + "-doc.webp", "canh-" + n + "-ngang.webp"]);
const NEN = ["nen-doc", "nen-ngang", "nen-doc-toi", "nen-ngang-toi"];
const KIT = [...NEN, "dan-bam-thanh"].flatMap(t => [t + ".webp", t + "-s.webp"]);

const DOI_SOM = '<script>!function(a){var h=document.documentElement,m=h.dataset.mau;if(m!="' + MAC_DINH + '"&&(" "+h.dataset.kit+" ").indexOf(" "+m+" ")>=0)' +
  '["srcset","src"].forEach(function(k){a.setAttribute(k,a.getAttribute(k).split("/kit/' + MAC_DINH + '/").join("/kit/"+m+"/"))})}(document.currentScript.previousElementSibling)</script>';

module.exports = root => {
  const du = (thu, ds) => BO.filter(m => ds.every(f => fs.existsSync(path.join(root, "img", thu, m, f))));
  const canh = du("canh", CANH), kit = du("kit", KIT);
  const sau = /--sau: (#[0-9a-f]{6})/.exec(fs.readFileSync(path.join(root, "css", "mau.css"), "utf8"))[1];
  return {
    tom: { canh: canh.join(" ") || "chưa có", kit: kit.join(" ") || "chưa có" },
    sau,
    attr: ' data-canh="' + canh.join(" ") + '" data-kit="' + kit.join(" ") + '"',
    /* ảnh trong trang trỏ sẵn bộ mặc định; bộ khác do js/mau.js đổi trước khi ảnh tải lười tới lượt */
    /* ảnh tải lười gần đầu trang có thể tải trước khi mau.js chạy: đổi ngay sau thẻ <img> */
    html: s => (kit.includes(MAC_DINH) ? s.replace(/img\/kit\/dan-bam-thanh/g, "img/kit/" + MAC_DINH + "/dan-bam-thanh") : s)
      .replace(/<img [^>]*data-anh-mau[^>]*>/g, t => t + (kit.includes(MAC_DINH) ? DOI_SOM : "")),
    css: () => "/* SINH TỰ ĐỘNG bởi scripts/tomgiong/mau-anh.js: nền nước theo bộ màu. Không sửa tay. */\n" + kit.map(m =>
      (m === MAC_DINH ? ":root:not([data-mau]), " : "") + ':root[data-mau="' + m + '"] {\n' +
      NEN.map(t => { const b = "--anh-" + t; return "  " + b + ": url(../img/kit/" + m + "/" + t + ".webp); " + b + "-nho: url(../img/kit/" + m + "/" + t + "-s.webp);\n"; }).join("") + "}\n").join(""),
    /* ảnh tĩnh đầu phim: không ghi src trong HTML để chỉ tải đúng bản của màu đang chọn */
    anhPhim: G => {
      const d = G + "img/" + (canh.includes(MAC_DINH) ? "canh/" + MAC_DINH + "/" : "");
      return '<picture><source media="(orientation: landscape)"><img class="anh" alt=""></picture>' +
        '<script>!function(p){var h=document.documentElement,m=h.dataset.mau,d="' + G + 'img/"+((" "+h.dataset.canh+" ").indexOf(" "+m+" ")<0?"":"canh/"+m+"/");' +
        'p.firstChild.srcset=d+"canh-0-ngang.webp";p.lastChild.src=d+"canh-0-doc.webp"}(document.currentScript.previousElementSibling)</script>' +
        '<noscript><picture><source media="(orientation: landscape)" srcset="' + d + 'canh-0-ngang.webp"><img class="anh" src="' + d + 'canh-0-doc.webp" alt=""></picture></noscript>';
    }
  };
};
