// Sinh landing/bau-troi/nguon/index.html từ data/species.json + zones.json. Chạy: node scripts/bautroi/build-nguon.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/bau-troi');
const rd = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sp = rd('data/species.json').species, zj = rd('data/zones.json');
const IUCN = { LC: 'Ít quan ngại', NT: 'Sắp bị đe doạ', VU: 'Sắp nguy cấp', EN: 'Nguy cấp', CR: 'Cực kỳ nguy cấp', DD: 'Thiếu dữ liệu', NE: 'Chưa đánh giá' };
const REG = { vn: 'Việt Nam', 'chau-a': 'châu Á', 'chau-au': 'châu Âu', 'chau-phi': 'châu Phi', 'chau-my': 'châu Mỹ', cuc: 'vùng cực', 'toan-cau': 'khắp thế giới' };
const FL = { 'vo-canh': 'vỗ cánh', luon: 'lượn theo luồng khí', 'bo-nhao': 'bổ nhào', 'lo-lung': 'đứng yên giữa không trung', luot: 'LƯỢN (không bay chủ động)' };
const link = s => '<a href="' + esc(s.url) + '" rel="noopener">' + esc(s.title) + '</a>';
const num = n => Number(n).toLocaleString('vi-VN');
const rec = k => '<p class="rec"><b>Kỷ lục (' + esc(k.year || k.yearNote) + '):</b> ' + esc(k.value) + (k.note ? '. ' + esc(k.note) : '') + '. ' + k.sources.map(link).join('; ') + '</p>';
const mig = m => '<p class="rec"><b>Di cư:</b> ' + esc(m.route.vi) + (m.km ? ' (khoảng ' + num(m.km) + ' km: ' + esc(m.kmNote.vi) + ')' : '') + '. ' + m.sources.map(link).join('; ') + '</p>';
let body = '';
zj.zones.forEach(z => {
  body += '<h2>' + esc(z.name.vi) + ' <span class="mut">(' + num(z.height.min) + '-' + num(z.height.max) + ' m)</span></h2>\n';
  body += '<p class="mut">' + esc(z.desc.vi) + '. Nhiệt độ ' + z.temperature.minC + ' đến ' + z.temperature.maxC + ' °C, áp suất ' + z.pressure.minKpa + '-' + z.pressure.maxKpa + ' kPa, oxy: ' + esc(z.oxygen.vi) + '. Giá trị là ước tính theo khí quyển chuẩn. Nguồn: ' + z.sources.map(link).join('; ') + '.</p>\n';
  sp.filter(s => s.zone === z.id).forEach(s => {
    const a = s.altitude;
    body += '<div class="sp"><h3>' + esc(s.name.vi) + ' <span class="badge">' + s.iucn + ' - ' + IUCN[s.iucn] + '</span></h3>\n<div class="sci">' + esc(s.sci) + ' / ' + esc(s.name.en) + '</div>\n';
    body += '<div class="mut">' + REG[s.region] + (s.park ? ', ' + esc(s.park) : '') + '. Kiểu bay: ' + FL[s.flight] + '. Độ cao ' + num(a.min) + '-' + num(a.max) + ' m (' + (a.est ? 'ước tính' : 'có nguồn') + '). ' + esc(s.size.note || '') + '</div>\n';
    if (s.kyLuc) body += rec(s.kyLuc) + '\n';
    if (s.migration) body += mig(s.migration) + '\n';
    body += '<ul>' + s.sources.map(x => '<li>' + link(x) + '</li>').join('') + '</ul></div>\n';
  });
});
body += '<h2>Điểm gặp gỡ</h2>\n';
zj.encounters.forEach(e => {
  body += '<div class="sp"><h3>' + esc(e.name.vi) + '</h3><div class="mut">' + esc(e.desc.vi) + '</div><ul>' + e.sources.map(x => '<li>' + link(x) + '</li>').join('') + '</ul></div>\n';
});
const models = rd('models/models.json');
body += '<h2>Mô hình 3D</h2>\n<p class="mut">Đã tối ưu (giảm lưới, nén, có con được tô lại màu theo đúng loài). Trời, mây, cây, làng và nước do dự án tự dựng bằng mã.</p>\n<ul>';
models.forEach(m => { body += '<li>“' + esc(m.title) + '”, ' + esc(m.author) + ', ' + esc(m.license) + '. <a href="' + esc(m.sourceUrl) + '" rel="noopener">Nguồn</a>' + (m.note ? '. ' + esc(m.note) : '')
  + (m.reference ? '. Ảnh tham khảo màu: <a href="' + esc(m.reference.sourceUrl) + '" rel="noopener">“' + esc(m.reference.title) + '”</a>, '
    + esc(m.reference.author) + ', ' + esc(m.reference.license) : '') + '</li>\n'; });
body += '</ul>\n';
const photos = rd('data/photos.json');
body += '<h2>Ảnh chụp thật trong phim</h2>\n<p class="mut">Loài chưa có mô hình 3D đúng loài dùng ảnh từ Wikimedia Commons (đã thu nhỏ).</p>\n<ul>';
sp.filter(s => photos[s.id] && !s.model).forEach(s => { body += '<li>' + esc(s.name.vi) + ': ' + photos[s.id].map(p => '<a href="' + esc(p.sourceUrl)
  + '" rel="noopener">' + esc(p.author.replace(/\s*\(.*$/, '').slice(0, 80) || p.author.slice(0, 80)) + '</a> (' + esc(p.license) + ')').join('; ') + '</li>\n'; });
body += '</ul>\n';
const A = (url, title) => link({ url, title });
body += '<h2>Cảnh núi và trời sao</h2>\n<ul>'
  + '<li>Địa hình núi (vùng Everest và dãy Hoàng Liên Sơn): ' + A('https://registry.opendata.aws/terrain-tiles/', 'Terrain Tiles (Mapzen, AWS Open Data)')
  + ', dữ liệu độ cao SRTM và GMTED2010 của NASA/USGS (phạm vi công cộng). Trong cảnh, tỉ lệ đứng được chỉnh cho dễ nhìn.</li>\n'
  + '<li>Vân đá, rêu, tuyết (CC0, Poly Haven): ' + [['rock_face_03', 'Rock Face 03'], ['aerial_rocks_02', 'Aerial Rocks 02'], ['snow_field_aerial', 'Snow Field Aerial']]
    .map(([id, n]) => A('https://polyhaven.com/a/' + id, n)).join(', ') + '.</li>\n'
  + '<li>Chòm sao: vị trí các sao sáng theo toạ độ J2000 (danh mục sao Hipparcos). Đây là cảnh trang trí, không mô phỏng giờ và ngày bạn đang xem.</li></ul>\n';
const nvn = sp.filter(s => s.region === 'vn').length;
const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Nguồn và giấy phép — Khám Phá Bầu Trời</title>
<meta name="description" content="Nguồn dữ liệu từng loài biết bay, các tầng độ cao, kỷ lục bay và giấy phép dùng trong trang Khám Phá Bầu Trời.">
<link rel="stylesheet" href="nguon.css">
</head>
<body>
<main>
<a class="back" href="../">← Khám Phá Bầu Trời</a>
<h1>Nguồn và giấy phép</h1>
<p class="mut">${sp.length} loài (${nvn} loài ở Việt Nam), xếp theo tầng độ cao. Mỗi loài có liên kết tới nguồn dữ liệu.</p>

<h2>Nguyên tắc</h2>
<div class="card">
<ul>
<li>Phân loại và hạng IUCN lấy từ GBIF (hạng IUCN gắn trong GBIF); kèm liên kết tìm trên IUCN Red List để đối chiếu.</li>
<li>Kỷ lục (độ cao, tốc độ, quãng bay) chỉ ghi khi có nguồn đã đọc, kèm năm. Số gây tranh cãi được ghi rõ là chưa kiểm chứng (ví dụ tốc độ bổ nhào của cắt lớn).</li>
<li>Độ cao ghi "ước tính" là khoảng theo tập tính của loài, không phải số đo. Chỉ độ cao ghi "có nguồn" mới là số đo.</li>
<li>Nhiệt độ, áp suất, oxy từng tầng là ước tính theo khí quyển chuẩn (NASA Glenn); thời tiết thực tế khác.</li>
<li>Loài lượn (cá chuồn, rắn bay, sóc bay) được ghi rõ là lượn, không phải bay chủ động.</li>
<li>Wikipedia chỉ dùng để đối chiếu, không chép nguyên văn.</li>
<li>Hạng Sách Đỏ Việt Nam chỉ ghi khi đã xác minh với bản chính; hiện chưa có loài nào được ghi.</li>
<li>Vườn quốc gia chỉ ghi khi loài thật sự được ghi nhận ở đó.</li>
<li>Âm thanh (khi có): chỉ CC0, phạm vi công cộng, CC BY, CC BY-SA. Linh vật Chim Nhạn Con do dự án tự vẽ (<code>img/NGUON.md</code>).</li>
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
