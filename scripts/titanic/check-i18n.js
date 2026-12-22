#!/usr/bin/env node
// Kiểm i18n Khám Phá Titanic: (1) mọi tt-*i18n.js có khoá vi và en khớp nhau; (2) narration-vi/en khớp id + có text + file; (3) mp3 thiếu (báo, không lỗi); (4) chuỗi tiếng Việt cứng trong js ngoài tệp i18n (cảnh báo).
// Chạy: node scripts/titanic/check-i18n.js [--strict]  (strict: cảnh báo chuỗi cứng cũng làm lỗi)
const fs = require('fs'), path = require('path');
const SITE = path.join(__dirname, '..', '..', 'landing', 'titanic'), JS = path.join(SITE, 'js'); let err = 0, warn = 0;
const bad = (m) => { err++; console.log('LỖI  ' + m); }, wr = (m) => { warn++; console.log('CẢNH BÁO ' + m); };
(async () => {
  for (const f of fs.readdirSync(JS).filter((x) => /i18n\.js$/.test(x))) {
    let src = fs.readFileSync(path.join(JS, f), 'utf8').replace(/^import .*$/gm, '').replace(/\bexport const D\b/, 'const D').replace(/\bconst D =/, 'export const D =');
    src = "const S={lang:'vi'};\n" + src.replace(/export const (\w+) =/g, (m, n) => (n === 'D' ? m : m));
    let D; try { D = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).D; } catch (e) { wr(f + ': không nạp được D (' + String(e.message).slice(0, 60) + ')'); continue; }
    if (!D?.vi || !D?.en) { wr(f + ': không có D.vi/D.en'); continue; }
    const kv = Object.keys(D.vi), ke = Object.keys(D.en);
    kv.filter((k) => !(k in D.en)).forEach((k) => bad(f + ': thiếu en "' + k + '"')); ke.filter((k) => !(k in D.vi)).forEach((k) => bad(f + ': thiếu vi "' + k + '"'));
    kv.filter((k) => k in D.en && typeof D.vi[k] === 'string' && D.vi[k] === D.en[k] && /[a-zA-Zà-ỹ]{4,}/.test(D.vi[k]) && !/^[A-Z0-9 .+\-/]+$/.test(D.vi[k]) && !/Titanic|Southampton|Cherbourg|Queenstown|English/.test(D.vi[k])).forEach((k) => wr(f + ': vi = en "' + k + '" (chưa dịch?)'));
    kv.filter((k) => /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(D.en[k] || '')).forEach((k) => bad(f + ': en chứa tiếng Việt "' + k + '"'));
    console.log(f + ': ' + kv.length + ' khoá vi, ' + ke.length + ' khoá en');
  }
  const N = {}; for (const l of ['vi', 'en']) { try { N[l] = JSON.parse(fs.readFileSync(path.join(SITE, 'data', 'narration-' + l + '.json'), 'utf8')).items; } catch (e) { bad('thiếu narration-' + l + '.json'); } }
  if (N.vi && N.en) {
    const iv = new Set(N.vi.map((i) => i.id)), ie = new Set(N.en.map((i) => i.id)); [...iv].filter((i) => !ie.has(i)).forEach((i) => bad('narration: thiếu en ' + i)); [...ie].filter((i) => !iv.has(i)).forEach((i) => bad('narration: thiếu vi ' + i));
    for (const l of ['vi', 'en']) { let miss = 0; N[l].forEach((i) => { if (!i.text || i.text.length < 8) bad('narration-' + l + ' ' + i.id + ': text rỗng'); if (!fs.existsSync(path.join(SITE, i.file))) miss++; if (l === 'en' && /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(i.text)) bad('narration-en ' + i.id + ' chứa tiếng Việt'); }); console.log('narration-' + l + ': ' + N[l].length + ' câu, thiếu mp3: ' + miss); }
    const zs = JSON.parse(fs.readFileSync(path.join(SITE, 'data', 'zones.json'), 'utf8')).zones; zs.filter((z) => !iv.has('zone-' + z.id)).forEach((z) => bad('narration: khu ' + z.id + ' chưa có câu'));
    const ev = JSON.parse(fs.readFileSync(path.join(SITE, 'data', 'timeline.json'), 'utf8')).events; ev.filter((e) => !iv.has('night-' + e.id)).forEach((e) => bad('narration: mốc ' + e.id + ' chưa có câu'));
  }
  const skip = /i18n|^tt-int-|^tt-night-shots|^tt-cine-title|^tt-night-cine|^tt-hub-zones/;   /* ba tệp này chứa bảng vi/en nội bộ (CERT, L) và regex bỏ dấu (norm): đã xác nhận hợp lệ */ let hard = 0;   // chuỗi cứng: dòng có chữ Việt có dấu trong dấu nháy, không phải chú thích // hoặc console
  for (const f of fs.readdirSync(JS).filter((x) => x.endsWith('.js') && !skip.test(x))) {
    fs.readFileSync(path.join(JS, f), 'utf8').split('\n').forEach((ln, i) => { const c = ln.replace(/\/\*.*?\*\//g, '').replace(/\/\/.*$/, ''); if (/(['"`])[^'"`]*[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ][^'"`]*\1/i.test(c) && !/console\.|'vi', 'Tiếng Việt'/.test(c)) { hard++; if (hard <= 25) wr(f + ':' + (i + 1) + ' chuỗi tiếng Việt cứng: ' + c.trim().slice(0, 90)); } });
  }
  console.log('chuỗi cứng (ngoài i18n, ngoài tt-int-*): ' + hard); console.log(err ? '✗ ' + err + ' lỗi, ' + warn + ' cảnh báo' : '✓ i18n đạt (' + warn + ' cảnh báo)'); process.exit(err || (process.argv.includes('--strict') && warn) ? 1 : 0);
})();
