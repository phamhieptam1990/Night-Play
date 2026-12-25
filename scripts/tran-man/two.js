// chụp: hiện (ngay sau khi kể) và mờ (sau 3,5 s)
const L = require('./lib'), SC = require('./scen');
const [tag, names, sizes, fsz = '1', themes = 'dark'] = process.argv.slice(2);
const list = [];
for (const n of names.split(',')) for (const s of sizes.split(',')) for (const f of fsz.split(',')) for (const t of themes.split(',')) list.push({ name: `${tag}-${n}-${s}-fs${f}-${t}`, n, size: s.split('x').map(Number), fs: +f, theme: t });
L.run(list, async (br, c) => {
  const sc = SC[c.n], p = await L.open(br, { ...c, url: sc.url, intro: sc.intro });
  try {
    await sc.go(p);
    const st = () => p.evaluate(() => { const d = document.documentElement, s = document.querySelector('.tt-sub.tt-on, .tt-vy-cap, .vt-vsub:not([hidden]) span'), r = s?.getBoundingClientRect(); return [d.classList.contains('pd-an') ? 'AN' : 'hien', r ? `sub ${r.left|0},${r.top|0} ${r.width|0}x${r.height|0}` : 'nosub']; });
    const a = await st(); await L.wait(3200); const b = await st(); await p.screenshot({ path: `${L.S}/${c.name}.jpg`, quality: 85 }); console.log(c.name, a.join(' '), '->', b.join(' '), p.errs.slice(0, 3).join(';'));
  } finally { await p.close(); }
});
