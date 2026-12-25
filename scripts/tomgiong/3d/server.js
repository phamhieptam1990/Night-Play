// Server tĩnh cho kiểm thử: phục vụ landing/ ở gốc; /__tmp/ trỏ tới thư mục tạm (tham số 2). Chạy: node server.js <cổng> [tmp]
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..', 'landing'), PORT = +process.argv[2] || 8791, TMP = process.argv[3];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  let u = decodeURIComponent(req.url.split('?')[0]), base = ROOT;
  if (TMP && u.startsWith('/__tmp/')) { base = TMP; u = u.slice(6); }
  if (u.startsWith('/shared/')) base = path.join(ROOT, '..');   // phông dùng chung nằm ở gốc repo
  let f = path.join(base, path.normalize(u));
  if (!f.startsWith(base)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  fs.readFile(f, (e, d) => { res.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(e ? '' : d); });
}).listen(PORT, () => console.log('http://localhost:' + PORT));
