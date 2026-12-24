// Đo lúc phụ đề hiện so với mốc đầu câu trong mp3 (manifest.json đo bằng khoảng lặng):
//   node scripts/daiduong/check-cine-subs.js [vi|en] [--n=4] [--part=i/tổng]
// Phát thật từng mục (tốc độ 2x) qua đúng narr + story của phim. Đạt: lệch trong [-0,2 ; +0,05] s và đủ mọi câu.
// Mặc định chia các mục cho 4 Chrome riêng chạy song song (--n đổi số Chrome; --part chỉ chạy một phần, một Chrome).
// Trang đo là trang trống cùng thư mục /dai-duong/ (không dựng cảnh 3D, để các Chrome không làm lệch số đo của nhau).
// Cần server: cd landing && python3 -m http.server 8123 ; NODE_PATH=<thư mục có puppeteer-core>
const P = require('puppeteer-core');
const args = process.argv.slice(2), opt = (k) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const want = args.find((a) => /^(vi|en)$/.test(a)), langs = want ? [want] : ['vi', 'en'];
const part = opt('part')?.split('/').map(Number), N = part ? 1 : Math.max(1, +(opt('n') || 4));
const PAGE = 'http://localhost:8123/dai-duong/__subs.html';

// chạy trong trang: dựng narr + story, trả về danh sách mục thứ i, i + of, i + 2·of…
async function setup(lang, i, of) {
  const { createNarration } = await import('./js/dd-narration.js'), { createStory } = await import('./js/cine/cine-story.js');
  const { S, initState } = await import('../kham-pha/engine/js/kp-state.js');
  localStorage.setItem('kp-dai-duong', JSON.stringify({ lang }));
  await initState({ key: 'kp-dai-duong', defaultLang: 'vi', glass: true, dicts: { vi: [], en: [] } });
  const narr = createNarration(); await narr.ready;
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { this.playbackRate = 2; return play.call(this); };
  const items = (await (await fetch('data/narration-' + S.lang + '.json')).json()).items.map((x) => x.id);
  const all = [...items.filter((x) => !x.startsWith('kid-')).map((x) => [x, false]),
    ...items.filter((x) => /^kid-(?!an-|bao-)/.test(x)).map((x) => [x.slice(4), true])];   // kid-an/kid-bao: câu rời của chế độ bé (check-sound.js kiểm)
  window.__subs = { S, narr, createStory };
  return all.filter((_, k) => k % of === i);
}
// đo một mục (một lệnh evaluate mỗi mục, để thời hạn giao thức ngắn: Chrome treo thì biết sớm)
async function measure(id, kid) {
  const { S, narr, createStory } = window.__subs;
  S.kid = kid;
  const story = createStory(narr); story.set({ id, narr: id });
  const real = narr.marks(id); if (!real) return { id, miss: 'không có mốc' };
  const seen = new Map(); let ok = true;
  story.begin(true).then((v) => { ok = v; });
  await new Promise((done) => { const t0 = performance.now(); const step = () => {
    const c = story.current(); if (c && !seen.has(c.at)) seen.set(c.at, c.t - c.at);
    if ((!c && !story.playing() && performance.now() - t0 > 800) || performance.now() - t0 > 40000) done(); else requestAnimationFrame(step); }; step(); });
  const lags = real.m.map(([s]) => [...seen].find(([at]) => Math.abs(at - s) < 1e-6)?.[1]);
  story.stop();
  return { id: (kid ? 'kid-' : '') + id, ok, n: real.m.length, lags, cues: seen.size };
}

const launch = () => P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
  args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'], protocolTimeout: 120000 });
// máy thiếu RAM: Chrome có khi treo lúc mở → thử lại một lần
const open = () => launch().catch((e) => { console.log('mở Chrome lại:', e.message.slice(0, 80)); return launch(); });

async function run(b, lang, i, of) {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.setRequestInterception(true);   // dùng mp3 trên máy (đúng tệp đã đo)
  p.on('request', (r) => {
    if (r.url() === PAGE) r.respond({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><body></body>' });
    else if (/data\/cdn\.json/.test(r.url())) r.respond({ contentType: 'application/json', body: '{}' });
    else r.continue();
  });
  await p.goto(PAGE, { waitUntil: 'load' });
  const res = [];
  for (const [id, kid] of await p.evaluate(setup, lang, i, of)) res.push(await p.evaluate(measure, id, kid));
  await p.close();
  return res;
}

(async () => {
  let fail = 0;
  const browsers = [];
  try {
    for (let i = 0; i < N; i++) browsers.push(await open());   // mở lần lượt, đo song song
    for (const lang of langs) {
    const out = (await Promise.all(browsers.map((b, i) => (part ? run(b, lang, part[0] - 1, part[1]) : run(b, lang, i, N))))).flat();
    const all = out.flatMap((r) => r.lags || []).filter((x) => x != null);
    const bad = out.filter((r) => r.miss || !r.ok || r.lags.some((x) => x == null || x < -0.2 || x > 0.05));
    fail += bad.length;
    console.log(lang, 'mục', out.length, 'câu đo', all.length, 'nhịp', out.reduce((n, r) => n + (r.cues || 0), 0),
      'lệch', Math.min(...all).toFixed(3), '..', Math.max(...all).toFixed(3), 'lỗi', bad.length);
    for (const r of bad.slice(0, 8)) console.log('FAIL', JSON.stringify(r));
    }
    console.log('FAIL =', fail); process.exitCode = fail ? 1 : 0;
  } finally { await Promise.all(browsers.map((b) => b.close())); }
})();
