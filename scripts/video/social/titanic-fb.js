// Trailer Facebook cho Khám Phá Titanic (nightplay.vn/titanic): video 1080x1920 + 4:5 1080x1350, khung kiểm. Mọi cảnh QUAY THẬT từ app (Chrome + GPU, thời gian ảo). Cảnh 3D ghi rõ "dựng 3D / mô phỏng".
// Cần server tĩnh http://localhost:3411 phục vụ landing/ (`cd landing && python3 -m http.server 3411`). Lõi dùng chung: trailer/.
// Dùng: NODE_PATH=<puppeteer-core+sharp> FFMPEG=<ffmpeg> node scripts/video/social/titanic-fb.js [video|stills|all] [--reshoot] [--only=9x16|4x5]
// Ra: scripts/video/social/out/titanic-fb/ . Khung quay tạm: os.tmpdir()/titanic-fb-frames.
const os = require('os'), path = require('path');
require('./trailer/run.js').run({
  OUT: path.join(__dirname, 'out', 'titanic-fb'), TMP: path.join(os.tmpdir(), 'titanic-fb-frames'), site: require('./titanic-fb/site.js'), accent: '#ffc65c', shade: 0.72, dpr: 1, phoneDpr: 2,
  ASP: { '9x16': { w: 1080, h: 1920, name: 'titanic-reels-1080x1920' }, '4x5': { w: 1080, h: 1350, name: 'titanic-feed-1080x1350' } },
  scenes: require('./titanic-fb/scenes.js'), plan: require('./titanic-fb/plan.js'), stills: require('./titanic-fb/stills.js'),
  end: { bgScene: 'hook', bgFrame: 100, mascot: path.join(__dirname, 'titanic-fb', 'ship.svg'), glow: '255,198,92', brand: 'Night Play',
    title: ['Khám Phá', 'Titanic 3D'], url: 'nightplay.vn/titanic', tag: ['Miễn phí · Không quảng cáo', 'Chạy ngay trên trình duyệt'] },
}).catch((e) => { console.error(e); process.exit(1); });
