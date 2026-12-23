// Trailer Facebook cho Khám Phá Đại Dương (nightplay.vn/dai-duong): 1080x1920 + 4:5 1080x1350, bìa + carousel. Cảnh quay THẬT từ app (Chrome + GPU, thời gian ảo).
// Cần server tĩnh http://localhost:8123 phục vụ landing/ (`cd landing && python3 -m http.server 8123`). Lõi dùng chung: trailer/. Tiếng cá voi lưng gù (NOAA, công cộng) trộn thêm sau khi dựng.
// Dùng: NODE_PATH=<puppeteer-core+sharp> FFMPEG=<ffmpeg> node scripts/video/social/dai-duong-fb.js [video|stills|all] [--reshoot] [--only=9x16|4x5]
const os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const OUT = path.join(__dirname, 'out', 'dai-duong-fb'), plan = require('./dai-duong-fb/plan.js');
require('./trailer/run.js').run({
  OUT, TMP: path.join(os.tmpdir(), 'dai-duong-fb-frames'), site: require('./dai-duong-fb/site.js'), accent: '#5fd8ff', shade: 0.72, dpr: 1, phoneDpr: 2,
  ASP: { '9x16': { w: 1080, h: 1920, name: 'dai-duong-reels-1080x1920' }, '4x5': { w: 1080, h: 1350, name: 'dai-duong-feed-1080x1350' } },
  scenes: require('./dai-duong-fb/scenes.js'), plan, stills: require('./dai-duong-fb/stills.js'),
  end: { bgScene: 'mariana', bgFrame: 100, mascot: path.join(__dirname, '..', '..', '..', 'landing', 'dai-duong', 'img', 'mascot.svg'), glow: '95,216,255', brand: 'Night Play',
    title: ['Khám Phá', 'Đại Dương 3D'], url: 'nightplay.vn/dai-duong', tag: ['Miễn phí · Không quảng cáo', 'Chạy ngay trên trình duyệt'] },
}).then(() => {
  // trộn tiếng thật cá voi lưng gù (từ đầu cảnh cá voi, nhỏ dần) vào nhạc nền
  const t0 = plan.SCENES.slice(0, 2).reduce((s, x) => s + x.beats * plan.B, 0) - 0.3, whale = path.join(__dirname, '..', '..', '..', 'landing', 'dai-duong', 'audio', 'ca-voi-lung-gu.m4a');
  for (const f of ['dai-duong-reels-1080x1920', 'dai-duong-feed-1080x1350']) {
    const o = path.join(OUT, f + '.mp4'), tmp = o + '.tmp.mp4', ms = Math.round(t0 * 1000);
    const r = spawnSync(process.env.FFMPEG || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', o, '-i', whale, '-filter_complex',
      `[1:a]atrim=0:11,afade=t=in:d=0.8,afade=t=out:st=9:d=2,volume=0.9,adelay=${ms}|${ms}[w];[0:a][w]amix=inputs=2:duration=first:normalize=0[a]`, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', tmp], { encoding: 'utf8' });
    if (r.status) throw new Error(r.stderr.slice(-800)); require('fs').renameSync(tmp, o);
  }
  console.log('đã trộn tiếng cá voi lưng gù');
}).catch((e) => { console.error(e); process.exit(1); });
