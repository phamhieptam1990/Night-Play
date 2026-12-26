// Kiểm 3 giao diện Sáng/Tối/Kính mờ của Đại Dương: đo tương phản chữ trên ĐIỂM ẢNH THẬT (chụp lại với chữ trong suốt để lấy nền, lấy mức xấu 10%).
// Cần server: cd landing && python3 -m http.server 8123 ; NODE_PATH=<puppeteer-core> node scripts/daiduong/check-theme.js <mobile|desk> <thư-mục-ảnh> [light,dark,glass] [1,4]
const P = require('puppeteer-core'), fs = require('fs');
const [,, mode = 'mobile', out = 'shots/theme', themes = 'light,dark,glass', sizes = '1,4'] = process.argv;
const sleep = (t) => new Promise((r) => setTimeout(r, t));
const HIDE = '*, *::placeholder { color: transparent !important; -webkit-text-fill-color: transparent !important; caret-color: transparent !important; }'
  + ' *:not(.dd-cine-pill, .dd-cine-pill *) { text-shadow: none !important; }'   // phụ đề phim không có hộp: bóng chữ LÀ nền của nó, phải giữ khi đo
  + ' .kp-ui2 svg, .kp-scrim svg { visibility: hidden !important; }';
fs.mkdirSync(out, { recursive: true });

function collect() {
  const st = document.createElement('style'); st.textContent = '* { pointer-events: auto !important; } .kp-load, .dd-cine-veil, .dd-cine-exit, .kp-mascot { pointer-events: none !important; }'; document.head.append(st);
  const list = [];
  for (const root of document.querySelectorAll('.kp-ui2, .kp-scrim, .kp-toast.kp-on')) {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement; if (!n.textContent.trim() || el.closest('.kp-vh,[hidden]')) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      let op = 1; for (let p = el; p; p = p.parentElement) op *= +getComputedStyle(p).opacity;
      if (op < 0.3) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      const rects = [...rg.getClientRects()].filter((r) => {
        if (r.width < 2 || r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) return false;
        // dòng nằm lấn mép khung cuộn (bị cắt một nửa) thì nửa bị cắt đo nhầm vào nền phía ngoài: chỉ đo dòng hiện trọn
        for (let a = el; a; a = a.parentElement) {
          if (getComputedStyle(a).overflowY === 'visible' || a === document.body || a === document.documentElement) continue;
          const c = a.getBoundingClientRect(); if (r.top < c.top - 1 || r.bottom > c.bottom + 1) return false;
        }
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return hit && (el === hit || el.contains(hit));
      }).map((r) => [r.left, r.top, r.width, r.height]);
      const px = parseFloat(cs.fontSize);
      if (rects.length) list.push({ text: n.textContent.trim().slice(0, 30), cls: el.className?.toString?.().slice(0, 30), color: cs.color, op,
        need: px >= 24 || (px >= 18.6 && +cs.fontWeight >= 700) ? 3 : 4.5, rects });
    }
  }
  st.remove();
  return list;
}
async function measure(url, list) {
  const img = new Image(); img.src = url; await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const lum = (r, gr, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gr) + 0.0722 * f(b); };
  return list.map((t) => {
    const n = t.color.match(/[\d.]+/g).map(Number), k = t.color.startsWith('color(') ? 255 : 1, a = (n[3] ?? 1) * t.op, fg = [n[0] * k, n[1] * k, n[2] * k], all = [];
    for (const [x, y, w, h] of t.rects) {
      const d = g.getImageData(x, y, Math.max(1, w), Math.max(1, h)).data;
      for (let i = 0; i < d.length; i += 4 * 3) {
        const m = [0, 1, 2].map((j) => fg[j] * a + d[i + j] * (1 - a)), p = lum(...m), q = lum(d[i], d[i + 1], d[i + 2]);
        all.push((Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05));
      }
    }
    all.sort((u, v) => u - v);
    return { text: t.text, cls: t.cls, need: t.need, ratio: +all[Math.floor(all.length * 0.1)].toFixed(2) };
  });
}
(async () => {
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--mute-audio'] });
  let bad = 0, total = 0;
  for (const theme of themes.split(',')) for (const size of sizes.split(',')) {
    const ctx = await b.createBrowserContext(), p = await ctx.newPage();
    await p.setViewport(mode === 'mobile' ? { width: 375, height: 553, isMobile: true, hasTouch: true } : { width: 1280, height: 720 });
    p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.evaluateOnNewDocument((th, sz) => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', '1'); localStorage.setItem('theme', th);
      localStorage.setItem('kp-dai-duong', JSON.stringify({ theme: th, fs: +sz })); }, theme, size);
    await p.goto('http://localhost:8123/dai-duong/?debug=1&q=med', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__kp && window.__cine, { timeout: 30000 });
    await p.addStyleTag({ content: '.dd-debug{display:none}' });
    const shot = async (name) => {
      const tag = `${mode}-${theme}-fs${size}-${name}`;
      // giữ nút phim ở trạng thái hiện suốt lúc đo: nút tự mờ xen giữa hai lần chụp thì đo nhầm nền
      const awake = await p.addStyleTag({ content: '.dd-cine-top, .dd-cine-bar, .dd-cine-sub { transition: none !important; transform: none !important; }'
        + ' .dd-cine-top, .dd-cine-bar { opacity: 1 !important; }' });
      await sleep(900);
      await p.evaluate(() => window.dispatchEvent(new PointerEvent('pointermove'))); await sleep(400);   // đánh thức giao diện đã tự mờ
      const list = await p.evaluate(collect);
      await p.screenshot({ path: `${out}/${tag}.png` });
      const st = await p.addStyleTag({ content: HIDE }); await sleep(450);
      const bg = await p.screenshot({ encoding: 'base64' });
      await st.evaluate((n) => n.remove());
      await awake.evaluate((n) => n.remove());
      const res = await p.evaluate(measure, 'data:image/png;base64,' + bg, list);
      const fail = res.filter((r) => r.ratio < r.need); total += res.length; bad += fail.length;
      const got = await p.evaluate(() => document.documentElement.dataset.kpTheme);
      console.log(`${tag}: ${res.length} chữ, đạt ${res.length - fail.length}${got === theme ? '' : ' SAI THEME ' + got}`, fail.slice(0, 6).map((f) => `${f.cls}|${f.text}=${f.ratio}`).join('; '));
    };
    const click = async (re, sel = '.kp-ui2 button, .kp-scrim button') => { await p.evaluate((s, r) => [...document.querySelectorAll(s)].find((x) => new RegExp(r).test(x.textContent))?.click(), sel, re); await sleep(800); };
    const closeSheet = async () => { await p.keyboard.press('Escape'); await sleep(700); };
    for (const [d, id] of [[5, 'ca-he-ocellaris'], [9000, 'ca-oc-mariana']]) {
      await p.evaluate((m) => window.__kp.bar.set(m), d); await sleep(3500);
      await shot(`${d}-main`);
      await click('Cài đặt'); await shot(`${d}-settings`); await closeSheet();
      await p.evaluate((i) => window.__cine.open(i), id);
      await p.waitForFunction((i) => window.__cine.state.id === i && window.__cine.state.ready, { timeout: 25000 }, id); await sleep(2500);
      await p.evaluate(() => { const q = document.querySelector('.dd-cine .dd-title'); window.__title = [q, q.cloneNode(true)]; q.replaceWith(window.__title[1]); });
      await shot(`${d}-film`);
      await p.evaluate(() => window.__title[1].replaceWith(window.__title[0]));
      await p.waitForFunction(() => { const q = document.querySelector('.dd-cine-pill'); return q && !q.hidden; }, { timeout: 15000 }); await sleep(400);
      // đứng yên phụ đề khi đo (hai ảnh chụp cách nhau, phụ đề thật có thể đã sang câu khác)
      await p.evaluate(() => { const q = document.querySelector('.dd-cine-pill'); window.__pill = [q, q.cloneNode(true)]; q.replaceWith(window.__pill[1]); });
      await shot(`${d}-phude`);
      await p.evaluate(() => window.__pill[1].replaceWith(window.__pill[0]));
      await p.evaluate(() => document.querySelector('.dd-cine-info').click()); await sleep(1500);   // nút có thể đang tự ẩn khi đang kể await shot(`${d}-card`);
      await p.evaluate(() => window.__kp.card.close()); await sleep(500);
      await p.evaluate(() => window.__cine.close()); await sleep(2500);
    }
    await click('Loài'); await shot('species'); await closeSheet();
    await click('Sổ tay'); await shot('journal'); await closeSheet();
    await click('Cài đặt'); await click('Ghi công', '.kp-cell'); await shot('credits'); await closeSheet();
    await ctx.close();
  }
  console.log(`TỔNG: ${total} chữ, lỗi ${bad}`);
  await b.close();
})();
