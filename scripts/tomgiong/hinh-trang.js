/* Hình SVG riêng cho từng trang con. */
"use strict";
const { tom, conTom } = require("./hinh.js");
const thucAn = require("../../landing/tomgionghuyhoang/js/tinh/thuc-an.js");
const svg = (cls, vb, nhan, than) => '<svg class="' + cls + '" viewBox="' + vb + '"' + (nhan ? ' role="img" aria-label="' + nhan + '"' : ' aria-hidden="true"') + ">" + than + "</svg>";
const so = (n, x, y) => '<g class="moc"><circle cx="' + x + '" cy="' + y + '" r="32"/><text x="' + x + '" y="' + (y + 14) + '">' + n + "</text></g>";
const XANH = { than: "var(--tom-than)", dam: "var(--tom-dam)", cang: "var(--tom-cang)", rau: "var(--tom-rau)" };
const TRONG = { than: "color-mix(in srgb, var(--sang2) 50%, transparent)", dam: "color-mix(in srgb, var(--sang2) 62%, transparent)", cang: "var(--sang2)", rau: "var(--sang)" };

/* Hai bể cạnh nhau: đàn đều cỡ và đàn lệch cỡ */
function haiDan() {
  const be = (x, co) => '<g transform="translate(' + x + ' 0)"><rect class="be" x="0" y="0" width="470" height="520" rx="24"/>' +
    co.map((s, i) => conTom(130 + (i % 2) * 200 + (i % 3) * 14, 75 + i * 64, s, i % 2 ? 6 : -7)).join("") + "</g>";
  return svg("hai-dan", "0 0 1000 520", "Bể bên trái tôm con đều cỡ, nên bắt. Bể bên phải con lớn con nhỏ, nên hỏi lại.",
    be(0, [.42, .42, .43, .42, .41, .42, .42]) + be(530, [.6, .24, .5, .2, .56, .28, .18]));
}
/* Bám thành bể */
const thanhBe = () => svg("ve", "0 0 500 360", "Tôm con bám trên thành bể",
  '<rect class="be" width="500" height="360" rx="20"/><path class="thanh" d="M70 0v360M430 0v360"/>' +
  [[100, 60, 90], [102, 150, 84], [98, 246, 96], [400, 90, -90], [398, 200, -84], [402, 300, -94]].map(t => conTom(t[0], t[1], .28, t[2])).join(""));
/* Lội ngược dòng: dòng chảy sang trái, đầu tôm quay sang phải */
const nguocDong = () => svg("ve", "0 0 500 360", "Dòng nước chảy một chiều, tôm khoẻ quay đầu lội ngược lại",
  '<rect class="be" width="500" height="360" rx="20"/><g class="dong">' + [60, 130, 210, 300].map(y => '<path d="M470 ' + y + "c-60-20-110 20-170 0s-110 20-170 0-70 0-90 0m22-18-22 18 22 18" + '"/>').join("") + "</g>" +
  [[150, 96], [330, 170], [200, 254], [390, 318]].map(t => conTom(t[0], t[1], .32, -3)).join(""));
/* Ruột đầy: hai con trong suốt, một con ruột liền, một con ruột đứt quãng */
function ruot() {
  const con = (y, day) => '<g transform="translate(40 ' + y + ')">' + tom(TRONG) + '<path class="ruot' + (day ? "" : " rong") + '" d="M300 96C250 82 200 92 160 104S112 122 90 144"/></g>';
  return svg("ve", "0 0 500 440", "Con trên ruột đầy, liền một đường. Con dưới ruột đứt quãng.", '<rect class="be" width="500" height="440" rx="20"/>' + con(0, true) + con(214, false));
}
/* Thước 10 mm và tôm con 7–8 mm */
function thuoc() {
  let v = "";
  for (let i = 0; i <= 10; i++) v += '<path d="M' + (50 + i * 90) + " 240v" + (i % 5 ? 34 : 56) + '"/>';
  return svg("thuoc", "0 0 1000 356", "Tôm con mới thành hình dài khoảng 7 tới 8 mi li mét, ngắn hơn một đốt ngón tay",
    '<g transform="translate(56 -20) scale(1.62)">' + tom(XANH) + '</g><g class="vach">' + v + '<path d="M50 240h900"/></g><g class="chu-thuoc"><text x="50" y="338">0</text><text x="500" y="338">5</text><text x="958" y="338" text-anchor="end">10 mm</text></g>');
}
/* Tôm toàn đực: một tôm bố, ba tôm "cái giả" */
const toanDuc = () => svg("toan-duc", "0 0 900 420", "Ghép một tôm đực với ba tôm cái giả",
  conTom(230, 200, 1.1, 0, XANH) + [[690, 80], [690, 210], [690, 340]].map(t => conTom(t[0], t[1], .5, 180)).join("") + '<path class="noi" d="M470 210h50c40 0 40-130 80-130M520 210h80M520 210c40 0 40 130 80 130"/>');

/* 24 ngày: tôm lớn dần theo mốc */
const tomLon = co => svg("lon-dan", "0 0 400 " + Math.round(210 * co), "", '<g transform="scale(' + co + ')">' + tom() + "</g>");
/* Cột thức ăn 28 ngày cho 100.000 con */
function cotAn() {
  const r = thucAn(100000);
  return '<div class="bieu" role="img" aria-label="Lượng thức ăn mỗi ngày tăng dần: tuần 1 từ 1,2 tới 1,8 kg, tuần 2 từ 2 tới 3,2 kg, tuần 3 từ 3,5 tới 5,3 kg, tuần 4 từ 5,8 tới 8,8 kg">' +
    r.tuan.map((t, i) => '<figure><div class="cot-tuan">' + r.ngay.slice(i * 7, i * 7 + 7).map(x => '<i style="height:' + Math.round(x / 8.8 * 100) + '%"></i>').join("") +
      "</div><figcaption><b>Tuần " + (i + 1) + "</b>" + String(t.tu.toFixed(1)).replace(".", ",") + "–" + String(t.den.toFixed(1)).replace(".", ",") + " kg</figcaption></figure>").join("") + "</div>";
}

/* Mặt cắt ao đất */
function aoCat() {
  let voi = "";
  for (let x = 205; x < 800; x += 26) voi += '<circle cx="' + x + '" cy="' + (424 + (x % 3) * 3) + '" r="4"/>';
  return svg("mat-cat", "0 0 1000 560", "Mặt cắt ao: nước ở trên, độ trong 30 tới 40 phân; đáy còn lớp bùn 15 tới 20 phân; vôi rải trên đáy; bờ hai bên",
    '<path class="dat" d="M0 110h90l150 330h520l150-330h90v450H0Z"/><path class="nuoc" d="M104 140c130-20 260 20 396 0s266-20 396 0L768 420H232Z"/>' +
    '<path class="bun" d="M232 420h536l-8 20H240Z"/><g class="voi">' + voi + '</g><path class="co" d="M0 110h90M910 110h90"/>' +
    '<path class="day-do" d="M640 144v150"/><g class="dia"><circle cx="640" cy="316" r="30"/><path d="M640 286v60M610 316h60"/></g>' +
    '<g transform="translate(360 330) scale(.45) translate(-200 -110)">' + tom() + '</g><g transform="translate(520 385) scale(-.32 .32) translate(-200 -110)">' + tom() + "</g>" +
    so(1, 640, 230) + so(2, 500, 492) + so(3, 190, 372) + so(4, 926, 66));
}
/* Mặt cắt ruộng lúa có mương bao */
function ruongCat() {
  let lua = "";
  for (let x = 300; x <= 700; x += 34) lua += "M" + x + " 250q-6-60-22-84M" + x + " 250v-96M" + x + " 250q6-60 22-84";
  return svg("mat-cat", "0 0 1000 500", "Mặt cắt ruộng lúa: mương bao hai bên rộng 3 tới 4 mét, sâu 0,8 tới 1 mét, ruộng lúa ở giữa, lưới rào trên bờ",
    '<path class="dat" d="M0 170h80l40 230h120l40-150h440l40 150h120l40-230h80v330H0Z"/><path class="nuoc" d="M86 205c150-14 270 14 414 0s264-14 414 0L880 400H760l-40-150H280l-40 150H120Z"/>' +
    '<path class="lua" d="' + lua + '"/><path class="luoi" d="M20 170V70M66 170V70M934 170V70M980 170V70M20 82h46M20 106h46M20 130h46M20 154h46M934 82h46M934 106h46M934 130h46M934 154h46"/>' +
    '<g transform="translate(180 356) scale(.34) translate(-200 -110)">' + tom() + '</g><g transform="translate(820 340) scale(-.34 .34) translate(-200 -110)">' + tom() + "</g>" +
    '<path class="do" d="M92 448h180M92 432v32M272 432v32M958 205v195"/>' + so(1, 182, 448) + so(2, 910, 440) + so(3, 66, 40) + so(4, 500, 320));
}

/* Con tôm lớn chỉ chỗ bệnh: mỗi vùng ứng với một bệnh */
function tomBenh() {
  const vung = (n, than) => '<g class="vung" data-vung="' + n + '">' + than + "</g>";
  const c = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
  const moc = (n, x, y) => '<g class="moc" data-vung="' + n + '"><circle cx="' + x + '" cy="' + y + '" r="11"/><text x="' + x + '" y="' + (y + 5) + '">' + n + "</text></g>";
  return svg("tom-benh", "0 0 410 230", "Con tôm, có đánh số chỗ thấy dấu hiệu của năm bệnh", tom() +
    vung(1, '<ellipse class="duc" cx="160" cy="110" rx="75" ry="28" transform="rotate(-20 160 110)"/><path class="duc" d="M92 140c-30 2-52 16-64 34 24 0 44-4 58-10l-20 30c22-6 38-20 46-38Z"/>') +
    vung(2, '<g class="dom">' + c(262, 88, 5) + c(286, 104, 4) + c(214, 100, 6) + c(186, 92, 4) + c(236, 122, 4) + c(150, 108, 5) + "</g>") +
    vung(3, '<g class="mon">' + c(256, 174, 8) + c(216, 190, 7) + c(304, 170, 7) + c(391, 153, 9) + c(96, 22, 6) + c(394, 40, 6) + "</g>") +
    vung(4, '<path class="mang" d="M252 98c14-10 40-6 50 6-6 18-24 26-46 22-10-8-12-20-4-28Z"/>') +
    vung(5, '<g class="bam">' + [[336, 72], [350, 66], [364, 62], [234, 176], [242, 166], [176, 150], [160, 156], [52, 172], [66, 166], [44, 180]].map(p => c(p[0], p[1], 3)).join("") + "</g>") +
    moc(1, 128, 96) + moc(2, 214, 62) + moc(3, 370, 180) + moc(4, 276, 134) + moc(5, 350, 40));
}

/* Tôm mẹ ôm trứng đóng bao: chuỳ luồn ống nhựa, càng bọc ống */
function meTrung() {
  let trung = "";
  for (let i = 0; i < 46; i++) trung += '<circle cx="' + (146 + (i * 29) % 80 + (i % 3) * 3) + '" cy="' + (132 + (i * 13) % 26) + '" r="6"/>';
  return svg("me-trung", "-50 -90 540 390", "Tôm mẹ ôm trứng trong bao: mũi chuỳ luồn ống nhựa, càng bọc ống, mỗi bao một con",
    '<path class="tui" d="M20-30C80-70 360-72 420-30C470 20 470 220 420 262C360 292 80 292 20 262C-30 220-30 20 20-30Z"/><path class="muc" d="M-8 8c70-16 130 14 230 0s160-14 228 0v212c-6 56-60 66-228 66S-2 276-8 220Z"/>' +
    tom() + '<g class="trung">' + trung + '</g><path class="ong" d="M320 84l68-26"/><path class="ong to" d="M318 162l40-3M366 146l24-9"/><path class="thun" d="M186-52c14-16 40-16 54 0"/>' +
    '<g class="moc"><circle cx="398" cy="26" r="20"/><text x="398" y="35">1</text><circle cx="352" cy="200" r="20"/><text x="352" y="209">2</text><circle cx="140" cy="206" r="20"/><text x="140" y="215">3</text></g>');
}

module.exports = { haiDan, thanhBe, nguocDong, ruot, thuoc, toanDuc, tomLon, cotAn, aoCat, ruongCat, tomBenh, meTrung };
