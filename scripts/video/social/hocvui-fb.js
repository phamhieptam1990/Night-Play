// Trailer Facebook cho Học Vui (nightplay.vn/hoc) dành cho phụ huynh bé lớp 1-5: video 1080x1920 + 4:5 1080x1350, khung kiểm. Mọi cảnh QUAY THẬT từ app (Chrome, thời gian thực, có ngón tay chạm).
// Không cần server riêng: site.js phục vụ landing/ + learn/ bằng chặn request. Lõi dùng chung: trailer/. Dữ liệu tiến độ của bé là MẪU (ghi rõ "dữ liệu minh hoạ" trên cảnh phụ huynh).
// Dùng: NODE_PATH=<puppeteer-core+sharp> FFMPEG=<ffmpeg> node scripts/video/social/hocvui-fb.js [video|stills|all] [--reshoot] [--only=9x16|4x5]
// Ra: scripts/video/social/out/hocvui-fb/ . Khung quay tạm: os.tmpdir()/hocvui-fb-frames.
const os = require('os'), path = require('path');
require('./trailer/run.js').run({
  OUT: path.join(__dirname, 'out', 'hocvui-fb'), TMP: path.join(os.tmpdir(), 'hocvui-fb-frames'), site: require('./hocvui-fb/site.js'), accent: '#7cf0c0', noShade: true, dpr: 2, phoneDpr: 3,
  ASP: { '9x16': { w: 1080, h: 1920, name: 'hocvui-reels-1080x1920' }, '4x5': { w: 1080, h: 1350, name: 'hocvui-feed-1080x1350' } },
  scenes: require('./hocvui-fb/scenes.js'), plan: require('./hocvui-fb/plan.js'), stills: require('./hocvui-fb/stills.js'),
  end: { bgScene: 'zoo', bgFrame: 60, dim: 0.3, mascot: path.join(__dirname, '..', '..', '..', 'shared', 'art', 'learn', 'math', 'math_cheer.svg'), glow: '124,240,192', brand: 'Night Play',
    title: ['Học Vui', 'cho bé lớp 1–5'], url: 'nightplay.vn/hoc', tag: ['Miễn phí · Không quảng cáo', 'Toán · Tiếng Việt · Tiếng Anh'] },
}).catch((e) => { console.error(e); process.exit(1); });
