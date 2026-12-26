/* Thẻ biểu đồ dùng chung (PLAN §17b). Trang dùng thẻ nào thì nạp css "bieu-do" và js "bieu-do" trong build.js.
   {{bdNhiet lo|hi|vùng|mốc|huong|tên}}
       vùng: "28-31", hoặc nhiều chế độ để bấm đổi: "Dưới 6 giờ=20-25;Lâu hơn=20-22"
       mốc: "12=chết;29.5=vừa;35=sốc" (tối đa 3; bỏ trống thì ghi hai đầu vùng). huong: ngang (mặc định) | doc
   {{bdVong tên|chữ số|đơn vị|lo|hi|tu|den|cỡ}}   vòng cung 270°; cỡ: lon | vua | nho
   {{bdAn số con|tên}}                            đường cong thức ăn 28 ngày, kéo được (mặc định 100000 con) */
"use strict";
const path = require("path");
const DIR = path.join(__dirname, "..", "..", "landing", "tomgionghuyhoang", "js");
const { duong, so } = require(path.join(DIR, "bieu-do.js"));
const thucAn = require(path.join(DIR, "tinh", "thuc-an.js"));
const CUNG = "M20.3 79.7A42 42 0 1 1 79.7 79.7";
const lam = x => Math.round(x * 100) / 100;
const vn = x => so(Number(x));

function nhiet(a) {
  const [lo, hi, vung, moc = "", huong = "ngang", ten = "Nhiệt độ"] = a.split("|");
  const che = vung.split(";").map(s => { const i = s.indexOf("="); return i < 0 ? ["", s] : [s.slice(0, i), s.slice(i + 1)]; });
  const tri = x => lam((x - lo) / (hi - lo) * 100);
  const [tu, den] = che[0][1].split("-").map(Number);
  const ds = moc ? moc.split(";").map(s => s.split("=")) : [[tu, vn(tu) + "°"], [den, vn(den) + "°"]];
  const chon = che.length < 2 ? "" : '<div class="bd-chon" role="group" aria-label="' + ten + '">' + che.map(([t, v], i) =>
    '<button type="button" aria-pressed="' + !i + '" data-vung="' + v + '"><span>' + t + "</span><b>" + v.split("-").map(vn).join("–") + "°C</b></button>").join("") + "</div>";
  return '<div class="bd-nhiet ' + huong + '" data-bd="nhiet" data-vung="' + che[0][1] + '" style="--a:' + tri(tu) + "%;--b:" + tri(den) + "%;--p:" + tri((tu + den) / 2) + '%">\n' +
    chon + '<p class="bd-so" aria-live="polite"><b>' + vn(tu) + "–" + vn(den) + '</b><span>°C</span><small>Vừa đúng</small></p>\n' +
    '<div class="bd-than"><div class="bd-dai"><i class="bd-vung" aria-hidden="true"></i><i class="bd-diem" aria-hidden="true"></i>' +
    '<input type="range" min="' + lo + '" max="' + hi + '" step="0.5" value="' + (tu + den) / 2 + '" aria-label="' + ten + ', kéo để thử"></div>\n' +
    '<div class="bd-moc" aria-hidden="true">' + ds.map(([x, t]) => '<span style="--m:' + tri(x) + '%">' + t + "</span>").join("") + "</div></div>\n</div>";
}

function vong(a) {
  const [ten, chu, donVi, lo, hi, tu, den, co = "vua"] = a.split("|");
  const dau = lam((tu - lo) / (hi - lo) * 100), dai = lam(Math.max(2, (den - tu) / (hi - lo) * 100));
  return '<figure class="bd-vong bd-' + co + '" data-bd="vong" style="--a:' + dau + ";--l:" + dai + '">' +
    '<svg viewBox="0 0 100 100" aria-hidden="true"><path class="bd-ray" d="' + CUNG + '"/><path class="bd-tot" pathLength="100" d="' + CUNG + '"/></svg>' +
    "<figcaption><span>" + ten + "</span> <b>" + chu + "</b> <small>" + donVi + "</small></figcaption></figure>";
}

const an = the => a => {
  const [con = "100000", ten = "Lượng thức ăn mỗi ngày trong tháng đầu"] = a.split("|");
  const r = thucAn(Number(con));
  if (r.loi) throw new Error(r.loi);
  const kg = r.ngay.map(x => Math.round(x * 10) / 10), d = duong(kg);
  const tom = [1, 2, 3].map(n => the.kit("pl-nho-" + n + "|(min-width: 52em) 12vw, 24vw|t" + n)).join("");
  return '<div class="bd-an" data-bd="an" data-kg="' + kg.join(",") + '" style="--x:0%;--y:' + lam(d.diem[0][1] / 4) + '%;--k:.55">\n' +
    '<p class="bd-so" aria-live="polite"><small>Ngày 1</small><b>' + vn(kg[0]) + "</b><span>kg</span></p>\n" +
    '<div class="bd-ho"><svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="bd-nuoc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s1"/><stop offset="1" class="s2"/></linearGradient></defs>' +
    '<path class="bd-vung-nuoc" d="' + d.vung + '"/><path class="bd-net" d="' + d.net + '"/></svg>\n' +
    '<div class="bd-tom" aria-hidden="true">' + tom + '</div><i class="bd-diem" aria-hidden="true"></i>' +
    '<input type="range" min="1" max="28" step="1" value="1" aria-label="Kéo chọn ngày để xem số ký"></div>\n' +
    '<div class="bd-ngay" aria-hidden="true">' + [1, 7, 14, 21, 28].map(n => '<span style="--m:' + lam((n - 1) / 27 * 100) + '%">' + n + "</span>").join("") + "</div>\n" +
    '<p class="an">' + ten + ": " + r.tuan.map((t, i) => "tuần " + (i + 1) + " từ " + vn(t.tu) + " tới " + vn(t.den) + " kg").join(", ") + ".</p>\n</div>";
};
module.exports = the => ({ bdNhiet: nhiet, bdVong: vong, bdAn: an(the) });
