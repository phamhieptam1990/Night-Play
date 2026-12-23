// Sinh landing/dai-duong/nguon/index.html từ data/species.json + zones.json. Chạy: node scripts/daiduong/build-nguon.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/dai-duong');
const rd = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sp = rd('data/species.json').species, zones = rd('data/zones.json').zones;
const IUCN = { LC: 'Ít quan ngại', NT: 'Sắp bị đe doạ', VU: 'Sắp nguy cấp', EN: 'Nguy cấp', CR: 'Cực kỳ nguy cấp', DD: 'Thiếu dữ liệu', NE: 'Chưa đánh giá' };
const link = s => '<a href="' + esc(s.url) + '" rel="noopener">' + esc(s.title) + '</a>';
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const rec = k => {
  const v = k.value;
  const sub = k.genusRecord ? '<br>Kỷ lục cá nói chung: ' + fmt(k.genusRecord.value) + ' m (' + esc(k.genusRecord.year) + '). ' + esc(k.genusRecord.note) + ' ' + k.genusRecord.sources.map(link).join('; ') : '';
  return '<p class="rec"><b>Kỷ lục (' + esc(k.year) + '):</b> ' + (typeof v === 'number' ? fmt(v) + ' ' + esc(k.unit || '') : esc(v)) + (k.note ? '. ' + esc(k.note) : '') + '. ' + k.sources.map(link).join('; ') + sub + '</p>';
};
let body = '';
zones.forEach(z => {
  const list = sp.filter(s => s.zone === z.id);
  body += '<h2>' + esc(z.name.vi) + ' <span class="mut">(' + fmt(z.depth.min) + '-' + fmt(z.depth.max) + ' m)</span></h2>\n';
  body += '<p class="mut">Độ sâu vùng: ' + z.sources.map(link).join('; ') + '. Nhiệt độ và áp suất là ước tính.</p>\n';
  list.forEach(s => {
    body += '<div class="sp"><h3>' + esc(s.name.vi) + ' <span class="badge">' + s.iucn + ' - ' + IUCN[s.iucn] + '</span></h3>\n<div class="sci">' + esc(s.sci) + ' / ' + esc(s.name.en) + '</div>\n';
    body += '<div class="mut">Độ sâu ' + fmt(s.depth.min) + '-' + fmt(s.depth.max) + ' m' + (s.size.note ? '. ' + esc(s.size.note) : '') + '</div>\n';
    if (s.kyLuc) body += rec(s.kyLuc) + '\n';
    body += '<ul>' + s.sources.map(x => '<li>' + link(x) + '</li>').join('') + '</ul></div>\n';
  });
});
const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Nguồn và giấy phép — Khám Phá Đại Dương</title>
<meta name="description" content="Nguồn dữ liệu từng loài sinh vật biển, kỷ lục độ sâu và giấy phép dùng trong trang Khám Phá Đại Dương.">
<link rel="stylesheet" href="nguon.css">
</head>
<body>
<main>
<a class="back" href="../">← Khám Phá Đại Dương</a>
<h1>Nguồn và giấy phép</h1>
<p class="mut">${sp.length} loài sinh vật biển, xếp theo vùng độ sâu. Mỗi loài có liên kết tới nguồn dữ liệu; mọi kỷ lục có kèm năm và nguồn.</p>

<h2>Nguyên tắc</h2>
<div class="card">
<ul>
<li>Phân loại và hạng bảo tồn IUCN lấy từ GBIF và WoRMS; số liệu độ sâu, kích thước cá từ FishBase; cá voi, rùa từ NOAA Fisheries.</li>
<li>Wikipedia chỉ dùng để đối chiếu, không chép nguyên văn.</li>
<li>Hạng Sách Đỏ Việt Nam chỉ ghi khi đã xác minh với bản chính; hiện chưa có loài nào được ghi.</li>
<li>Độ sâu là khoảng ghi nhận hoặc thường gặp, không phải giới hạn tuyệt đối. Nhiệt độ và áp suất từng vùng là ước tính.</li>
<li>Ảnh, âm thanh, mô hình 3D: chỉ CC0, phạm vi công cộng, CC BY, CC BY-SA, không dùng loại cấm thương mại. Hiện linh vật Rùa Sóng do dự án tự vẽ; danh sách tệp ở <code>img/NGUON.md</code>.</li>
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
