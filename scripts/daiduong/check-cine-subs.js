// Đo lúc phụ đề hiện so với mốc đầu câu trong mp3 (manifest.json đo bằng khoảng lặng): node scripts/daiduong/check-cine-subs.js [vi|en]
// Phát thật từng mục (27 × ngôn ngữ, tốc độ 2x) qua đúng narr + story của phim. Đạt: lệch trong [-0,2 ; +0,05] s và đủ mọi câu.
// Cần server: cd landing && python3 -m http.server 8123 ; NODE_PATH=<thư mục có puppeteer-core>
const P = require('puppeteer-core');
const langs = process.argv[2] ? [process.argv[2]] : ['vi', 'en'];
(async () => {
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
    args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'], protocolTimeout: 900000 });
  let fail = 0;
  for (const lang of langs) {
    const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.setRequestInterception(true);   // dùng mp3 trên máy (đúng tệp đã đo)
    p.on('request', (r) => (/data\/cdn\.json/.test(r.url()) ? r.respond({ contentType: 'application/json', body: '{}' }) : r.continue()));
    await p.goto('http://localhost:8123/dai-duong/sitemap.xml');
    await p.goto('http://localhost:8123/dai-duong/nguon/', { waitUntil: 'load' });
    await p.evaluate((l) => localStorage.setItem('kp-dai-duong', JSON.stringify({ lang: l })), lang);
    await p.goto('http://localhost:8123/dai-duong/', { waitUntil: 'load' }); await p.waitForFunction(() => window.__kp);
    const out = await p.evaluate(async () => {
      const { createNarration } = await import('./js/dd-narration.js'), { createStory } = await import('./js/cine/cine-story.js');
      const { S } = await import('../kham-pha/engine/js/kp-state.js');
      const narr = createNarration(); await narr.ready;
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () { this.playbackRate = 2; return play.call(this); };
      const ids = (await (await fetch('data/narration-' + S.lang + '.json')).json()).items.map((i) => i.id).filter((i) => !i.startsWith('kid-'));
      const kids = (await (await fetch('data/narration-' + S.lang + '.json')).json()).items.map((i) => i.id)
        .filter((i) => /^kid-(?!an-|bao-)/.test(i));   // kid-an/kid-bao: câu rời của chế độ bé (check-sound.js kiểm)
      const res = [];
      for (const [id, kid] of [...ids.map((i) => [i, false]), ...kids.map((i) => [i.slice(4), true])]) {
        S.kid = kid;
        const story = createStory(narr); story.set({ id, narr: id });
        const real = narr.marks(id); if (!real) { res.push({ id, miss: 'không có mốc' }); continue; }
        const seen = new Map(); let ok = true;
        story.begin(true).then((v) => { ok = v; });
        await new Promise((done) => { const t0 = performance.now(); const step = () => {
          const c = story.current(); if (c && !seen.has(c.at)) seen.set(c.at, c.t - c.at);
          if ((!c && !story.playing() && performance.now() - t0 > 800) || performance.now() - t0 > 40000) done(); else requestAnimationFrame(step); }; step(); });
        const lags = real.m.map(([s]) => [...seen].find(([at]) => Math.abs(at - s) < 1e-6)?.[1]);
        res.push({ id: (kid ? 'kid-' : '') + id, ok, n: real.m.length, lags, cues: seen.size });
        story.stop();
      }
      return res;
    });
    const all = out.flatMap((r) => r.lags || []).filter((x) => x != null);
    const bad = out.filter((r) => r.miss || !r.ok || r.lags.some((x) => x == null || x < -0.2 || x > 0.05));
    fail += bad.length;
    console.log(lang, 'mục', out.length, 'câu đo', all.length, 'nhịp', out.reduce((n, r) => n + (r.cues || 0), 0), 'lệch', Math.min(...all).toFixed(3), '..', Math.max(...all).toFixed(3), 'lỗi', bad.length);
    for (const r of bad.slice(0, 8)) console.log('FAIL', JSON.stringify(r));
    await p.close();
  }
  console.log('FAIL =', fail); await b.close();
})();
