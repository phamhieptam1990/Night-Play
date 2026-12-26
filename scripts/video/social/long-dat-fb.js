// Trailer Facebook cho Khám Phá Lòng Đất (nightplay.vn/long-dat): 1080x1920 + 4:5 1080x1350, bìa + carousel + caption. Cảnh quay THẬT từ app (Chrome + GPU, thời gian ảo).
// Cần server tĩnh http://localhost:8123 phục vụ landing/ (`cd landing && python3 -m http.server 8123`). Lõi dùng chung: trailer/.
// Dùng: NODE_PATH=<puppeteer-core+sharp> FFMPEG=<ffmpeg> node scripts/video/social/long-dat-fb.js [video|stills|all] [--reshoot] [--only=9x16|4x5]
const os = require('os'), path = require('path'), fs = require('fs');
const OUT = path.join(__dirname, 'out', 'long-dat-fb'), plan = require('./long-dat-fb/plan.js');
require('./trailer/run.js').run({
  OUT, TMP: path.join(os.tmpdir(), 'long-dat-fb-frames'), site: require('./long-dat-fb/site.js'), accent: '#ffb86b', shade: 0.72, dpr: 1, phoneDpr: 2,
  ASP: { '9x16': { w: 1080, h: 1920, name: 'long-dat-reels-1080x1920' }, '4x5': { w: 1080, h: 1350, name: 'long-dat-feed-1080x1350' } },
  scenes: require('./long-dat-fb/scenes.js'), plan, stills: require('./long-dat-fb/stills.js'),
  end: { bgScene: 'nest', bgFrame: 100, mascot: path.join(__dirname, '..', '..', '..', 'landing', 'long-dat', 'img', 'mascot.svg'), glow: '255,184,107', brand: 'Night Play',
    title: ['Khám Phá', 'Lòng Đất 3D'], url: 'nightplay.vn/long-dat', tag: ['Miễn phí · Không quảng cáo', 'Chạy ngay trên trình duyệt'] },
}).then(() => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'caption-facebook.txt'), fs.readFileSync(path.join(__dirname, 'long-dat-fb', 'caption.txt'), 'utf8'));
  console.log('đã ghi caption');
}).catch((e) => { console.error(e); process.exit(1); });
