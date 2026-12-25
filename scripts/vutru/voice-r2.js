// Đẩy tài nguyên nặng của Vũ Trụ lên R2 (bucket nightplay-voice): audio/** -> vu-tru/audio/…, img/pano/** -> vu-tru/pano/…
// Dùng: node scripts/vutru/voice-r2.js [--go] [--jobs=6]  (không --go = chỉ liệt kê). Cần wrangler đã đăng nhập; không in khoá.
// Bỏ qua tệp đã có cùng kích thước (HEAD vào https://voice.nightplay.vn/vu-tru/…), thử lại 4 lần.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), VT = path.join(ROOT, 'landing', 'vu-tru'), PUB = 'https://voice.nightplay.vn/';
const go = process.argv.includes('--go'), jobs = +(process.argv.find((a) => a.startsWith('--jobs=')) || '--jobs=6').slice(7);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const items = [];
for (const f of walk(path.join(VT, 'audio'))) if (/\.(mp3|m4a|json)$/.test(f)) items.push([f, 'vu-tru/audio/' + path.relative(path.join(VT, 'audio'), f)]);
for (const f of walk(path.join(VT, 'img', 'pano'))) if (/\.webp$/.test(f)) items.push([f, 'vu-tru/pano/' + path.relative(path.join(VT, 'img', 'pano'), f)]);
const mb = items.reduce((s, [f]) => s + fs.statSync(f).size, 0) / 1e6;
console.log(`${items.length} tệp, ${mb.toFixed(1)} MB${go ? '' : ' (chưa đẩy: thêm --go)'}`); if (!go) process.exit(0);
const meta = (k) => k.endsWith('.json') ? ['application/json', 'public, max-age=300'] : [k.endsWith('.webp') ? 'image/webp' : k.endsWith('.m4a') ? 'audio/mp4' : 'audio/mpeg', 'public, max-age=31536000, immutable'];
const put = (f, k) => new Promise((res) => { const [ct, cc] = meta(k);
  const p = spawn(path.join(ROOT, 'node_modules/.bin/wrangler'), ['r2', 'object', 'put', 'nightplay-voice/' + k, '--file', f, '--content-type', ct, '--cache-control', cc, '--remote'], { stdio: 'ignore' }); p.on('close', res); });
async function one([f, k]) {
  const size = fs.statSync(f).size;
  try { const r = await fetch(PUB + k, { method: 'HEAD' }); if (r.ok && +r.headers.get('content-length') === size && r.headers.get('cache-control') === meta(k)[1]) return 'skip'; } catch (e) { /* đẩy luôn */ }
  for (let t = 0; t < 4; t++) { if (!(await put(f, k))) return 'ok'; await new Promise((r) => setTimeout(r, 2000)); }
  console.log('LỖI ' + k); return 'fail';
}
(async () => { const st = { ok: 0, skip: 0, fail: 0 }; let i = 0;
  await Promise.all(Array.from({ length: jobs }, async () => { while (i < items.length) st[await one(items[i++])]++; }));
  console.log(`xong: đẩy ${st.ok}, bỏ qua ${st.skip}, lỗi ${st.fail}`);
  console.log('NHỚ: nếu vừa đẩy manifest.json mới, tăng MAN_V trong landing/vu-tru/js/vt-voice.js rồi deploy (cache CDN giữ bản cũ).');
  console.log('Sau đó chạy: node scripts/vutru/check-voice.js'); })();
