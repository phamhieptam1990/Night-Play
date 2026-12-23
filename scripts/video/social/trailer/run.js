// Bộ chạy trailer dùng chung: quay (hoặc dùng lại khung cũ) -> ghép từng cảnh -> thẻ kết -> chữ -> nhạc -> mp4 + contact + transitions (+ ảnh đơn nếu có).
// run(cfg): cfg = { OUT, TMP, ASP:{'9x16':{w,h,name},...}, scenes (mảng cảnh + .phone), plan:{SCENES,END,XF,B}, site, end:{bgScene, bgFrame, ...cfg thẻ kết}, accent, stills?:module, argv }
const fs = require('fs'), path = require('path'), P = require('puppeteer-core');
const { shoot } = require('./shoot.js'), cards = require('./cards.js'), { sceneClip, phoneClip, endClip, assemble, ff } = require('./compose.js'), { mk } = require('./audio.js'), phone = require('./phone.js');
const launch = () => P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
const cnt = (d) => fs.readdirSync(d).filter((f) => /^f\d+\.jpg$/.test(f)).length, need = (sc) => Math.round(sc.dur * 30);
async function run(cfg) {
  const { OUT, TMP, ASP, scenes, site } = cfg, { SCENES, END, XF, B } = cfg.plan, arg = cfg.argv || process.argv;
  const mode = arg[2] && !arg[2].startsWith('--') ? arg[2] : 'all', reshoot = arg.includes('--reshoot'), only = (arg.find((a) => a.startsWith('--only=')) || '').slice(7);
  if (cfg.accent || cfg.shade != null || cfg.noShade) cards.configure({ accent: cfg.accent, shade: cfg.shade || 0, noShade: cfg.noShade });
  async function shootDir(br, sc, key, a, opt) {
    const dir = path.join(TMP, key, sc.id);
    if (!reshoot && fs.existsSync(dir) && cnt(dir) >= need(sc)) return dir;
    fs.rmSync(dir, { recursive: true, force: true }); console.log('quay', key, sc.id); await shoot(br, sc, { w: a.w, h: a.h, dir, site, ...opt }); return dir;
  }
  async function video(br, key) {
    const a = ASP[key], work = path.join(TMP, key + '-work'); fs.rmSync(work, { recursive: true, force: true }); fs.mkdirSync(work, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
    for (const sc of scenes) await shootDir(br, sc, key, a, { dpr: cfg.dpr || 2 });
    const pdir = await shootDir(br, scenes.phone, 'phone', { w: 390, h: 844 }, { dpr: cfg.phoneDpr || 3 }), g = phone.geom(a.w, a.h), pa = await phone.make(br, a.w, a.h, g, path.join(work, 'phone'));
    const clips = [], bounds = [], items = []; let b = 0;   // item.b45: vị trí chữ riêng cho 4:5
    SCENES.forEach((s, i) => {
      const slot = s.beats * B, d = slot + (i ? XF / 2 : 0) + XF / 2, f = path.join(work, s.id + '.mp4');
      if (s.phone) phoneClip({ dir: pdir, start: 0.3, w: a.w, h: a.h, g, ...pa, out: f, target: d, path: { T: scenes.phone.dur, fx: scenes.phone.fx, fy: scenes.phone.fy } }); else sceneClip(path.join(TMP, key, s.id), cnt(path.join(TMP, key, s.id)), s.use, a.w, a.h, f, d);
      clips.push({ file: f, xf: s.xf }); s.items.forEach((it) => items.push({ ...it, bottom: key === '4x5' && it.b45 ? it.b45 : it.bottom, t0: b + it.t0, t1: b + it.t1 })); b += slot; bounds.push(b);
    });
    const E = cfg.end; await cards.renderEnd(br, a.w, a.h, path.join(TMP, key, E.bgScene, 'f' + String(E.bgFrame).padStart(4, '0') + '.jpg'), path.join(work, 'end.jpg'), E);
    const endD = END.beats * B + XF / 2, ef = path.join(work, 'end.mp4'); endClip(path.join(work, 'end.jpg'), endD, a.w, a.h, ef); clips.push({ file: ef, xf: 'fade' });
    const total = +(b + END.beats * B).toFixed(3), od = path.join(work, 'ov'); await cards.renderTimeline(br, a.w, a.h, items, total, od);
    const wav = path.join(work, 'music.wav'); fs.writeFileSync(wav, mk(total, bounds, cfg.bpm || 96));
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
  const br = await launch();
  try {
    for (const k of Object.keys(ASP)) { if (only && only !== k) continue; if (mode !== 'stills') await video(br, k); }
    if (mode !== 'video' && cfg.stills) await cfg.stills.run(br, { TMP, OUT, shoot: (b, sc, o) => shoot(b, sc, { site, ...o }), scenes, cards, ASP });
  } finally { await br.close(); }
}
module.exports = { run, launch };
