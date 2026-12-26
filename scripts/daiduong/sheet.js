// Ghép bảng ảnh từ thư mục chụp của shot-sea: node sheet.js <ra.png> <rộng ô> <số cột> <ảnh...>
const P = require(process.env.PUPPETEER || 'puppeteer-core'), fs = require('fs'), path = require('path');
const [,, out, cw, cols, ...files] = process.argv;
(async () => {
  const w = +cw, mob = /mobile/.test(path.basename(files[0])), h = Math.round(mob ? w * 553 / 375 : w * 9 / 16), rows = Math.ceil(files.length / +cols);
  const cell = (f) => `<div style="position:relative;width:${w}px;height:${h}px"><img src="data:image/png;base64,${fs.readFileSync(f).toString('base64')}" style="width:100%;height:100%">`
    + `<b style="position:absolute;left:6px;top:4px;color:#ff0">${path.basename(f, '.png')}</b></div>`;
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' }), p = await b.newPage();
  await p.setViewport({ width: w * +cols, height: h * rows });
  await p.setContent(`<body style="margin:0;background:#f0f;display:flex;flex-wrap:wrap;width:${w * +cols}px;font:13px sans-serif">${files.map(cell).join('')}`);
  await p.screenshot({ path: out }); await b.close();
})();
