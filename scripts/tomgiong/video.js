/* Video dạy nuôi và video của trại: dữ liệu + thẻ mẫu cho build.js.
   {{video ID}} hoặc {{video ID|câu thay}}: một video (ảnh bìa lưu sẵn, bấm mới tải trình phát; tắt JS thì mở YouTube).
   {{videoSan ID ID ...}}: sân khấu lớn + dải ảnh các video, chọn cái nào lên sân khấu (video dọc của trại).
   Trang dùng phải nạp css "video" và js "video". Câu mô tả chỉ dựa trên TÊN video (chưa ai xem nội dung). */
"use strict";
const TRAI = "Trại Tôm Giống Huy Hoàng";
/* ten, ngan (tên gọn trong dải chọn), kenh, doc (video dọc), cau */
const V = {
  "pAtPcEOjQQQ": { ten: "Tôm càng xanh bố mẹ", ngan: "Tôm bố mẹ", kenh: TRAI, doc: 1 },
  "GHylXj5Scd4": { ten: "Giai đoạn ấu trùng tôm toàn đực", ngan: "Ấu trùng", kenh: TRAI, doc: 1 },
  "i3S8tlxs69c": { ten: "Ấu trùng ở trại", ngan: "Trại ấu trùng", kenh: TRAI, doc: 1 },
  "UDujM3PWX-o": { ten: "Post tôm càng xanh toàn đực", ngan: "Post toàn đực", kenh: TRAI, doc: 1 },
  "lKaYTVbeupQ": { ten: "Tôm giống càng xanh toàn đực", ngan: "Giống toàn đực", kenh: TRAI, doc: 1 },
  "mMc1RBlcQRk": { ten: "Tôm con trong thau", ngan: "Trong thau", kenh: TRAI, doc: 1 },
  "47A8TwuopuM": { ten: "Tôm con trong ca", ngan: "Trong ca", kenh: TRAI, doc: 1 },
  "ihM3_Yw4X3c": { ten: "Tôm con trong bao", ngan: "Trong bao", kenh: TRAI, doc: 1 },
  "f2mcHuGk3j8": { ten: "Làm thế nào để nuôi tôm càng xanh hiệu quả", kenh: "Truyền Hình Đồng Tháp", cau: "Cách nuôi cho hiệu quả và những chỗ cần để ý." },
  "KN-QiWX7emk": { ten: "Nuôi tôm càng xanh trong ruộng lúa", kenh: "Truyền Hình Đồng Tháp", cau: "Bản tin Khuyến nông ngày 29/6/2021 về nuôi tôm trong ruộng lúa." },
  "BbG-WFZvoWE": { ten: "Kỹ thuật nuôi tôm càng xanh trong ao lót bạt", kenh: "Truyền hình Tây Ninh", cau: "Nuôi trong ao có lót bạt." },
  "QfJ11QHnvkA": { ten: "Mô hình nuôi tôm càng xanh ở vùng tôm - lúa", kenh: "Cần Thơ - Tiếng Dân tộc", cau: "Mô hình nuôi ở vùng làm một vụ tôm, một vụ lúa." },
  "9VMbb8LTrLE": { ten: "Đồng Tháp: tôm càng xanh toàn đực", kenh: "Miền Tây THĐT2", cau: "Giống toàn đực và công nghệ sinh học ở Đồng Tháp." },
  "BZjxY3J76wQ": { ten: "Hướng đi mới từ nuôi tôm càng xanh toàn đực", kenh: "VTC16", cau: "Chuyện làm ăn với tôm càng xanh toàn đực." },
  "7yYSVrP8nHU": { ten: "Phòng trị một số bệnh thường gặp trên tôm", kenh: "VTC16", cau: "Nói về tôm nói chung, không riêng tôm càng xanh." }
};
const xem = id => "https://www.youtube.com/watch?v=" + id;
const PHAT = '<span class="vd-phat" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5Z"/></svg></span>';

module.exports = G => {
  const lay = id => { const v = V[id]; if (!v) throw new Error("không có video " + id); return v; };
  const anh = (id, sizes, ngay) => {
    const v = lay(id), f = w => G + "img/video/" + id + "-" + w + ".webp";
    return '<img src="' + f(v.doc ? 405 : 480) + '"' + (v.doc ? "" : ' srcset="' + f(480) + " 480w, " + f(960) + ' 960w" sizes="' + sizes + '"') +
      ' width="' + (v.doc ? 405 : 480) + '" height="' + (v.doc ? 720 : 270) + '" alt=""' + (ngay ? "" : ' loading="lazy"') + ' decoding="async">';
  };
  const khung = (id, sizes, ngay) => {
    const v = lay(id);
    return '<div class="vd-khung"><a href="' + xem(id) + '" target="_blank" rel="noopener" data-phat="' + id + '" aria-label="Phát video: ' + v.ten + ", kênh " + v.kenh + '">' +
      anh(id, sizes, ngay) + PHAT + "</a></div>";
  };
  const chu = (v, cau) => '<figcaption><b>' + v.ten + '</b><span class="vd-kenh">Kênh: ' + v.kenh + "</span>" + (cau ? '<span class="vd-cau">' + cau + "</span>" : "") + "</figcaption>";
  return {
    video: a => {
      const [id, cau] = a.split("|"), v = lay(id);
      return '<figure class="vd' + (v.doc ? " vd-doc" : "") + '" id="v-' + id + '">' + khung(id, "(min-width: 52em) 40vw, 100vw") + chu(v, cau || v.cau) + "</figure>";
    },
    videoSan: a => {
      const ds = a.split(" "), v = lay(ds[0]);
      return '<div class="vd-san">\n<figure class="vd vd-doc">' + khung(ds[0], "", true) + chu(v) + "</figure>\n" +
        '<ul class="vd-dai" aria-label="Chọn video của trại">\n' + ds.map((id, i) => {
          const x = lay(id);
          return '<li><a href="' + xem(id) + '" target="_blank" rel="noopener" data-chon="' + id + '" data-ten="' + x.ten + '"' + (i ? "" : ' aria-current="true"') + ">" + anh(id, "") + "<span>" + x.ngan + "</span></a></li>";
        }).join("\n") + "\n</ul>\n</div>";
    }
  };
};
module.exports.V = V;
