const L = require('./lib'), SC = require('./scen');
const [tag, names, sizes, fsz = '1', themes = 'dark'] = process.argv.slice(2);
const list = [];
for (const n of names.split(',')) for (const s of sizes.split(',')) for (const f of fsz.split(',')) for (const t of themes.split(','))
  list.push({ name: `${tag}-${n}-${s}-fs${f}-${t}`, n, size: s.split('x').map(Number), fs: +f, theme: t });
L.run(list, async (br, c) => {
  const sc = SC[c.n], p = await L.open(br, { ...c, url: sc.url, intro: sc.intro });
  try { await sc.go(p); await p.screenshot({ path: `${L.S}/${c.name}.jpg`, quality: 85 }); if (p.errs.length) console.log(c.name, p.errs.slice(0, 3)); }
  finally { await p.close(); }
});
