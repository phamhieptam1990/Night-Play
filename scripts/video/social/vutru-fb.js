// Trailer Facebook cho Khám Phá Vũ Trụ (nightplay.vn/vu-tru): video 1080x1920 + 4:5 1080x1350, ảnh bìa, carousel, khung kiểm. Mọi cảnh QUAY THẬT từ app (Chrome + GPU, thời gian ảo, DPR 2).
// Cần server tĩnh http://localhost:3411 phục vụ landing/ (vd `cd landing && python3 -m http.server 3411`). Lõi dùng chung: trailer/ (run.js, shoot.js, compose.js, cards.js, phone.js, audio.js).
// Dùng: NODE_PATH=<puppeteer-core+sharp> FFMPEG=<ffmpeg> node scripts/video/social/vutru-fb.js [video|stills|all=all] [--reshoot] [--only=9x16|4x5]
// Ra: scripts/video/social/out/vutru-fb/ . Khung quay tạm: os.tmpdir()/vutru-fb-frames (giữ lại để dựng lại nhanh; --reshoot quay lại).
const os = require('os'), path = require('path');
const site = require('./vutru-fb/site.js');
require('./trailer/run.js').run({
  OUT: path.join(__dirname, 'out', 'vutru-fb'), TMP: path.join(os.tmpdir(), 'vutru-fb-frames'), site,
  ASP: { '9x16': { w: 1080, h: 1920, name: 'vutru-reels-1080x1920' }, '4x5': { w: 1080, h: 1350, name: 'vutru-feed-1080x1350' } },
  scenes: require('./vutru-fb/scenes.js'), plan: require('./vutru-fb/plan.js'), stills: require('./vutru-fb/stills.js'),
  end: { bgScene: 'eclipse', bgFrame: 45, mascot: path.join(__dirname, '..', '..', '..', 'landing', 'vu-tru', 'img', 'mascot', 'main.svg'), glow: '255,170,110', brand: 'Night Play',
    title: ['Khám Phá', 'Vũ Trụ 3D'], url: 'nightplay.vn/vu-tru', tag: ['Miễn phí · Không quảng cáo', 'Chạy ngay trên trình duyệt'] },
}).catch((e) => { console.error(e); process.exit(1); });
