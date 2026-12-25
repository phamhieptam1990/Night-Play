// Đo tổng nhạc hành tinh + âm môi trường ở mọi nơi của /vu-tru/ (BS.1770) và so ngưỡng chống nhức tai.
// Dùng: NODE_PATH=<thư mục có puppeteer-core> node scripts/vutru/check-loudness.js [--only=makemake,triton] [--layers]
//       [--js=<thư mục chứa bản js khác, để đo "trước">] [--clips=<thư mục> --tag=truoc|sau] [--json=<tệp>]
const fs = require('fs'), path = require('path'), puppeteer = require('puppeteer-core');
const LAND = path.join(__dirname, '..', '..', 'landing');
const arg = (k) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').slice(k.length + 3);
const JS = arg('js') || path.join(LAND, 'vu-tru', 'js');
const R2 = JSON.parse(fs.readFileSync(path.join(LAND, 'vu-tru', 'data', 'config.json'))).voiceBase;
const ROAR = ['mat-troi', 'sao-kim', 'sao-moc', 'io']; // nơi cố ý gầm: được tới 60% dưới 120 Hz
const LIM = { spread: 3, st: 6, tp: -6, voice: 12, low: 40, roar: 60 };

const KEY = Function('return ' + fs.readFileSync(path.join(JS, 'vt-planet-music.js'), 'utf8').match(/const KEY = (\{[\s\S]*?\});/)[1])();
const bodies = JSON.parse(fs.readFileSync(path.join(LAND, 'vu-tru', 'data', 'bodies.json')));
const ids = (bodies.bodies || bodies).map((x) => x.id);
const places = [...ids.map((id) => ({ id, body: id, bed: 'body', music: KEY[id] || 'lab' })),
  { id: 'he-mat-troi', bed: 'system', music: 'lab' }, { id: 'quoc-gia', bed: 'system', music: 't3' }];
const FIRST = ['makemake', 'triton', 'sao-hai-vuong', 'sao-diem-vuong', 'charon', 'eris', 'haumea'];
const rank = (p) => (FIRST.includes(p.id) ? FIRST.indexOf(p.id) : FIRST.length);
places.sort((a, b) => rank(a) - rank(b));

(async () => {
  const only = arg('only') ? arg('only').split(',') : null, clips = arg('clips'), tag = arg('tag') || 'sau';
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 600000 });
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.setRequestInterception(true);
  p.on('request', (q) => {
    const u = new URL(q.url()); if (u.host !== 'h.local') return q.continue();
    const f = u.pathname.startsWith('/js/') ? path.join(JS, u.pathname.slice(4)) : u.pathname.startsWith('/th/') ? path.join(LAND, 'tinhoc', 'engine', 'js', u.pathname.slice(4)) : null;
    q.respond({ status: 200, contentType: f ? 'text/javascript' : 'text/html', body: f ? fs.readFileSync(f) : '<!doctype html><title>đo</title>' });
  });
  await p.goto('http://h.local/');
  await p.evaluate(() => { window.TH = {}; });
  for (const u of ['/th/th-music-scenes.js', '/th/th-music-synth.js', '/js/vt-planet-scenes.js']) await p.addScriptTag({ url: 'http://h.local' + u });
  await p.addScriptTag({ path: path.join(__dirname, 'check-loudness-page.js') });

  const voice = {};
  for (const lang of ['vi', 'en']) {
    const v = [];
    for (const id of ['b-makemake', 'b-triton', 'b-mat-troi', 'b-sao-hoa']) v.push(await p.evaluate((u) => LD.voice(u), R2 + lang + '/' + id + '.mp3'));
    voice[lang] = v.reduce((s, x) => s + x, 0) / v.length;
  }
  const ref = Math.min(voice.vi, voice.en);
  console.log(`lời kể mp3: vi ${voice.vi.toFixed(1)} LUFS, en ${voice.en.toFixed(1)} LUFS -> nền phải <= ${(ref - LIM.voice).toFixed(1)}`);
  if (clips) fs.mkdirSync(clips, { recursive: true });
  const rows = [];
  for (const pl of places) {
    if (only && !only.includes(pl.id)) continue;
    const r = await p.evaluate((pl, o) => LD.measure(pl, o), pl, { layers: process.argv.includes('--layers'), clip: !!clips });
    if (r.wav) { fs.writeFileSync(path.join(clips, `${pl.id}-${tag}.wav`), Buffer.from(r.wav, 'base64')); delete r.wav; }
    rows.push({ id: pl.id, ...r });
  }
  const mid = rows.map((r) => r.I).sort((a, c) => a - c)[rows.length >> 1];
  let bad = 0; const n = (x) => x.toFixed(1).padStart(6);
  console.log('nơi               LUFS   max3s  peak  <120Hz  nốt>1kHz   đạt');
  for (const r of rows) {
    const why = [];
    if (Math.abs(r.I - mid) > LIM.spread / 2) why.push('lệch'); if (r.S - r.I > LIM.st) why.push('max3s'); if (r.tp > LIM.tp) why.push('peak');
    if (r.I > ref - LIM.voice) why.push('át lời'); if (r.low > (ROAR.includes(r.id) ? LIM.roar : LIM.low)) why.push('trầm'); if (r.tones.length) why.push('nốt');
    if (why.length) bad++; r.why = why;
    console.log(r.id.padEnd(16) + n(r.I) + n(r.S) + n(r.tp) + `${r.low.toFixed(0).padStart(5)}%  ${r.tones.slice(0, 3).join(',').padEnd(14)} ${why.length ? '✗ ' + why.join(',') : '✓'}`
      + (r.music == null ? '' : `  [nhạc ${r.music.toFixed(1)} ${r.musicLow.toFixed(0)}% | môi trường ${r.amb.toFixed(1)} ${r.ambLow.toFixed(0)}%]`));
  }
  const Is = rows.map((r) => r.I), spread = Math.max(...Is) - Math.min(...Is);
  console.log(`độ to: ${Math.min(...Is).toFixed(1)} .. ${Math.max(...Is).toFixed(1)} LUFS, lệch ${spread.toFixed(1)} LU ${spread <= LIM.spread ? '✓' : '✗'}`);
  // tiếng bay tới / đáp xuống chồng lên nền: riser+pad rồi boom, thud
  const fx = [[2, 'pad', 0.9], [2, 'riser', 2.8, 0.4], [4.8, 'boom', 1], [8, 'thud'], [11, 'boom', 0.55]];
  let worst = -99;
  for (const pl of places.filter((x) => ['he-mat-troi', 'mat-troi', 'sao-moc', 'mat-trang'].includes(x.id))) worst = Math.max(worst, await p.evaluate((pl, f) => LD.peakFx(pl, f), pl, fx));
  console.log(`boom/thud/riser: peak cao nhất ${worst.toFixed(1)} dBFS ${worst <= LIM.tp ? '✓' : '✗'}`);
  if (worst > LIM.tp) bad++; if (spread > LIM.spread) bad++;
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify({ voice, rows, spread, fx: worst }));
  console.log(bad ? `✗ ${bad} mục chưa đạt` : '✓ tất cả đạt'); await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('✗ ' + e.message); process.exit(1); });
