// Kiểm "Giọng kể" trên trang Titanic bằng Chrome thật: mặc định ke, nhớ lựa chọn, lùi giọng (R2 404 không CORS, HTML 200), đổi giữa câu, đổi nhanh, phụ đề theo mốc, nghe thử, tour vai.
// Chạy: NODE_PATH=<puppeteer-core> node scripts/titanic/check-giong-ke.js [--base=http://127.0.0.1:8126] [--shot=thư-mục]
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=').slice(1).join('=') || d;
const BASE = arg('base', 'http://127.0.0.1:8126'), SHOT = arg('shot', ''), ID = 'zone-grand-staircase';
const AUDIO = path.join(__dirname, '..', '..', 'landing', 'titanic', 'audio');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, msg) => { console.log((c ? '✓ ' : '✗ ') + msg); if (!c) fails++; };

// theo dõi nguồn phát lời kể (buffer đã giải mã từ mp3) và phụ đề
function spy() {
  const urls = new WeakMap(), live = (window.__live = new Set()); window.__log = []; window.__caps = [];
  const ab = Response.prototype.arrayBuffer;
  Response.prototype.arrayBuffer = async function () { const a = await ab.call(this); urls.set(a, this.url); return a; };
  const dec = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (a, ...r) { const u = urls.get(a); return dec.call(this, a, ...r).then((b) => { b.__url = u; return b; }); };
  const P = AudioBufferSourceNode.prototype, st = P.start, sp = P.stop;
  P.start = function (...a) {
    const u = this.buffer?.__url; if (u) { live.add(this); window.__log.push({ url: u, t: performance.now() }); this.addEventListener('ended', () => live.delete(this)); }
    if (u) { const c = this.context, t0 = c.currentTime; window.__clock = () => c.currentTime - t0; }
    return st.apply(this, a);
  };
  P.stop = function (...a) { live.delete(this); return sp.apply(this, a); };
  new MutationObserver(() => { const t = document.querySelector('.tt-sub-t')?.textContent; if (t && window.__caps.at(-1)?.text !== t) window.__caps.push({ text: t, t: performance.now(),
    a: window.__clock?.() }); })
    .observe(document, { subtree: true, childList: true, characterData: true });
}
// mode: r2 = 'cors404' | 'ok' | 'down'; ke/nhe = 'ok' | 'html' | '404'
async function open(br, { r2 = 'cors404', ke = 'ok', nhe = 'ok', store, set = {}, w = 390, h = 844 } = {}) {
  const ctx = await br.createBrowserContext(), p = await ctx.newPage(); p.__ctx = ctx; p.__req = []; p.__err = [];
  await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await p.setBypassServiceWorker(true); await p.setRequestInterception(true);
  p.on('request', (q) => {
    const u = q.url(), m = /(?:\/titanic\/audio\/)(ke\/)?(vi|en)\/([^/?]+\.mp3)$/.exec(u);
    if (!m) return q.continue();
    p.__req.push(u);
    if (u.startsWith('https://voice.nightplay.vn/')) {
      if (r2 === 'ok') { const f = path.join(AUDIO, m[1] || '', m[2], m[3]); if (fs.existsSync(f)) return q.respond({ status: 200, contentType: 'audio/mpeg', headers: {
        'Access-Control-Allow-Origin': '*' }, body: fs.readFileSync(f) }); }
      return r2 === 'down' ? q.abort() : q.respond({ status: 404, body: 'no' });   // 404 KHÔNG có CORS
    }
    const mode = m[1] ? ke : nhe;
    if (mode === 'html') return q.respond({ status: 200, contentType: 'text/html', body: '<!doctype html>404' });
    if (mode === '404') return q.respond({ status: 404, body: 'no' });
    q.continue();
  });
  // lỗi mạng do chính bài thử dựng (404/CORS) không tính là lỗi mã
  p.on('pageerror', (e) => p.__err.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|CORS policy|favicon/.test(m.text())) p.__err.push(m.text()); });
  await p.evaluateOnNewDocument(spy);
  await p.evaluateOnNewDocument((s, g) => {
    if (sessionStorage.getItem('gk-init')) return; sessionStorage.setItem('gk-init', '1');
    localStorage.setItem('tt-set', JSON.stringify({ theme: 'dark', fs: 1, lang: 'vi', tod: 'day', ob: true, ...s })); if (g) localStorage.setItem('np-giong-ke', g);
    localStorage.setItem('tt-voyage-seen', '1'); sessionStorage.setItem('tt-intro-seen', '1');
  }, set, store);
  await p.goto(BASE + '/titanic/?dbg=1', { waitUntil: 'load' });
  await p.waitForFunction(() => window.TTNarrate, { timeout: 60000 }); await wait(2500);
  await p.mouse.click(w / 2, h / 3); await wait(400);
  return p;
}
const close = async (p, name) => { ok(!p.__err.length, name + ': 0 lỗi console' + (p.__err.length ? ' → ' + p.__err.slice(0, 3).join(' | ').slice(0, 300) : '')); await p.__ctx.close(); };
const narrate = (p, id = ID) => p.evaluate((i) => window.TTNarrate.narrate(i, {}), id);
const live = (p) => p.evaluate(() => [...window.__live].map((s) => s.buffer.__url));
const playing = async (p, ms = 15000) => { await p.waitForFunction(() => window.__live.size > 0, { timeout: ms }).catch(() => {}); return live(p); };
const isKe = (u) => /\/audio\/ke\/(vi|en)\//.test(u || '');
const caption = (p) => p.evaluate(() => (document.querySelector('.tt-sub:not([hidden]) .tt-sub-t')?.textContent || ''));
const openSettings = async (p) => {
  await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Cài đặt|Settings/.test((x.getAttribute('aria-label') || '') + x.textContent)); b.click(); });
  await p.waitForSelector('.gk-row', { timeout: 10000 }).catch(() => {}); await wait(600);
};
const pick = (p, g) => p.evaluate((v) => document.querySelector('.gk-row[data-giong="' + v + '"] .gk-chon').click(), g);
const hear = (p, g) => p.evaluate((v) => document.querySelector('.gk-row[data-giong="' + v + '"] .gk-nghe').click(), g);

const T = {
  async macDinh(br) {
    const p = await open(br); await narrate(p); const l = await playing(p);
    ok(l.length === 1 && isKe(l[0]), 'mặc định (chưa chọn) là ke: ' + l);
    ok(p.__req.some((u) => u.startsWith('https://voice.nightplay.vn/titanic/audio/ke/')), 'thử R2 trước; R2 404 không CORS thì lấy bản cùng máy chủ');
    await wait(6500);
    const r = await p.evaluate(() => ({ t0: window.__log[0].t, caps: window.__caps }));
    const man = JSON.parse(fs.readFileSync(path.join(AUDIO, 'ke', 'vi', 'manifest.json')))[ID];
    const at = (r.caps.find((c) => /^Ngày nay/.test(c.text))?.t - r.t0) / 1000;
    ok(Math.abs(at - man.m[1][0]) < 0.6, `phụ đề câu 2 theo mốc: hiện ${at.toFixed(2)}s, mốc ${man.m[1][0]}s`);
    await openSettings(p);
    ok(await p.evaluate(() => document.querySelector('.gk-chon[aria-pressed="true"]')?.closest('.gk-row').dataset.giong === 'ke'), 'Cài đặt đánh dấu Kể chuyện');
    await close(p, 'macDinh');
  },
  async lechUI(br) {   // đường thật qua giao diện: chữ trong DOM so với đồng hồ tiếng, cả hai giọng
    for (const [store, lang] of [['ke', 'vi'], ['nhe', 'vi'], ['ke', 'en'], ['nhe', 'en']]) {
      const man = path.join(AUDIO, store === 'ke' ? 'ke' : '', lang, 'manifest.json'), m = fs.existsSync(man) && JSON.parse(fs.readFileSync(man))[ID];
      if (!m) { console.log(`· ${store}/${lang}: chưa có mốc cho ${ID}, bỏ qua`); continue; }
      const p = await open(br, { store, set: { lang } }); await narrate(p); await playing(p); await wait(m.d * 1000 + 300);
      const lech = await p.evaluate(async (marks) => {
        const { cau } = await import('/giong-ke/giong-ke.js'), d = await (await fetch('data/narration-' + document.documentElement.lang + '.json')).json();
        const s = cau(d.items.find((i) => i.id === 'zone-grand-staircase').text);
        return s.map((c, i) => { const hit = window.__caps.find((x) => c.startsWith(x.text) && x.a != null); return hit ? hit.a - marks[i][0] : 99; });
      }, m.m);
      ok(lech.every((v) => v >= -0.2 && v <= 0.05), `${store}/${lang} trên trang: lệch đầu câu ${lech.map((v) => v.toFixed(3)).join(', ')} s`);
      await close(p, 'lechUI');
    }
  },
  async lechMoiClip(br) {   // mọi clip đã có: giải mã thật, chạy đúng bộ lịch phụ đề theo đồng hồ AudioContext (phát song song)
    const p = await open(br);
    for (const giong of ['ke', 'nhe']) for (const lang of ['vi', 'en']) {
      const dir = path.join(AUDIO, giong === 'ke' ? 'ke' : '', lang);
      const ids = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)) : [];
      const r = await p.evaluate(async (ids, giong, lang) => {
        const G = await import('/giong-ke/giong-ke.js'), { split } = await import('./js/tt-sentence.js');
        const text = Object.fromEntries((await (await fetch('data/narration-' + lang + '.json')).json()).items.map((i) => [i.id, i.text]));
        const ctx = new AudioContext(), mute = ctx.createGain(); mute.gain.value = 0; mute.connect(ctx.destination); await ctx.resume();
        const out = { n: 0, khong: 0, sai: [], max: 0, min: 0, o: '', on: [] };
        // chỗ tiếng thật bắt đầu (sau lặng) quanh mốc, trong buffer trình duyệt giải mã: xem mốc có lệch tiếng không
        const onset = (buf, a) => {
          const d = buf.getChannelData(0), w = Math.round(buf.sampleRate * 0.01), rms = (j) => Math.sqrt(d.subarray(j, j + w).reduce((n, v) => n + v * v, 0) / w);
          for (let j = Math.max(0, Math.round((a - 0.12) * buf.sampleRate)); j < (a + 0.3) * buf.sampleRate; j += w) if (rms(j) > 0.01) return j / buf.sampleRate - a;
          return 0.3;
        };
        for (let k = 0; k < ids.length; k += 24) await Promise.all(ids.slice(k, k + 24).map(async (id) => {
          const file = 'audio/' + lang + '/' + id + '.mp3', moc = await G.mocCau(file, giong); if (!moc) { out.khong++; return; }
          const buf = await ctx.decodeAudioData(await (await fetch(G.giongUrl(file, giong))).arrayBuffer());
          if (G.cau(text[id]).length !== moc.m.length || Math.abs(moc.d - buf.duration) >= 0.6) { out.sai.push(id); return; }
          const lich = G.phuDe(text[id], buf.duration * 1000, moc, (t) => split(t, 90)), shown = [];
          const src = ctx.createBufferSource(); src.buffer = buf; src.connect(mute); src.start(); const t0 = ctx.currentTime;
          await new Promise((res) => {
            const stop = G.chayPhuDe(lich, () => ctx.currentTime - t0, (s, i) => { shown[i] = ctx.currentTime - t0; });
            src.onended = () => { stop(); res(); };
          });
          moc.m.forEach(([a]) => {
            const i = lich.findIndex((c) => Math.abs(c[0] - a * 1000) < 1), v = shown[i] == null ? 99 : shown[i] - a; out.n++;
            if (a > 0.2) out.on.push(onset(buf, a));
            if (v > out.max) out.max = v; if (v < out.min) out.min = v; if (v < -0.2 || v > 0.05) out.o = id;
          });
        }));
        await ctx.close(); return out;
      }, ids, giong, lang);
      if (!r.n && !r.sai.length) { console.log(`· ${giong}/${lang}: ${ids.length} clip, chưa có mốc (phụ đề chia theo chữ)`); continue; }
      r.on.sort((a, b) => a - b);
      const q = (k) => r.on[Math.floor((r.on.length - 1) * k)]?.toFixed(2);
      if (r.on.length) console.log(`  · tiếng thật so với mốc (câu 2+): giữa ${q(0.5)} s, 95% ≤ ${q(0.95)} s, sớm nhất ${q(0)} s`);
      ok(!r.sai.length && !r.o, `${giong}/${lang}: ${ids.length - r.khong} clip, ${r.n} câu, lệch ${r.min.toFixed(3)}..${r.max.toFixed(3)} s`
        + (r.khong ? `; ${r.khong} clip chưa có mốc` : '') + (r.sai.length ? '; mốc không khớp chữ/thời lượng: ' + r.sai.slice(0, 5) : '') + (r.o ? '; ngoài ngưỡng: ' + r.o : ''));
    }
    await close(p, 'lechMoiClip');
  },
  async luuVaDoi(br) {
    const p = await open(br); await openSettings(p); await narrate(p); await playing(p); await wait(1500);
    await pick(p, 'nhe'); await wait(900); let l = await live(p);
    ok(l.length === 1 && !isKe(l[0]), 'đổi giữa câu → đọc lại mục đó bằng giọng Trò chuyện: ' + l);
    ok((await p.evaluate(() => window.TTNarrate.now())) === ID, 'vẫn đúng mục đang kể');
    for (const g of ['ke', 'nhe', 'ke', 'nhe', 'ke']) { await pick(p, g); await wait(60); }
    await wait(1500); l = await live(p);
    ok(l.length === 1 && isKe(l[0]), 'đổi nhanh 5 lần: chỉ còn 1 nguồn phát, đúng giọng cuối (' + l.length + ')');
    for (const g of ['nhe', 'ke', 'nhe', 'ke', 'nhe']) await pick(p, g);
    await wait(1500); l = await live(p);
    ok(l.length === 1 && !isKe(l[0]), 'đổi liền tay 5 lần: 1 nguồn phát (' + l.length + ')');
    await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.TTNarrate, { timeout: 60000 }); await wait(2000); await p.mouse.click(195, 280); await wait(300);
    await narrate(p); l = await playing(p);
    ok((await p.evaluate(() => localStorage.getItem('np-giong-ke'))) === 'nhe' && l.length === 1 && !isKe(l[0]), 'tải lại vẫn nhớ Trò chuyện');
    await close(p, 'luuVaDoi');
  },
  async ngheThu(br) {
    const p = await open(br); await openSettings(p); await narrate(p); await playing(p);
    await hear(p, 'nhe'); await wait(1200); let l = await live(p);
    ok(l.length === 1 && !isKe(l[0]), 'nghe thử Trò chuyện thay lời đang đọc (1 nguồn)');
    for (const g of ['ke', 'nhe', 'ke', 'nhe', 'ke']) { await hear(p, g); await wait(40); }
    await wait(1200); l = await live(p);
    ok(l.length === 1 && isKe(l[0]), 'bấm nghe thử nhanh 5 lần: 1 nguồn, giọng cuối (' + l.length + ')');
    ok(await p.evaluate(() => document.querySelector('.gk-row[data-giong="ke"] .gk-nghe').dataset.on === 'true'), 'nút đang nghe hiện ■');
    await hear(p, 'ke'); await wait(300); ok((await live(p)).length === 0, 'bấm lại thì dừng');
    await narrate(p, 'zone-boat-deck'); await playing(p); await wait(500); await hear(p, 'ke'); await narrate(p, 'zone-boat-deck'); await wait(1200);
    ok((await live(p)).length === 1 && await p.evaluate(() => !document.querySelector('.gk-nghe[data-on="true"]')), 'lời kể mới cắt nghe thử, nút trở về ▶');
    await close(p, 'ngheThu');
  },
  async r2co(br) {
    const p = await open(br, { r2: 'ok' }); await narrate(p); const l = await playing(p);
    ok(l.length === 1 && l[0].startsWith('https://voice.nightplay.vn/titanic/audio/ke/'), 'R2 có tệp thì phát từ R2: ' + l);
    await close(p, 'r2co');
  },
  async thieuKe(br) {
    for (const ke of ['html', '404']) {
      const p = await open(br, { ke, r2: ke === 'html' ? 'cors404' : 'down' }); await narrate(p); const l = await playing(p);
      ok(l.length === 1 && !isKe(l[0]), `thiếu ke (${ke === 'html' ? 'HTML 200' : '404'}) → giọng cũ: ${l}`);
      await openSettings(p); await hear(p, 'ke'); await wait(1500);
      ok(await p.evaluate(() => /Chưa nghe được/.test(document.querySelector('.gk-row[data-giong="ke"] .gk-sub').textContent)) && (await live(p)).length === 0,
        'nghe thử giọng thiếu: báo chưa có, không phát nhầm giọng');
      await close(p, 'thieuKe-' + ke);
    }
  },
  async thieuCa(br) {
    const p = await open(br, { ke: 'html', nhe: '404' }); await narrate(p); await wait(2000);
    const a = await caption(p); await wait(4500); const b = await caption(p);
    ok(a && b && a !== b && (await live(p)).length === 0, `thiếu cả hai → phụ đề vẫn chạy: "${a.slice(0, 30)}…" → "${b.slice(0, 30)}…"`);
    await close(p, 'thieuCa');
  },
  async tourVai(br) {
    const p = await open(br);
    const next = await p.evaluate(async () => {
      const r = await import('./js/tt-role.js'), d = await (await import('./js/tt-role-data.js')).loadRoles(), role = d.roles[0];
      r.startRole(role.id); await r.visit(); return role.stops[1].voice;
    });
    await wait(9000);
    ok(p.__req.some((u) => u.endsWith('/audio/ke/vi/' + next + '.mp3')), 'tour vai: tải trước điểm kế bằng giọng ke (' + next + ')');
    await close(p, 'tourVai');
  },
  async anh(br) {   // ảnh phần cài đặt + đo vùng chạm
    if (!SHOT) return;
    for (const [theme, fsz, lang, w, h] of [['dark', 1, 'vi', 390, 844], ['light', 1, 'vi', 390, 844], ['glass', 1, 'en', 390, 844], ['dark', 4, 'en', 375, 553], ['light', 4, 'vi', 320,
      568], ['glass', 4, 'vi', 375, 553]]) {
      const p = await open(br, { set: { theme, fs: fsz, lang }, w, h }); await openSettings(p);
      const m = await p.evaluate(() => {
        const g = document.querySelector('.gk-list').closest('.tt-grp'); g.scrollIntoView({ block: 'center' });
        const bs = [...g.querySelectorAll('button')].map((b) => b.getBoundingClientRect()), r = g.getBoundingClientRect();
        return { min: Math.min(...bs.map((b) => Math.min(b.width, b.height))), in: bs.every((b) => b.left >= 0 && b.right <= innerWidth), over: g.scrollWidth - g.clientWidth };
      });
      ok(m.min >= 44 && m.in && m.over <= 0, `${theme} fs${fsz} ${lang} ${w}x${h}: vùng chạm ≥44 (${Math.round(m.min)}), không tràn ngang`);
      await wait(500); await p.screenshot({ path: path.join(SHOT, `${theme}-fs${fsz}-${lang}-${w}.png`) });
      await close(p, 'anh');
    }
  },
};
(async () => {
  const br = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
    args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio', '--use-angle=metal', '--enable-gpu'] });
  try { for (const [k, fn] of Object.entries(T)) { if (arg('only', '') && !arg('only', '').split(',').includes(k)) continue; console.log('— ' + k); await fn(br); } }
  catch (e) { ok(false, 'bài kiểm ném lỗi: ' + e.stack); }
  finally { await br.close(); }
  console.log(fails ? `${fails} mục hỏng` : '✓ tất cả đạt'); process.exit(fails ? 1 : 0);
})();
