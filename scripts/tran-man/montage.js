const L = require('./lib'), fs = require('fs');
// node montage.js out.jpg cols thumbHeight label=file ...
const [out, cols, th, ...items] = process.argv.slice(2);
(async () => {
  await L.run([{ name: 'm' }], async (br) => {
    const p = await br.newPage(); await p.setViewport({ width: 800, height: 600 });
    const cells = items.map((s) => { const [l, f] = s.split('='); return `<figure><figcaption>${l}</figcaption><img src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}"></figure>`; }).join('');
    await p.setContent(`<body style="margin:0;background:#e33;display:inline-grid;grid-template-columns:repeat(${cols},auto);gap:8px;padding:8px;align-items:start"><style>figure{margin:0;position:relative}img{height:${th}px;display:block}figcaption{position:absolute;left:30%;top:14%;background:#ff0;color:#000;font:bold 13px sans-serif;padding:0 3px}</style>${cells}</body>`, { waitUntil: 'load' });
    const r = await p.evaluate(() => ({ w: document.body.scrollWidth, h: document.body.scrollHeight }));
    await p.setViewport({ width: r.w, height: r.h }); await p.screenshot({ path: out, quality: 82 });
  });
})();
