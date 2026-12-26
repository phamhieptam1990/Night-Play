// Trailer Facebook cho Khám Phá Bầu Trời (nightplay.vn/bau-troi): 1080x1920 + 4:5 1080x1350, bìa + carousel + caption. Cảnh quay THẬT từ app (Chrome + GPU, thời gian ảo).
// Cần server tĩnh http://localhost:8123 phục vụ landing/ (`cd landing && python3 -m http.server 8123`). Lõi dùng chung: trailer/.
// Dùng: NODE_PATH=<puppeteer-core+sharp> FFMPEG=<ffmpeg> node scripts/video/social/bau-troi-fb.js [video|stills|all] [--reshoot] [--only=9x16|4x5]
const os = require('os'), path = require('path'), fs = require('fs');
const OUT = path.join(__dirname, 'out', 'bau-troi-fb'), plan = require('./bau-troi-fb/plan.js');
require('./trailer/run.js').run({
  OUT, TMP: path.join(os.tmpdir(), 'bau-troi-fb-frames'), site: require('./bau-troi-fb/site.js'), accent: '#8fd3ff', shade: 0.72, dpr: 1, phoneDpr: 2,
  ASP: { '9x16': { w: 1080, h: 1920, name: 'bau-troi-reels-1080x1920' }, '4x5': { w: 1080, h: 1350, name: 'bau-troi-feed-1080x1350' } },
  scenes: require('./bau-troi-fb/scenes.js'), plan, stills: require('./bau-troi-fb/stills.js'),
  end: { bgScene: 'cloud', bgFrame: 100, mascot: path.join(__dirname, '..', '..', '..', 'landing', 'bau-troi', 'img', 'mascot.svg'), glow: '143,211,255', brand: 'Night Play',
    title: ['Khám Phá', 'Bầu Trời 3D'], url: 'nightplay.vn/bau-troi', tag: ['Miễn phí · Không quảng cáo', 'Chạy ngay trên trình duyệt'] },
}).then(() => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'caption-facebook.txt'), fs.readFileSync(path.join(__dirname, 'bau-troi-fb', 'caption.txt'), 'utf8'));
  console.log('đã ghi caption');
}).catch((e) => { console.error(e); process.exit(1); });
