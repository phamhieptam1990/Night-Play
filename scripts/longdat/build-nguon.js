// Sinh landing/long-dat/nguon/index.html từ data/species.json + zones.json. Chạy: node scripts/longdat/build-nguon.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/long-dat');
const rd = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sp = rd('data/species.json').species, zj = rd('data/zones.json');
const IUCN = { LC: 'Ít quan ngại', NT: 'Sắp bị đe doạ', VU: 'Sắp nguy cấp', EN: 'Nguy cấp', CR: 'Cực kỳ nguy cấp', DD: 'Thiếu dữ liệu', NE: 'Chưa đánh giá' };
const REG = { vn: 'Việt Nam', 'chau-a': 'châu Á', 'chau-au': 'châu Âu', 'chau-phi': 'châu Phi', 'chau-my': 'châu Mỹ', cuc: 'vùng cực', 'bac-ban-cau': 'Bắc bán cầu', 'toan-cau': 'khắp thế giới' };
const link = s => '<a href="' + esc(s.url) + '" rel="noopener">' + esc(s.title) + '</a>';
const num = n => Number(n).toLocaleString('vi-VN');
const rec = k => '<p class="rec"><b>Kỷ lục (' + esc(k.year || k.yearNote) + '):</b> ' + esc(k.value) + (k.note ? '. ' + esc(k.note) : '') + '. ' + k.sources.map(link).join('; ') + '</p>';
const nest = n => '<p class="rec"><b>' + esc(n.title.vi) + ':</b> ' + n.rooms.map(r => esc(r.name.vi) + ' (' + esc(r.role.vi) + ')').join('; ') + '. ' + n.sources.map(link).join('; ') + '</p>';
let body = '';
zj.zones.forEach(z => {
  body += '<h2>' + esc(z.name.vi) + ' <span class="mut">(' + num(z.depth.min) + '-' + num(z.depth.max) + ' m)</span></h2>\n';
  body += '<p class="mut">' + esc(z.desc.vi) + '. Nhiệt độ: ' + esc(z.temperature.vi) + ' Độ ẩm: ' + esc(z.humidity.vi) + ' Ánh sáng: ' + esc(z.light.vi) + (z.estimate ? ' Tầng này là mô tả, không phải số đo.' : '') + ' Nguồn: ' + z.sources.map(link).join('; ') + '.</p>\n';
  if (z.note) body += '<p class="mut">' + esc(z.note.vi) + '</p>\n';
  if (z.record) body += '<p class="rec"><b>Kỷ lục (' + z.record.year + '):</b> ' + esc(z.record.vi) + ' ' + z.record.sources.map(link).join('; ') + '</p>\n';
  sp.filter(s => s.zone === z.id).forEach(s => {
    const d = s.depth;
    body += '<div class="sp"><h3>' + esc(s.name.vi) + ' <span class="badge">' + (s.extinct ? 'Đã tuyệt chủng' : s.iucn + ' - ' + IUCN[s.iucn]) + '</span></h3>\n<div class="sci">' + esc(s.sci) + ' / ' + esc(s.name.en) + '</div>\n';
    const era = s.era ? ' Niên đại: ' + esc(s.era.period.vi) + ', khoảng ' + num(s.era.ma.from) + (s.era.ma.to !== s.era.ma.from ? '-' + num(s.era.ma.to) : '') + ' triệu năm trước.' : '';
    body += '<div class="mut">' + REG[s.region].replace(/^./, c => c.toUpperCase()) + (s.park ? ', ' + esc(s.park) : '') + '. Độ sâu ' + num(d.min) + '-' + num(d.max) + ' m (' + (d.est ? 'ước tính' : 'có nguồn') + ').' + era + ' ' + esc(s.size.note || '') + '</div>\n';
    if (s.adapt) body += '<p class="rec"><b>Thích nghi:</b> ' + esc(s.adapt.vi) + (s.relative ? ' <b>So sánh:</b> ' + esc(s.relative.vi) : '') + '</p>\n';
    if (s.nest) body += nest(s.nest) + '\n';
    if (s.kyLuc) body += rec(s.kyLuc) + '\n';
    body += '<ul>' + s.sources.map(x => '<li>' + link(x) + '</li>').join('') + '</ul></div>\n';
  });
});
body += '<h2>Điểm gặp gỡ</h2>\n';
zj.encounters.forEach(e => {
  body += '<div class="sp"><h3>' + esc(e.name.vi) + '</h3><div class="mut">' + esc(e.desc.vi) + '</div><ul>' + e.sources.map(x => '<li>' + link(x) + '</li>').join('') + '</ul></div>\n';
});
// ghi công mô hình 3D và ảnh môi trường
const byId = Object.fromEntries(sp.map((s) => [s.id, s.name.vi]));
const credit = (m) => '<li>' + esc(byId[m.speciesId] || m.speciesId) + ': <a href="' + esc(m.url) + '" rel="noopener">' + esc(m.title) + '</a> của ' + esc(m.author) + ', ' + esc(m.license) +
  (m.note ? '. ' + esc(m.note.vi) : '') + '</li>';
body += '<h2>Mô hình 3D sinh vật</h2>\n<p class="mut">Đã tối ưu (giảm tam giác, nén ảnh) so với bản gốc.</p>\n<ul>' + rd('data/models.json').map(credit).join('') + '</ul>\n';
body += '<h2>Mô hình cho cảnh "Dựng lại"</h2>\n<p class="mut">Cảnh quá khứ là hình dựng lại để minh hoạ, không phải ảnh chụp hay số đo.</p>\n<ul>' +
  rd('data/era-models.json').map(credit).join('') + '</ul>\n';
const ph = [['excavated_soil_wall', 'vách đất'], ['brown_mud_rocks_01', 'nền đất sỏi'], ['rock_face_03', 'đá hang'], ['cliff_side', 'đá phân tầng'],
  ['namaqualand_boulder_02', 'tảng đá'], ['namaqualand_stones_01', 'đá vụn']];
body += '<h2>Ảnh bề mặt và đá trong hang</h2>\n<p class="mut">Poly Haven, giấy phép CC0.</p>\n<ul>' +
  ph.map(([id, n]) => '<li>' + n + ': <a href="https://polyhaven.com/a/' + id + '" rel="noopener">' + id + '</a></li>').join('') + '</ul>\n';
const nvn = sp.filter(s => s.region === 'vn').length, nfo = sp.filter(s => s.zone === 'hoa-thach').length;
const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Nguồn và giấy phép — Khám Phá Lòng Đất</title>
<meta name="description" content="Nguồn dữ liệu từng loài sống dưới đất và trong hang, các tầng độ sâu, kỷ lục và giấy phép dùng trong trang Khám Phá Lòng Đất.">
<link rel="stylesheet" href="nguon.css">
</head>
<body>
<main>
<a class="back" href="../">← Khám Phá Lòng Đất</a>
<h1>Nguồn và giấy phép</h1>
<p class="mut">${sp.length} loài (${nvn} loài ở Việt Nam, ${nfo} loài hoá thạch), xếp theo tầng độ sâu. Mỗi loài có liên kết tới nguồn dữ liệu.</p>

<h2>Nguyên tắc</h2>
<div class="card">
<ul>
<li>Phân loại và hạng IUCN lấy từ GBIF (hạng IUCN gắn trong GBIF); kèm liên kết tìm trên IUCN Red List để đối chiếu. Loài hoá thạch không có hạng IUCN.</li>
<li>Kỷ lục (tuổi thọ, kích thước hang, độ sâu hang, số lượng dơi) chỉ ghi khi có nguồn đã đọc, kèm năm. Số khác nhau giữa các nguồn được ghi rõ (ví dụ chiều dài Sơn Đoòng, độ sâu hang Veryovkina).</li>
<li>Độ sâu ghi "ước tính" là khoảng theo tập tính của loài, không phải số đo. Với hoá thạch, độ sâu trên cột địa tầng chỉ để minh hoạ.</li>
<li>Tuổi thọ olm khoảng 100 năm là ước tính từ một đàn nuôi nhốt (Voituron và cs., 2011), không phải con vật thật sự sống tới tuổi đó.</li>
<li>Niên đại hoá thạch lấy từ bảo tàng (Smithsonian, Natural History Museum London, AMNH, La Brea Tar Pits); đơn vị triệu năm, khoảng ước tính.</li>
<li>Nhiệt độ, độ ẩm trong hang chỉ ghi số có nguồn (hang Mammoth, NPS). Số của Sơn Đoòng là của một công ty tour, không phải khảo sát khoa học.</li>
<li>Cấu tạo tổ (kiến, mối, chó đồng cỏ, lửng) dựa trên nghiên cứu nêu ở từng loài; hình cắt ngang chỉ là mô phỏng.</li>
<li>Wikipedia chỉ dùng để đối chiếu, không chép nguyên văn.</li>
<li>Hạng Sách Đỏ Việt Nam chỉ ghi khi đã xác minh với bản chính; hiện chưa có loài nào được ghi.</li>
<li>Vườn quốc gia chỉ ghi khi loài thật sự được ghi nhận ở đó (chỉ có dơi mũi lá Stoliczka ở Sơn Đoòng).</li>
<li>Âm thanh (khi có): chỉ CC0, phạm vi công cộng, CC BY, CC BY-SA. Linh vật Chuột Chũi Con do dự án tự vẽ (<code>img/NGUON.md</code>).</li>
<li>Hoạt ảnh động vật chỉ là mô phỏng.</li>
</ul>
</div>
${body}
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(root, 'nguon/index.html'), html);
console.log('✓ nguon/index.html (' + html.split('\n').length + ' dòng)');
