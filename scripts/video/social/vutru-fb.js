// Trailer Facebook cho Khám Phá Vũ Trụ (nightplay.vn/vu-tru): video 1080x1920 + 4:5 1080x1350, ảnh bìa, carousel, khung kiểm. Mọi cảnh QUAY THẬT từ app (Chrome + GPU, thời gian ảo, DPR 2).
// Cần server tĩnh http://localhost:3411 phục vụ landing/ (vd `cd landing && python3 -m http.server 3411`).
// Dùng: NODE_PATH=<puppeteer-core+sharp> FFMPEG=<ffmpeg> node scripts/video/social/vutru-fb.js [video|stills|all=all] [--reshoot] [--only=9x16|4x5]
// Ra: scripts/video/social/out/vutru-fb/ . Khung quay tạm: os.tmpdir()/vutru-fb-frames (giữ lại để dựng lại nhanh; --reshoot quay lại).
const fs = require('fs'), os = require('os'), path = require('path'), P = require('puppeteer-core');
const { shoot } = require('./vutru-fb/shoot.js'), scenes = require('./vutru-fb/scenes.js'), { SCENES, END, XF, B } = require('./vutru-fb/plan.js'), cards = require('./vutru-fb/cards.js');
const { sceneClip, phoneClip, endClip, assemble, ff } = require('./vutru-fb/compose.js'), { mk } = require('./vutru-fb/audio.js'), phone = require('./vutru-fb/phone.js');
const OUT = path.join(__dirname, 'out', 'vutru-fb'), TMP = path.join(os.tmpdir(), 'vutru-fb-frames');
const ASP = { '9x16': { w: 1080, h: 1920, name: 'vutru-reels-1080x1920' }, '4x5': { w: 1080, h: 1350, name: 'vutru-feed-1080x1350' } };
const mode = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'all', reshoot = process.argv.includes('--reshoot'), only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
const launch = () => P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const cnt = (d) => fs.readdirSync(d).filter((f) => /^f\d+\.jpg$/.test(f)).length, need = (sc) => Math.round(sc.dur * 30);
async function shootDir(br, sc, key, a, opt) {
  const dir = path.join(TMP, key, sc.id);
  if (!reshoot && fs.existsSync(dir) && cnt(dir) >= need(sc)) return dir;
  fs.rmSync(dir, { recursive: true, force: true }); console.log('quay', key, sc.id); await shoot(br, sc, { w: a.w, h: a.h, dir, ...opt }); return dir;
}
async function video(br, key) {
  const a = ASP[key], work = path.join(TMP, key + '-work'); fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
  for (const sc of scenes) await shootDir(br, sc, key, a, { dpr: 2 });
  const pdir = await shootDir(br, scenes.phone, 'phone', { w: 390, h: 844 }, { dpr: 3 }), g = phone.geom(a.w, a.h), pa = await phone.make(br, a.w, a.h, g, path.join(work, 'phone'));
  const n = SCENES.length + 1, clips = [], bounds = [], items = []; let b = 0;
  SCENES.forEach((s, i) => {
    const slot = s.beats * B, d = slot + (i ? XF / 2 : 0) + XF / 2, f = path.join(work, s.id + '.mp4');
    if (s.phone) phoneClip({ dir: pdir, start: 0.3, w: a.w, h: a.h, g, ...pa, out: f, target: d, path: { T: scenes.phone.dur } }); else sceneClip(path.join(TMP, key, s.id), cnt(path.join(TMP, key, s.id)), s.use, a.w, a.h, f, d);
    clips.push({ file: f, xf: s.xf }); s.items.forEach((it) => items.push({ ...it, t0: b + it.t0, t1: b + it.t1 })); b += slot; bounds.push(b);
  });
  await cards.renderEnd(br, a.w, a.h, path.join(TMP, key, 'eclipse', 'f0045.jpg'), path.join(work, 'end.jpg'));
  const endD = END.beats * B + XF / 2, ef = path.join(work, 'end.mp4'); endClip(path.join(work, 'end.jpg'), endD, a.w, a.h, ef); clips.push({ file: ef, xf: 'fade' });
  const total = +(b + END.beats * B).toFixed(3), od = path.join(work, 'ov'); await cards.renderTimeline(br, a.w, a.h, items, total, od);
  const wav = path.join(work, 'music.wav'); fs.writeFileSync(wav, mk(total, bounds));
  const out = path.join(OUT, a.name + '.mp4'); assemble({ clips, bounds, XF, overlayDir: od, wav, out, total }); console.log('xong', out, total + 's');
  const fd = path.join(OUT, 'frames-' + key); fs.rmSync(fd, { recursive: true, force: true }); fs.mkdirSync(fd, { recursive: true });
  const T = [0.3, 1.5, 2.8, ...bounds.slice(0, 7).map((x) => x + 1.4), total - 1.2, total - 0.7]; T.slice(0, 12).forEach((s, i) => ff(['-ss', s.toFixed(2), '-i', out, '-frames:v', '1', '-q:v', '2', path.join(fd, `k${String(i + 1).padStart(2, '0')}-${s.toFixed(1)}s.jpg`)]));
  const files = fs.readdirSync(fd).sort().map((f) => path.join(fd, f));
  ff([...files.flatMap((f) => ['-i', f]), '-filter_complex', files.map((_, i) => `[${i}]scale=270:-1[s${i}]`).join(';') + ';' + files.map((_, i) => `[s${i}]`).join('') + `hstack=${files.length}`, '-frames:v', '1', '-q:v', '3', path.join(OUT, 'contact-' + key + '.jpg')]);
  // soát chuyển cảnh: 5 khung quanh mỗi ranh giới (-0,3…+0,3 s)
  const tf = bounds.flatMap((x) => [-0.3, -0.15, 0, 0.15, 0.3].map((d) => x + d)), td = path.join(work, 'tr'); fs.mkdirSync(td, { recursive: true });
  tf.forEach((s, i) => ff(['-ss', Math.min(s, total - 0.05).toFixed(2), '-i', out, '-frames:v', '1', '-vf', 'scale=180:-1', path.join(td, String(i).padStart(3, '0') + '.jpg')]));
  ff(['-framerate', '1', '-i', path.join(td, '%03d.jpg'), '-vf', 'tile=5x' + bounds.length + ':padding=2', '-frames:v', '1', '-q:v', '3', path.join(OUT, 'transitions-' + key + '.jpg')]);
}
(async () => {
  const br = await launch();
  try {
    for (const k of Object.keys(ASP)) { if (only && only !== k) continue; if (mode !== 'stills') await video(br, k); }
    if (mode !== 'video') await require('./vutru-fb/stills.js').run(br, { TMP, OUT, shoot, scenes, cards, ASP });
  } finally { await br.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
