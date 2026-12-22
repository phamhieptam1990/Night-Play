// P5: tải ảnh 360° đã chọn ($P5/sel.json) từ Commons (bản thumb 3840px khi gốc lớn hơn -> nhẹ), nén WebP 3840x1920 (hoặc nhỏ hơn nếu gốc nhỏ) + bản -m 2048x1024 bằng Chrome.
// Chạy: NODE_PATH=<puppeteer-core> node scripts/vutru/p5-fetch.js  (tiếp tục được; ảnh đã có thì bỏ qua). Ra img/pano/<ISO3>-<n>.webp, -m.webp
const fs = require('fs'), path = require('path'), http = require('http'), pp = require('puppeteer-core');
const SP = process.env.P5 || '/private/tmp/claude-501/s/823909885428/scratchpad/p5', DL = SP + '/orig'; fs.mkdirSync(DL, { recursive: true });
const OUT = path.join(__dirname, '../../landing/vu-tru/img/pano'), sleep = ms => new Promise(r => setTimeout(r, ms));
const SEL = JSON.parse(fs.readFileSync(SP + '/' + (process.env.P5_SEL || 'sel.json'))), UA = 'vutru-data-builder/1.0 (educational open data build)', GAP = +process.env.P5_GAP || 4000;
const wOf = f => +require('child_process').execSync(`sips -g pixelWidth "${f}"`).toString().match(/pixelWidth: (\d+)/)[1];
const thumb = (u, w) => { u = u.split('?')[0]; const i = u.indexOf('/commons/') + 9, rest = u.slice(i); return u.slice(0, i) + 'thumb/' + rest + '/' + w + 'px-' + rest.split('/').pop(); };
async function get(f) {
  const file = path.join(DL, require('crypto').createHash('sha1').update(f.title).digest('hex').slice(0, 16) + ((+process.env.P5_W || 1920) === 3840 || f.dl ? '' : '-' + (+process.env.P5_W || 1920)) + '.jpg'); if (fs.existsSync(file)) return file;
  const TW = +process.env.P5_W || 1920; // Commons giới hạn ~600 KB/phút/IP và chỉ cho bậc thumb 1280/1920/3840: mặc định 1920 (nhanh), P5_W=3840 P5_UPGRADE=1 nâng cấp dần (gốc ở `orig`)
  const urls = f.dl ? [f.dl] : f.w > TW ? [thumb(f.url, TW), f.url.split('?')[0]] : [f.url.split('?')[0]];
  for (const u of urls) for (let i = 0; i < 6; i++) {
    await sleep(GAP); let r; try { r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(90000) }); } catch (e) { continue; }
    if (r.status === 429) { await sleep(((+r.headers.get('retry-after') || 20) + 3) * 1000); continue; }
    if (!r.ok) break; const b = Buffer.from(await r.arrayBuffer()); if (b.length < 20000) break; fs.writeFileSync(file, b); return file;
  }
  return null;
}
(async () => {
  const srv = http.createServer((q, r) => { try { if (q.url === '/') { r.setHeader('Content-Type', 'text/html'); return r.end('<html></html>'); } r.setHeader('Content-Type', 'image/jpeg'); r.end(fs.readFileSync(path.join(DL, decodeURIComponent(q.url.slice(1))))); } catch (e) { r.statusCode = 404; r.end(); } }).listen(0);
  const port = srv.address().port, b = await pp.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' }), pg = await b.newPage();
  await pg.goto('http://localhost:' + port + '/'); const fails = [];
  for (const f of SEL) {
    const o = path.join(OUT, f.base + '.webp'), om = path.join(OUT, f.base + '-m.webp'); if (fs.existsSync(o) && fs.existsSync(om) && !(process.env.P5_UPGRADE && wOf(o) < 3000 && f.w > 3840)) continue;
    const file = await get(f); if (!file) { console.log('KHÔNG TẢI ĐƯỢC', f.base); fails.push(f.base); continue; }
    let r, q = 0.74; for (let tries = 0; tries < 3; tries++) { try { r = await pg.evaluate(async (u, q) => {
      const im = new Image(); im.src = u; await im.decode(); const H0 = Math.round(Math.min(im.width, 3840) / 2), out = {};
      for (const [k, w, h, qq] of [['f', 2 * H0, H0, q], ['m', 2048, 1024, 0.7]]) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h); out[k] = c.toDataURL('image/webp', qq); }
      return { ...out, W: 2 * H0, H: H0, sw: im.width, sh: im.height };
    }, `http://localhost:${port}/${path.basename(file)}`, q); } catch (e) { r = null; break; }
      if (r.f.length * 0.75 <= 1.5 * 1048576) break; q -= 0.14; } // ≤ ~1,5 MB: hạ chất lượng dần
    if (!r) { console.log('KHÔNG ĐỌC ĐƯỢC ẢNH', f.base); fs.unlinkSync(file); fails.push(f.base); continue; }
    if (Math.abs(r.sw / r.sh - 2) > 0.08) { console.log('TỈ LỆ LẠ', f.base, r.sw, r.sh); fs.unlinkSync(file); fails.push(f.base); continue; }
    fs.writeFileSync(o, Buffer.from(r.f.split(',')[1], 'base64')); fs.writeFileSync(om, Buffer.from(r.m.split(',')[1], 'base64'));
    console.log('ok', f.base, r.W + 'x' + r.H, fs.statSync(o).size >> 10, 'KB');
  }
  await b.close(); srv.close(); fs.writeFileSync(SP + '/fetch-fail.json', JSON.stringify(fails)); console.log('xong, lỗi:', fails.length);
})();
