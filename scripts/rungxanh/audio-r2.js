// Đẩy mp3 lời kể Rừng Xanh lên R2 (bucket nightplay-voice) như Titanic: landing/rung-xanh/audio/<vi|en>/*.mp3 -> rung-xanh/audio/<vi|en>/…
// Dùng: node scripts/rungxanh/audio-r2.js [--go] [--jobs=6]  (không --go = chỉ liệt kê). Cần wrangler đã đăng nhập; không in khoá.
// Xong (đủ, 0 lỗi) thì ghi landing/rung-xanh/data/cdn.json {"audio":"https://voice.nightplay.vn/rung-xanh/audio/"}; trang phát từ R2 (lỗi/404 tự rơi về audio/ cùng máy chủ).
// Gỡ R2: sửa cdn.json thành {"audio":""}. Bỏ qua tệp đã có cùng kích thước ở R2, thử lại 4 lần.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), AU = path.join(ROOT, 'landing', 'rung-xanh', 'audio'), PUB = 'https://voice.nightplay.vn/';
const go = process.argv.includes('--go'), jobs = +(process.argv.find((a) => a.startsWith('--jobs=')) || '--jobs=6').slice(7);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const items = ['vi', 'en'].flatMap((l) => walk(path.join(AU, l))).filter((f) => f.endsWith('.mp3')).map((f) => [f, 'rung-xanh/audio/' + path.relative(AU, f)]);
console.log(`${items.length} mp3, ${(items.reduce((s, [f]) => s + fs.statSync(f).size, 0) / 1e6).toFixed(1)} MB${go ? '' : ' (chưa đẩy: thêm --go)'}`); if (!go) process.exit(0);
const CC = 'public, max-age=31536000, immutable';
const put = (f, k) => new Promise((res) => { const p = spawn(path.join(ROOT, 'node_modules/.bin/wrangler'), ['r2', 'object', 'put', 'nightplay-voice/' + k, '--file', f, '--content-type', 'audio/mpeg', '--cache-control', CC, '--remote'], { stdio: 'ignore' }); p.on('close', res); });
async function one([f, k]) {
  const size = fs.statSync(f).size;
  try { const r = await fetch(PUB + k, { method: 'HEAD' }); if (r.ok && +r.headers.get('content-length') === size) return 'skip'; } catch (e) { /* đẩy luôn */ }
  for (let t = 0; t < 4; t++) { if (!(await put(f, k))) return 'ok'; await new Promise((r) => setTimeout(r, 2000)); }
  console.log('LỖI ' + k); return 'fail';
}
(async () => { const st = { ok: 0, skip: 0, fail: 0 }; let i = 0;
  await Promise.all(Array.from({ length: jobs }, async () => { while (i < items.length) st[await one(items[i++])]++; }));
  console.log(`xong: đẩy ${st.ok}, bỏ qua ${st.skip}, lỗi ${st.fail}`);
  if (!st.fail) { fs.writeFileSync(path.join(ROOT, 'landing', 'rung-xanh', 'data', 'cdn.json'), JSON.stringify({ audio: PUB + 'rung-xanh/audio/' }) + '\n'); console.log('đã ghi data/cdn.json'); } })();
