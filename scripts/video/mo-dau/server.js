// Máy chủ tĩnh cổng 8151 phục vụ landing/ của worktree; tệp nặng bị gitignore (giọng kể...) đọc nhờ (chỉ đọc) từ repo chính.
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..'), MAIN = process.env.MAIN_REPO || '/Users/lap60775/a4b/game';
const PORT = +process.env.PORT || 8151;
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml',
  png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', glb: 'model/gltf-binary', mp3: 'audio/mpeg', woff2: 'font/woff2', wasm: 'application/wasm' };
const bases = (p) => (p.startsWith('/shared/') ? [ROOT, MAIN] : [path.join(ROOT, 'landing'), path.join(MAIN, 'landing')]);
function find(p) {
  for (const b of bases(p)) {
    let f = path.join(b, path.normalize(p));
    if (!f.startsWith(b)) continue;
    if (p.endsWith('/')) f = path.join(f, 'index.html');
    if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  return null;
}
function serve() {
  const missing = new Set();
  const srv = http.createServer((req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0]), f = find(p);
    if (!f) { missing.add(p); res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'content-length': fs.statSync(f).size });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok, no) => { srv.once('error', no); srv.listen(PORT, '127.0.0.1', () => ok({ srv, missing, find, url: 'http://127.0.0.1:' + PORT })); });
}
module.exports = { serve };
