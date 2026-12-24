// Kiểm âm thanh + chế độ bé bằng số: nhạc phát / nhường lời kể / nối vòng / đổi bài / tắt / nhớ; tiếng thật vào dần + câu báo trước;
// hộp "Ai đang khám phá?" (không chặn #loài); câu trấn an; loài cần thì đứng xa. NODE_PATH=<puppeteer-core> node scripts/daiduong/check-sound.js [thư-mục-ảnh]
// Tự chạy server tĩnh có Range (tua nhạc cần Range) trên cổng 8178; tự dùng hồ sơ Chrome tạm.
const P = require('puppeteer-core'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..', '..', 'landing'), out = process.argv[2] || '';
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css',
  '.json': 'application/json', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => {
  try {
    let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (fs.statSync(p).isDirectory()) p += '/index.html';
    const b = fs.readFileSync(p), m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
    const h = { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'accept-ranges': 'bytes' };
    const a = m ? +m[1] : 0, z = m && m[2] ? +m[2] : b.length - 1;
    r.writeHead(m ? 206 : 200, { ...h, 'content-length': z - a + 1, ...(m ? { 'content-range': `bytes ${a}-${z}/${b.length}` } : {}) }); r.end(b.subarray(a, z + 1));
  } catch (e) { r.writeHead(404); r.end(); }
});
const sleep = (t) => new Promise((r) => setTimeout(r, t));
let fail = 0; const ok = (c, m, x) => { if (!c) fail++; console.log(c ? 'OK ' : 'FAIL', m, x === undefined ? '' : JSON.stringify(x)); };

(async () => {
  await new Promise((r) => server.listen(8178, r));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dd-sound-')), url = 'http://127.0.0.1:8178/dai-duong/';
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', userDataDir: dir,
    args: ['--use-angle=metal', '--enable-gpu', '--mute-audio'] });
  try {
    const p = await b.newPage(), errs = [];
    await p.setViewport({ width: 375, height: 553, isMobile: true, hasTouch: true });
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (c) => c.type() === 'error' && !/Failed to load/.test(c.text()) && errs.push(c.text().slice(0, 200)));
    const music = () => p.evaluate(() => window.__audio.music.state()), mix = () => p.evaluate(() => window.__audio.mixer.state());
    const boot = async (hash = '') => {
      await p.goto('about:blank'); await p.goto(url + hash, { waitUntil: 'load' });
      await p.waitForFunction(() => window.__audio && window.__kp, { timeout: 30000 }); await sleep(1200);
    };
    const shot = async (n) => { if (out) await p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 85 }); };
    const tapText = (sel, re) => p.evaluate((s, r) => [...document.querySelectorAll(s)].find((e) => new RegExp(r).test(e.textContent)).click(), sel, re);

    await boot();
    ok(await p.$('.kp-who') !== null, 'lần đầu: có hộp "Ai đang khám phá?"');
    let s = await music(); ok(!s.playing && !s.gesture, 'chưa chạm thì chưa phát nhạc', s.choice);
    await shot('who'); await p.tap('[data-who="adult"]'); await sleep(3500);
    s = await music(); ok(s.playing && s.id === 'overheat' && s.gain > 0.5 && s.t > 1, 'người lớn: phát Overheat', [s.id, +s.t.toFixed(1), +s.gain.toFixed(2)]);
    await p.tap('.kp-mascot'); await sleep(600); await p.tap('.dd-narr'); await sleep(3500);
    let x = await mix(); ok(x.ducking > 0 && x.gain.music < 0.25, 'đang kể: nhạc nhỏ lại', x.gain);
    await p.tap('.dd-narr'); await sleep(2200); x = await mix(); ok(!x.ducking && x.gain.music > 0.65, 'hết kể: nhạc trở lại', x.gain);
    await p.keyboard.press('Escape'); await sleep(600);
    await p.evaluate(() => { const m = window.__audio.music; m.seek(m.tracks[0].end - 6); }); await sleep(4200);
    s = await music(); ok(s.playing && s.other.playing && s.gain > 0 && s.other.gain > 0, 'nối vòng: hai lớp chồng mờ', [+s.gain.toFixed(2), +s.other.gain.toFixed(2)]);
    await sleep(3500); s = await music(); ok(s.loops === 1 && s.playing && !s.other.playing, 'nối vòng xong: còn một lớp, chạy từ đầu', [s.loops, +s.t.toFixed(1)]);
    await p.evaluate(() => window.__kp.bar.set(8000)); await sleep(4000); s = await music();
    ok(s.rate < 0.95 && s.lp < 5000, 'xuống sâu: chậm và trầm hơn', [s.rate, Math.round(s.lp)]);
    await shot('sau-thuong');
    await p.evaluate(() => document.querySelector('.kp-ui2').classList.remove('dd-idle'));
    await p.tap('.kp-dk:last-child'); await sleep(900);
    await p.evaluate(() => document.querySelector('.kp-vol').scrollIntoView({ block: 'center' })); await sleep(300); await shot('cai-dat-am-luong');
    ok(await p.$$eval('.kp-vol-r', (l) => l.length) === 3, 'có 3 thanh âm lượng');
    await p.$$eval('.kp-vol-r', (l) => { l[0].value = '30'; l[0].dispatchEvent(new Event('input', { bubbles: true })); }); await sleep(500);
    x = await mix(); ok(Math.abs(x.gain.music - 0.3) < 0.03, 'thanh Nhạc đổi độ to', x.gain);
    await tapText('.kp-cell', 'Nhạc nền'); await sleep(700); await shot('cai-dat-nhac');
    await tapText('.kp-cell', 'Reawakening'); await sleep(2500); s = await music(); ok(s.id === 'reawakening' && s.playing, 'đổi bài', s.id);
    await tapText('.kp-cell', 'Tắt nhạc'); await sleep(1200); s = await music(); ok(s.choice === 'off' && !s.playing && !s.other.playing, 'tắt nhạc');
    await boot(); await p.tap('canvas'); await sleep(1500); s = await music();
    ok(s.choice === 'off' && !s.playing, 'nhớ "Tắt nhạc"'); ok(await p.$('.kp-who') === null, 'không hỏi lại');
    x = await mix(); ok(x.vol.music === 0.3, 'nhớ âm lượng', x.vol);
    await p.evaluate(() => window.__audio.music.pick('enchanted-journey')); await boot(); await p.tap('canvas'); await sleep(2500);
    s = await music(); ok(s.id === 'enchanted-journey' && s.playing, 'nhớ bài đã chọn', s.id);

    // chế độ bé
    await p.evaluate(() => localStorage.clear()); await boot('#ca-voi-lung-gu');
    ok(await p.$('.kp-who') === null && await p.evaluate(() => window.__kp.cine.active), 'link #loài không bị hộp hỏi chặn');
    await p.evaluate(() => localStorage.clear()); await boot(); await p.tap('[data-who="kid"]'); await sleep(3500);
    s = await music(); ok(s.id === 'carefree' && s.playing, 'bé: phát Carefree', s.id);
    await p.evaluate(() => window.__kp.bar.set(1500)); await sleep(2600);
    const said = await p.evaluate(() => [window.__audio.voice.saying(), document.querySelector('.kp-narr-sub:not([hidden]) b')?.textContent]);
    ok(said[0].startsWith('kid-an-') && said[1], 'bé vào vùng tối: linh vật trấn an + phụ đề', said);
    await shot('sau-be'); await sleep(5000);
    s = await music(); ok(s.rate >= 0.96, 'bé: nhạc không trầm đi nhiều', s.rate);
    // tiếng thật: câu báo trước rồi mới phát, vào dần, nhỏ hơn
    await p.evaluate(() => window.__kp.bar.set(60)); await sleep(1500);
    await p.evaluate(() => window.__kp.card.open(window.__kp.species.find((v) => v.id === 'ca-voi-lung-gu'))); await sleep(900);
    await p.evaluate(() => document.querySelector('.dd-snd').scrollIntoView({ block: 'center' })); await p.tap('.dd-snd'); await sleep(900);
    let r = await p.evaluate(() => [window.__audio.voice.saying(), window.__audio.real.state()]);
    ok(r[0] === 'kid-bao-ca-voi-lung-gu' && r[1]?.paused, 'bé: nói câu báo trước, tiếng thật chờ', r);
    await shot('bao-truoc');
    await p.waitForFunction(() => window.__audio.real.state() && !window.__audio.real.state().paused && !window.__audio.voice.saying(), { timeout: 15000 });
    const g = [];
    for (let i = 0; i < 6; i++) { await sleep(250); g.push(await p.evaluate(() => +window.__audio.real.state().gain.toFixed(3))); }
    ok(g[0] < g[2] && g[5] <= 0.8 * 0.56, 'tiếng thật vào dần ≥0,8 s, bé nhỏ hơn', g);
    x = await mix(); ok(x.ducking > 0 && x.gain.music < x.vol.music * 0.4, 'có tiếng thật: nhạc nhỏ lại', x.gain);
    await p.tap('.dd-snd'); await sleep(300);
    ok(await p.evaluate(() => !window.__audio.real.playing()), 'bấm dừng: tắt dần'); await sleep(1500);
    await p.keyboard.press('Escape'); await sleep(500);
    // loài cần hiện từ từ: đứng xa hơn hẳn chế độ thường
    const far = async (kid) => {
      await p.evaluate((k) => localStorage.setItem('kp-dai-duong', JSON.stringify({ kid: k })), kid); await boot();
      await p.evaluate(() => window.__kp.bar.set(1000)); await sleep(3500); await p.evaluate(() => window.__kp.scene.crowd.show('den-long')); await sleep(9000);
      await shot(kid ? 'quy-den-be' : 'quy-den-thuong');
      return p.evaluate(() => { const c = window.__kp.scene.R.camera, h = window.__kp.scene.crowd.boxes().find((v) => v.id === 'ca-quy-den');
        return +Math.hypot(...h.c.map((v, i) => v - c.position.toArray()[i])).toFixed(2); });
    };
    const d0 = await far(false), d1 = await far(true); ok(d1 > d0 * 1.4, 'bé: cá quỷ đen đứng xa hơn', [d0, d1]);
    await p.evaluate(() => window.__kp.cine.open(window.__kp.species.find((v) => v.id === 'ca-map-trang'))); await sleep(12000); await shot('ca-map-phim-be');
    ok(!errs.length, 'không lỗi JS', errs.slice(0, 5));
  } finally { await b.close(); server.close(); fs.rmSync(dir, { recursive: true, force: true }); }
  console.log('FAIL =', fail); process.exit(fail ? 1 : 0);
})();
