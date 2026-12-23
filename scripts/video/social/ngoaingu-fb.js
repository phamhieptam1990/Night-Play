// Trailer Facebook cho Học Vui Ngoại Ngữ (nightplay.vn/ngoaingu): video 1080x1920 + 4:5 1080x1350, khung kiểm. Mọi cảnh QUAY THẬT từ app (Chrome, khung điện thoại, chế độ tối, thời gian ảo); không cần máy chủ API.
// Cần server tĩnh http://localhost:3411 phục vụ landing/ (`cd landing && python3 -m http.server 3411`). Lõi dùng chung: trailer/.
// Dùng: NODE_PATH=<puppeteer-core+sharp> FFMPEG=<ffmpeg> node scripts/video/social/ngoaingu-fb.js [video|all] [--reshoot] [--only=9x16|4x5]
// Ra: scripts/video/social/out/ngoaingu-fb/ . Khung quay tạm: os.tmpdir()/ngoaingu-fb-frames.
const os = require('os'), path = require('path');
require('./trailer/run.js').run({
  OUT: path.join(__dirname, 'out', 'ngoaingu-fb'), TMP: path.join(os.tmpdir(), 'ngoaingu-fb-frames'), site: require('./ngoaingu-fb/site.js'), accent: '#5ce1ff', shade: 0.4, dpr: 1, phoneDpr: 3,
  ASP: { '9x16': { w: 1080, h: 1920, name: 'ngoaingu-reels-1080x1920' }, '4x5': { w: 1080, h: 1350, name: 'ngoaingu-feed-1080x1350' } },
  stills: require('./ngoaingu-fb/stills.js'), scenes: require('./ngoaingu-fb/scenes.js'), plan: require('./ngoaingu-fb/plan.js'),
  end: { bgScene: 'talk', bgFrame: 60, mascot: path.join(__dirname, '..', '..', '..', 'landing', 'ngoaingu', 'assets', 'rp', 'cafe-order.svg'), glow: '92,225,255', top: 0.1, dim: 0.28, brand: 'Night Play',
    title: ['Học Vui', 'Ngoại Ngữ'], url: 'nightplay.vn/ngoaingu', tag: ['Anh · Nhật · Hàn', 'Dùng thử không cần tài khoản'] },
}).catch((e) => { console.error(e); process.exit(1); });
