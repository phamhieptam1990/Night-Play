// Ảnh ghép khung có ghi giây (dựng bằng Chrome): node sheet.js <ra.jpg> <tiêu đề>=<thư mục khung>:<giây,giây,...> ...
const fs = require('fs'), path = require('path'), puppeteer = require('puppeteer-core');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
async function sheet(out, rows, width = 1800) {
  const html = rows.map((r) => `<h3>${r.label}</h3><div class="g ${r.tall ? 'tall' : ''}">` + r.cells.map((c) =>
    `<figure><img src="data:image/jpeg;base64,${fs.readFileSync(c.file).toString('base64')}"><figcaption>${c.t}s</figcaption></figure>`).join('') + '</div>').join('');
  const br = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  try {
    const pg = await br.newPage(); await pg.setViewport({ width, height: 800 });
    await pg.setContent('<style>body{margin:0;padding:8px;background:#444;color:#fff;font:14px sans-serif}h3{margin:8px 0 4px}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}'
      + '.g.tall{grid-template-columns:repeat(6,1fr)}figure{margin:0;position:relative}img{width:100%;display:block}'
      + 'figcaption{position:absolute;left:0;top:0;background:#c00;padding:1px 6px}</style>' + html, { waitUntil: 'load' });
    await pg.screenshot({ path: out, type: 'jpeg', quality: 88, fullPage: true });
  } finally { await br.close(); }
}
module.exports = { sheet };
if (require.main === module) {
  const [out, ...specs] = process.argv.slice(2);
  sheet(out, specs.map((s) => {
    const [label, rest] = s.split('='), [dir, secs] = rest.split(':'), files = fs.readdirSync(dir).filter((f) => /^f\d+\.jpg$/.test(f)).sort();
    const list = secs ? secs.split(',').map(Number).map((t) => 'f' + String(Math.round(t * 30)).padStart(4, '0') + '.jpg') : files;
    return { label, tall: /doc/.test(label), cells: list.map((f) => ({ file: path.join(dir, f), t: (+f.slice(1, 5) / 30).toFixed(2) })) };
  })).catch((e) => { console.error(e); process.exit(1); });
}
