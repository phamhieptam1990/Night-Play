// Ghép cả bộ (bản nhỏ) lên nền tối #06251c và nền ngà để soát mép.
const fs = require('fs'), path = require('path');

module.exports = async function sheet(pg, dir, out) {
  const kit = JSON.parse(fs.readFileSync(path.join(dir, 'kit.json'), 'utf8'));
  const list = Object.entries(kit).map(([ten, r]) => ({ ten, r, url: 'data:image/webp;base64,' + fs.readFileSync(path.join(dir, r.nho.tep)).toString('base64') }));
  fs.mkdirSync(out, { recursive: true });
  for (const [name, bg, fg, marks] of [['ghep-toi', '#06251c', '#e9e2c8', false], ['ghep-nga', '#f3ecdc', '#1d2a22', false], ['ghep-diem', '#06251c', '#fff', true]]) {
    const url = await pg.evaluate(async (list, bg, fg, marks) => {
      const CW = 400, CH = 330, cols = 6, rows = Math.ceil(list.length / cols);
      const c = document.createElement('canvas'); c.width = CW * cols; c.height = CH * rows;
      const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < list.length; i++) {
        const { ten, r, url } = list[i], im = new Image();
        im.src = url; await im.decode();
        const k = Math.min((CW - 12) / im.width, (CH - 30) / im.height), w = im.width * k, h = im.height * k;
        const x = (i % cols) * CW + (CW - w) / 2, y = Math.floor(i / cols) * CH + 24 + (CH - 30 - h) / 2;
        g.drawImage(im, x, y, w, h);
        g.fillStyle = fg; g.font = '16px sans-serif';
        g.fillText(ten + '  ' + r.lon.kb + '/' + r.nho.kb + ' KB', (i % cols) * CW + 8, Math.floor(i / cols) * CH + 18);
        if (marks) for (const [key, [px, py]] of Object.entries(r.diem || {})) {
          const mx = x + (px / 100) * w, my = y + (py / 100) * h;
          g.fillStyle = '#ff3b6b'; g.beginPath(); g.arc(mx, my, 3.5, 0, 7); g.fill();
          g.fillStyle = '#fff'; g.font = '13px sans-serif'; g.fillText(key, mx + 5, my - 3);
        }
      }
      return c.toDataURL('image/jpeg', 0.88);
    }, list, bg, fg, marks);
    fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
    console.log(path.join(out, name + '.jpg'));
  }
};
