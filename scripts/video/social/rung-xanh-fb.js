// Trailer Facebook cho Khám Phá Rừng Xanh (nightplay.vn/rung-xanh): 1080x1920 + 4:5 1080x1350, bìa + carousel. Cảnh quay THẬT từ app (Chrome + GPU, thời gian ảo).
// Cần server tĩnh http://localhost:8123 phục vụ landing/ (`cd landing && python3 -m http.server 8123`). Lõi dùng chung: trailer/. Tiếng nền rừng thật (CC BY, DivyaCM) trộn sau khi dựng.
// Dùng: NODE_PATH=<puppeteer-core+sharp> FFMPEG=<ffmpeg> node scripts/video/social/rung-xanh-fb.js [video|stills|all] [--reshoot] [--only=9x16|4x5]
const os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const OUT = path.join(__dirname, 'out', 'rung-xanh-fb'), plan = require('./rung-xanh-fb/plan.js');
require('./trailer/run.js').run({
  OUT, TMP: path.join(os.tmpdir(), 'rung-xanh-fb-frames'), site: require('./rung-xanh-fb/site.js'), accent: '#8fe6a0', shade: 0.72, dpr: 1, phoneDpr: 2,
  ASP: { '9x16': { w: 1080, h: 1920, name: 'rung-xanh-reels-1080x1920' }, '4x5': { w: 1080, h: 1350, name: 'rung-xanh-feed-1080x1350' } },
  scenes: require('./rung-xanh-fb/scenes.js'), plan, stills: require('./rung-xanh-fb/stills.js'),
  end: { bgScene: 'night', bgFrame: 100, mascot: path.join(__dirname, '..', '..', '..', 'landing', 'rung-xanh', 'img', 'mascot.svg'), glow: '143,230,160', brand: 'Night Play',
    title: ['Khám Phá', 'Rừng Xanh 3D'], url: 'nightplay.vn/rung-xanh', tag: ['Miễn phí · Không quảng cáo', 'Chạy ngay trên trình duyệt'] },
}).then(() => {
  // trộn tiếng nền rừng thật (bình minh Tây Ghats, CC BY 4.0, DivyaCM) vào nhạc nền, nhỏ dần về cuối
  const bed = path.join(__dirname, '..', '..', '..', 'landing', 'rung-xanh', 'audio', 'nen-rung-ngay.m4a');
  for (const f of ['rung-xanh-reels-1080x1920', 'rung-xanh-feed-1080x1350']) {
    const o = path.join(OUT, f + '.mp4'), tmp = o + '.tmp.mp4';
    const r = spawnSync(process.env.FFMPEG || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', o, '-stream_loop', '-1', '-i', bed, '-filter_complex',
      '[1:a]atrim=0:24,afade=t=in:d=1,afade=t=out:st=19:d=4,volume=0.8[w];[0:a][w]amix=inputs=2:duration=first:normalize=0[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', tmp], { encoding: 'utf8' });
    if (r.status) throw new Error(r.stderr.slice(-800)); require('fs').renameSync(tmp, o);
  }
  console.log('đã trộn tiếng nền rừng');
}).catch((e) => { console.error(e); process.exit(1); });
