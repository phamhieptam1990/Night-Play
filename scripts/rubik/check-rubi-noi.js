// Giọng Rubi: NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-rubi-noi.js [files|ui]
// files: đủ tệp mp3 cho mọi câu cố định, mono 32 kbps, không thừa, câu viết thẳng trong mã còn nguyên trong mã, không câu nào có ký hiệu nước.
// ui: trang thật: đọc đúng câu đang hiện, không chồng tiếng, xoay khối thì im, nút tắt/bật nhớ lựa chọn (riêng với hiệu ứng), mất mạng/mạng chậm thì chỉ có chữ.
const fs = require('fs'), path = require('path'), V = require('./voice-lines.js');
const R = path.join(__dirname, '../../landing/rubik/'), errs = [], ok = (c, m) => { if (!c && errs.length < 30) errs.push('FAIL ' + m); };
function files() {
  const man = JSON.parse(fs.readFileSync(R + 'js/data/voice.json', 'utf8')), lines = V.lines();
  const code = fs.readdirSync(R + 'js').filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(R + 'js/' + f, 'utf8')).join('\n');
  V.UI.forEach((p) => p.forEach((s) => ok(code.includes(s), 'câu không còn đúng như trong mã: ' + s)));
  let total = 0, secs = 0;
  for (const l of ['vi', 'en']) {
    const want = lines[l], have = Object.keys(man[l] || {}), used = new Set();
    want.forEach((s) => { ok(man[l] && man[l][s], l + ' thiếu: ' + s); ok(V.spoken(s), 'có ký hiệu: ' + s); });
    have.forEach((s) => {
      ok(want.includes(s), l + ' thừa: ' + s); const [h, d] = man[l][s], f = R + 'audio/voice/' + l + '/' + h + '.mp3'; used.add(h + '.mp3'); secs += d;
      if (!fs.existsSync(f)) { ok(false, 'thiếu tệp ' + f); return; }
      const b = fs.readFileSync(f); total += b.length;
      ok(b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && (b[3] >> 6) === 3, 'không phải mp3 mono: ' + f);
      ok(Math.abs(b.length / 4000 - d) < 0.6 && d > 0.3 && d < 12, 'độ dài lạ ' + d + 's ' + b.length + 'B: ' + s);
    });
    fs.readdirSync(R + 'audio/voice/' + l).forEach((n) => ok(used.has(n), 'tệp mồ côi ' + l + '/' + n));
  }
  ok(!fs.readFileSync(R + 'shell.json', 'utf8').includes('.mp3'), 'mp3 lọt vào shell tải sẵn');
  console.log('files: vi ' + lines.vi.length + ' câu, en ' + lines.en.length + ' câu, ' + (total / 1024).toFixed(0) + ' KB, ' + Math.round(secs) + ' giây tiếng');
}
async function ui() {
  const { launch, open } = require('./check-page.js'), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), br = await launch(), e = [];
  const spy = (pg) => pg.evaluate(() => {   // đếm tiếng giọng đang phát thật (bỏ tiếng đã stop và tiếng hiệu ứng)
    window.__live = 0; window.__max = 0; const P = AudioContext.prototype, make = P.createBufferSource;
    P.createBufferSource = function () {
      const s = make.call(this), start = s.start.bind(s), stop = s.stop.bind(s); let on = false; const off = () => { if (on) { on = false; window.__live--; } };
      s.start = (...a) => { if (s.buffer && s.buffer.duration > 0.45) { on = true; window.__live++; window.__max = Math.max(window.__max, window.__live); } start(...a); };
      s.stop = (...a) => { off(); stop(...a); }; s.addEventListener('ended', off); return s;
    };
  });
  const info = (pg) => pg.evaluate(() => RB.voice.info()), bubble = (pg) => pg.evaluate(() => document.querySelector('.rb-say').textContent);
  const gesture = (pg) => pg.mouse.click(5, 300);
  const openL = async (pg, id) => { await pg.evaluate((i) => RB.lessons.openId(i), id); await pg.waitForFunction(() => { const x = RB.lessons.practice(); return x && !RB.anim.isBusy(); }); };
  const hush = (pg) => pg.evaluate(() => { RB.voice.stop(); window.__max = window.__live; });
  for (const lang of ['vi', 'en']) {
    const pg = await open(br, { errs: e }); await gesture(pg); await spy(pg);
    if (lang === 'en') await pg.evaluate(() => RB.i18n.setLang('en'));
    ok(await pg.evaluate((l) => RB.i18n.lang === l, lang), 'ngôn ngữ ' + lang);
    await openL(pg, 1);
    ok(await pg.waitForFunction(() => document.querySelector('.rb-say .rb-vwait'), { timeout: 4000, polling: 20 }).then(() => true, () => false), lang + ': phụ đề câu chưa đọc nhạt hơn');
    await sleep(1500);
    let i = await info(pg), text = await bubble(pg);
    ok(i.log.length >= 1 && text.includes(i.log[i.log.length - 1].text), lang + ': đọc đúng câu đang hiện: ' + JSON.stringify(i.log.map((x) => x.text)) + ' / ' + text);
    ok(i.playing, lang + ': đang phát');
    await pg.waitForFunction(() => !RB.voice.info().playing, { timeout: 20000 }); await sleep(300);
    ok((await info(pg)).log.length >= 2 && !(await pg.evaluate(() => !!document.querySelector('.rb-say .rb-vwait'))), lang + ': đọc hết các câu, chữ sáng lại');
    // nói dồn: không bao giờ hai tiếng chồng nhau
    await hush(pg);
    const lines = V.lines()[lang].slice(10, 22);
    for (const s of lines) { await pg.evaluate((t) => { RB.voice.say(document.querySelector('.rb-say'), (document.querySelector('.rb-say').textContent = t)); }, s); await sleep(120); }
    await sleep(600); ok((await pg.evaluate(() => window.__max)) === 1 && (await info(pg)).log.length >= 6, lang + ': không chồng câu (tối đa ' + (await pg.evaluate(() => window.__max)) + ')');
    // tay người xoay: giọng nhường
    await pg.evaluate(() => { document.querySelector('.rb-pk-act').click(); }); await pg.waitForFunction(() => RB.lessons.practice().view === 'do' && !RB.anim.isBusy()); await sleep(900);
    await pg.evaluate((t) => { RB.voice.say(document.querySelector('.rb-say'), (document.querySelector('.rb-say').textContent = t)); }, V.lines()[lang][31]); await sleep(500);
    ok((await info(pg)).playing, lang + ': đang phát trước khi xoay');
    await pg.evaluate(() => RB.anim.move('U', { source: 'user' })); ok((await pg.evaluate(() => window.__live)) === 0 && !(await info(pg)).playing, lang + ': xoay thì giọng dừng');
    // thoát bài: im
    await pg.evaluate((t) => { RB.voice.say(null, t); }, V.lines()[lang][4]); await sleep(300); await pg.evaluate(() => RB.lessons.exit()); await sleep(300);
    ok(!(await info(pg)).playing && (await pg.evaluate(() => window.__live)) === 0, lang + ': thoát bài thì im');
    await pg.browserContext().close();
  }
  // tắt/bật bằng nút, nhớ sau khi tải lại, riêng với hiệu ứng
  let pg = await open(br, { errs: e, set: { sound: false } }); await gesture(pg); await openL(pg, 2); await sleep(1500);
  ok((await info(pg)).log.length >= 1, 'tắt hiệu ứng thì giọng vẫn nói');
  await pg.click('#rb-voice'); ok(!(await info(pg)).playing && !(await info(pg)).on, 'bấm tắt thì im ngay');
  const n = (await info(pg)).log.length; await pg.evaluate((t) => { RB.voice.say(null, t); }, V.lines().vi[0]); await sleep(600); ok((await info(pg)).log.length === n, 'đã tắt thì không phát');
  await pg.reload({ waitUntil: 'load' }); await pg.waitForFunction(() => window.RB && RB.voice && RB.lessons);
  ok(!(await pg.evaluate(() => RB.voice.isOn())), 'nhớ lựa chọn tắt');
  await gesture(pg); await openL(pg, 2); ok((await pg.evaluate(() => document.querySelector('#rb-voice').getAttribute('aria-pressed'))) === 'false', 'nút hiện trạng thái tắt');
  await pg.click('#rb-voice'); ok(await pg.evaluate(() => RB.voice.isOn()), 'bật lại');
  await pg.browserContext().close();
  // mất mạng phần giọng (thiếu danh sách / thiếu mp3 / mạng chậm): im lặng, chữ đủ, không lỗi trang
  for (const mode of ['no-manifest', 'no-mp3', 'slow']) {
    const own = []; pg = await open(br, { errs: own }); pg.removeAllListeners('request');
    pg.on('request', (r) => {
      const u = r.url(), p = new URL(u).pathname;
      if (/__reload|^https?:\/\/(?!localhost)/.test(u)) return r.abort();
      if ((mode === 'no-manifest' && /voice\.json/.test(u)) || (mode === 'no-mp3' && /\.mp3/.test(u))) return r.abort();
      if (mode === 'slow' && /\.mp3/.test(u)) return setTimeout(() => r.continue().catch(() => {}), 4000);
      const f = path.join(__dirname, '../..', p); return p.startsWith('/shared/') && fs.existsSync(f) ? r.respond({ body: fs.readFileSync(f), contentType: 'text/javascript' }) : r.continue();
    });
    await pg.setCacheEnabled(false); await gesture(pg); await openL(pg, 3); const first = await bubble(pg); await sleep(mode === 'slow' ? 5000 : 1200);
    ok((await info(pg)).log.length === 0, mode + ': không phát muộn/không phát');
    ok(/Tầng giữa\. .*sang phải và sang trái\./.test(first), mode + ': chữ vẫn đủ: ' + first);
    own.filter((x) => !/Failed to load resource/.test(x)).forEach((x) => e.push(mode + ' ' + x));
    await pg.browserContext().close();
  }
  e.forEach((x) => ok(false, x)); await br.close();
  console.log('ui: vi+en đúng câu, phụ đề theo câu, không chồng, xoay/thoát thì im, tắt/bật nhớ, mất mạng/chậm');
}
(async () => {
  const part = process.argv[2];
  if (part !== 'ui') files();
  if (part !== 'files') await ui();
  console.log(errs.length ? errs.join('\n') : '✓ Rubi nói đạt'); process.exit(errs.length ? 1 : 0);
})();
