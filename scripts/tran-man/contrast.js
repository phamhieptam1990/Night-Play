const L = require('./lib'), SC = require('./scen');
const list = ['walk', 'ext', 'film', 'night', 'country', 'planet'].map((n) => ({ name: n, n, size: [375, 553], theme: 'light', dpr: 2 }));
L.run(list, async (br, c) => {
  const sc = SC[c.n], p = await L.open(br, { ...c, url: sc.url });
  try {
    await sc.go(p); await L.wait(3000);
    // đóng băng phụ đề (không đổi câu giữa hai lần chụp)
    await p.evaluate(() => { const h = window.setInterval(() => {}, 1e6); for (let i = 1; i < h; i++) clearInterval(i); window.requestAnimationFrame = () => 0; });
    await L.wait(600);
    const rects = await p.evaluate(() => [...document.querySelectorAll('.pd-chu')].filter((e) => e.getClientRects().length && e.textContent.trim() && +getComputedStyle(e.closest('.tt-sub, .tt-vy-card, .vt-vsub, .tt-ar-ph, body')).opacity > 0.5)
      .filter((e) => !e.classList.contains('tt-ar-credit')).map((e) => { const r = e.getBoundingClientRect(); return [r.left - 4, r.top - 4, r.width + 8, r.height + 8]; }));
    const a = await p.screenshot({ encoding: 'base64' });
    await p.addStyleTag({ content: '.pd-chu, .pd-chu * { -webkit-text-fill-color: transparent !important; }' }); await L.wait(200);
    const b = await p.screenshot({ encoding: 'base64' });
    const res = await p.evaluate(async (a, b, rects) => {
      const load = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const cv = new OffscreenCanvas(i.width, i.height), x = cv.getContext('2d'); x.drawImage(i, 0, 0); return x; };
      const A = await load(a), B = await load(b), lum = (r, g, bb) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bb); };
      const out = [];
      for (const [rx, ry, rw, rh] of rects) {
        const [x, y, w, h] = [rx, ry, rw, rh].map((v) => Math.max(0, Math.round(v * 2))), da = A.getImageData(x, y, w, h).data, db = B.getImageData(x, y, w, h).data, m = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) { const k = i * 4; if (da[k] > 215 && da[k + 1] > 215 && da[k + 2] > 215 && (da[k] - db[k]) + (da[k + 1] - db[k + 1]) > 90) m[i] = 1; }
        const near = (i, d) => { const cx = i % w, cy = (i / w) | 0; for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) { const nx = cx + dx, ny = cy + dy; if (nx >= 0 && ny >= 0 && nx < w && ny < h && m[ny * w + nx]) return true; } return false; };
        for (let i = 0; i < w * h; i++) if (!m[i] && !near(i, 1) && near(i, 3)) { const k = i * 4; out.push(1.05 / (lum(da[k], da[k + 1], da[k + 2]) + 0.05)); }
      }
      out.sort((p1, q) => p1 - q); return out.length ? { n: out.length, giua: out[out.length >> 1].toFixed(1), te10: out[(out.length * 0.1) | 0].toFixed(1) } : null;
    }, a, b, rects);
    console.log(c.n, 'khối', rects.length, JSON.stringify(res));
  } finally { await p.close(); }
});
