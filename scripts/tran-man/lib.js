const pp = require('puppeteer-core'), fs = require('fs'), path = require('path');
const S = process.env.PD_OUT || '/Users/lap60775/a4b/luu-phien-24-12/anh/pd-tmp', BASE = process.env.PD_BASE || 'http://127.0.0.1:8125';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function run(list, fn) {
  const { execSync } = require('child_process');
  for (;;) { const m = /free percentage: (\d+)%/.exec(execSync('memory_pressure').toString()); if (!m || +m[1] >= 15) break; await wait(20000); }
  const dir = fs.mkdtempSync(path.join(S, 'prof-'));
  const br = await pp.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', userDataDir: dir,
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  try { for (const c of list) { try { await fn(br, c); } catch (e) { console.log('ERR', c.name, e.message.slice(0, 160)); } } }
  finally { await br.close(); fs.rmSync(dir, { recursive: true, force: true }); }
}
async function open(br, o) {
  const [w, h] = o.size, mob = Math.min(w, h) < 600;
  const p = await br.newPage(); await p.setViewport({ width: w, height: h, isMobile: mob, hasTouch: mob, deviceScaleFactor: o.dpr || 1 });
  p.errs = [];
  // mp3 lời kể Vũ Trụ không nằm trong worktree (R2): đọc (chỉ đọc) từ bản chính để chạy đúng mốc câu thật
  await p.setRequestInterception(true);
  p.on('request', (q) => { const m = /\/vu-tru\/audio\/((?:vi|en)\/[\w.-]+)$/.exec(q.url()), f = m && '/Users/lap60775/a4b/game/landing/vu-tru/audio/' + m[1];
    if (f && fs.existsSync(f)) q.respond({ status: 200, contentType: f.endsWith('json') ? 'application/json' : 'audio/mpeg', body: fs.readFileSync(f) }); else q.continue(); });
  p.on('pageerror', (e) => p.errs.push(e.message.slice(0, 160)));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|favicon|404|ERR_/.test(m.text())) p.errs.push(m.text().slice(0, 160)); });
  await p.evaluateOnNewDocument((o2) => {
    const fsz = o2.fs || 1, th = o2.theme || 'dark';
    localStorage.clear(); sessionStorage.clear();
    localStorage.setItem('tt-set', JSON.stringify({ theme: th, fs: fsz, lang: o2.lang || 'vi', tod: o2.tod || 'day', ob: true, sound: true, reduceMotion: !!o2.reduce }));
    localStorage.setItem('tt-voyage-seen', '1'); if (!o2.intro) sessionStorage.setItem('tt-intro-seen', '1');
    localStorage.setItem('vt-set', JSON.stringify({ theme: th, fs: fsz, lang: 'vi', sound: true, reduceMotion: !!o2.reduce })); localStorage.setItem('vt-intro-seen', '1');
  }, o);
  await p.goto(BASE + o.url, { waitUntil: 'load' }); return p;
}
module.exports = { run, open, wait, S };
