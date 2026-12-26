// Sinh landing/rung-xanh/nguon/index.html từ data/species.json + zones.json. Chạy: node scripts/rungxanh/build-nguon.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/rung-xanh');
const rd = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sp = rd('data/species.json').species, zones = rd('data/zones.json').zones;
const IUCN = { LC: 'Ít quan ngại', NT: 'Sắp bị đe doạ', VU: 'Sắp nguy cấp', EN: 'Nguy cấp', CR: 'Cực kỳ nguy cấp', DD: 'Thiếu dữ liệu', NE: 'Chưa đánh giá' };
const REG = { vn: 'Việt Nam', amazon: 'Amazon', 'chau-phi': 'châu Phi', taiga: 'taiga' };
const link = s => '<a href="' + esc(s.url) + '" rel="noopener">' + esc(s.title) + '</a>';
const rec = k => '<p class="rec"><b>Mốc (' + esc(k.year) + '):</b> ' + esc(k.value) + (k.note ? '. ' + esc(k.note) : '') + '. ' + k.sources.map(link).join('; ') + '</p>';
let body = '';
zones.forEach(z => {
  const list = sp.filter(s => s.zone === z.id);
  body += '<h2>' + esc(z.name.vi) + ' <span class="mut">(' + z.height.min + '-' + z.height.max + ' m)</span></h2>\n';
  body += '<p class="mut">' + esc(z.light.vi) + '. Độ ẩm: ' + esc(z.humidity.vi) + '. Nguồn: ' + z.sources.map(link).join('; ') + '. Độ cao từng tầng là ước tính.</p>\n';
  list.forEach(s => {
    body += '<div class="sp"><h3>' + esc(s.name.vi) + ' <span class="badge">' + s.iucn + ' - ' + IUCN[s.iucn] + '</span></h3>\n<div class="sci">' + esc(s.sci) + ' / ' + esc(s.name.en) + '</div>\n';
    body += '<div class="mut">' + REG[s.region] + (s.park ? ', ' + esc(s.park) : '') + '. Độ cao ' + s.height.min + '-' + s.height.max + ' m. ' + esc(s.size.note || '') + '</div>\n';
    if (s.kyLuc) body += rec(s.kyLuc) + '\n';
    body += '<ul>' + s.sources.map(x => '<li>' + link(x) + '</li>').join('') + '</ul></div>\n';
  });
});
// ghi công mô hình 3D và ảnh (loài chưa có mô hình)
const models = rd('models/models.json'), photos = rd('data/photos.json');
const names = Object.fromEntries(sp.map((s) => [s.id, s.name.vi]));
const cred = (id, o) => '<li><b>' + esc(names[id]) + ':</b> “' + esc(o.title) + '” — ' + esc(o.author) + ', ' + esc(o.license) + '. ' + link({ url: o.sourceUrl, title: 'nguồn' })
  + (o.note ? ' ' + esc(o.note) : '') + (o.modified ? ' Đã chỉnh sửa.' : '')
  + (o.reference ? ' Ảnh tham khảo màu: “' + esc(o.reference.title) + '” — ' + esc(o.reference.author) + ', ' + esc(o.reference.license) + '. '
    + link({ url: o.reference.sourceUrl, title: 'ảnh' }) : '') + '</li>';
body += '<h2>Mô hình 3D</h2>\n<ul>' + models.filter((m) => names[m.speciesId]).map((m) => cred(m.speciesId, m)).join('\n') + '</ul>\n';
body += '<h2>Ảnh thật</h2>\n<p class="mut">Loài chưa có mô hình 3D đúng thì không đưa vào cảnh; thẻ loài dùng ảnh từ Wikimedia Commons (đã thu nhỏ).</p>\n<ul>'
  + Object.entries(photos).map(([id, p]) => cred(id, p)).join('\n') + '</ul>\n';
const nvn = sp.filter(s => s.region === 'vn').length;
const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Nguồn và giấy phép — Khám Phá Rừng Xanh</title>
<meta name="description" content="Nguồn dữ liệu từng loài động vật rừng, tầng rừng và giấy phép dùng trong trang Khám Phá Rừng Xanh.">
<link rel="stylesheet" href="nguon.css">
</head>
<body>
<main>
<a class="back" href="../">← Khám Phá Rừng Xanh</a>
<h1>Nguồn và giấy phép</h1>
<p class="mut">${sp.length} loài (${nvn} loài ở Việt Nam), xếp theo tầng rừng. Mỗi loài có liên kết tới nguồn dữ liệu.</p>

<h2>Nguyên tắc</h2>
<div class="card">
<ul>
<li>Phân loại và hạng bảo tồn IUCN lấy từ GBIF (qua hạng IUCN gắn trong GBIF); kèm liên kết tìm trên IUCN Red List để đối chiếu.</li>
<li>Các tầng rừng và ánh sáng nền rừng theo Mongabay. Độ cao từng tầng và kích thước loài là ước tính.</li>
<li>Wikipedia chỉ dùng để đối chiếu, không chép nguyên văn.</li>
<li>Hạng Sách Đỏ Việt Nam chỉ ghi khi đã xác minh với bản chính; hiện chưa có loài nào được ghi.</li>
<li>Vườn quốc gia chỉ ghi khi loài thật sự được ghi nhận ở đó.</li>
<li>Âm thanh: chỉ CC0, phạm vi công cộng, CC BY, CC BY-SA; từng bản ghi có tác giả và giấy phép trong <code>audio/sounds.json</code>. Linh vật Cu Li Con do dự án tự vẽ (<code>img/NGUON.md</code>).</li>
<li>Hoạt ảnh động vật chỉ là mô phỏng.</li>
<li>Cảnh rừng 3D (vỏ cây, đất, lá, dương xỉ, khúc gỗ, đá rêu) dùng bản quét CC0 của <a href="https://polyhaven.com" rel="noopener">Poly Haven</a> và <a href="https://ambientcg.com" rel="noopener">ambientCG</a>; là rừng minh hoạ, không phải một khu rừng cụ thể.</li>
</ul>
</div>
${body}
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(root, 'nguon/index.html'), html);
console.log('✓ nguon/index.html (' + html.split('\n').length + ' dòng)');
