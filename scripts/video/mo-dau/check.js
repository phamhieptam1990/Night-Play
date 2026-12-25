// Kiểm 4 video đã xuất: thông số, độ to/đỉnh, khung trùng/nhảy, mốc tiếng, và dựng ảnh ghép 12 khung mỗi video.
// Dùng: NODE_PATH=<puppeteer-core> FFMPEG=<ffmpeg> node scripts/video/mo-dau/check.js [--sheet-only]
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const { measure } = require('./encode.js'), { sheet } = require('./sheet.js');
const FF = process.env.FFMPEG || 'ffmpeg';
const OUT = process.env.OUT || '/Users/lap60775/a4b/luu-phien-24-12/video-mo-dau';
const SHEET = process.env.SHEET || '/Users/lap60775/a4b/luu-phien-24-12/anh/video-mo-dau.jpg';
const WORK = process.env.WORK || path.join(require('os').tmpdir(), 'mo-dau');
const TIMES = {
  'vu-tru': [0, 3, 6.5, 10, 14, 17.5, 21, 24, 27, 28.8, 30, 31.5],
  titanic: [0.3, 1.5, 2.5, 3.5, 5, 6.4, 7.5, 8.8, 10, 11.4, 12.2, 13.5],
};
// mốc tiếng mong đợi (giây): còi tàu (phim Titanic 2,2 s), lời kể + tiếng đập (Vũ Trụ)
const ONSETS = { 'vu-tru': [['lời kể', 6.03], ['tiếng đập', 26]], titanic: [['còi tàu', 2.25]] };
const run = (args) => spawnSync(FF, ['-hide_banner', ...args], { maxBuffer: 1 << 29 });

function frameDiffs(file) { // khác biệt trung bình giữa hai khung liên tiếp (ảnh xám 96x96)
  const b = run(['-i', file, '-vf', 'scale=96:96,format=gray', '-f', 'rawvideo', '-']).stdout, S = 96 * 96, d = [];
  for (let i = 1; i < b.length / S; i++) { let s = 0; for (let j = 0; j < S; j++) s += Math.abs(b[i * S + j] - b[(i - 1) * S + j]); d.push({ i, v: s / S }); }
  return d;
}
function dupFrames(file) { // khung giải mã giống hệt khung trước (framemd5)
  const h = String(run(['-i', file, '-an', '-f', 'framemd5', '-']).stdout).split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split(',').pop().trim());
  return h.map((x, i) => (i && x === h[i - 1] ? i : -1)).filter((i) => i >= 0);
}
const ranges = (a) => a.reduce((r, i) => { const l = r[r.length - 1]; if (l && i === l[1] + 1) l[1] = i; else r.push([i, i]); return r; }, [])
  .map(([x, y]) => `${(x / 30).toFixed(2)}-${(y / 30).toFixed(2)}s`);
function onset(file, at) { // lúc năng lượng tăng mạnh nhất quanh mốc (±1 s), cửa sổ 20 ms
  const raw = run(['-i', file, '-vn', '-ac', '1', '-ar', '8000', '-f', 'f32le', '-']).stdout, x = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2);
  const rms = (t) => { let s = 0; const a = Math.max(0, Math.round(t * 8000)); for (let i = a; i < a + 800 && i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / 800) + 1e-4; };
  let best = 0, bt = 0; for (let t = at - 1; t <= at + 1; t += 0.02) { const k = rms(t) / rms(t - 0.1); if (k > best) { best = k; bt = t; } }
  return { at: +(bt + 0.1).toFixed(2), ratio: +best.toFixed(1) };
}
(async () => {
  const rows = [], report = [];
  for (const page of ['titanic', 'vu-tru']) {
    for (const o of ['ngang', 'doc']) {
      const name = `${page}-${o}`, file = path.join(OUT, name + '.mp4');
      if (!fs.existsSync(file)) { console.log('thiếu', file); continue; }
      const cells = TIMES[page].map((t) => {
        const f = path.join(WORK, `${name}-${t}.jpg`);
        run(['-y', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', o === 'doc' ? 'scale=360:-2' : 'scale=640:-2', '-q:v', '3', f]);
        return { file: f, t };
      });
      rows.push({ label: `${name}${o === 'doc' ? ' (doc)' : ''}`, tall: o === 'doc', cells });
      if (process.argv.includes('--sheet-only')) continue;
      const info = String(run(['-i', file]).stderr), d = frameDiffs(file), sorted = d.map((x) => x.v).sort((a, b) => a - b);
      const jumps = d.filter((x, k) => x.v > 4 && x.v > 3 * ((d[k - 1] || x).v + (d[k + 1] || x).v) / 2);
      const faststart = (() => { const h = fs.readFileSync(file); return h.indexOf('moov') < h.indexOf('mdat'); })();
      report.push({
        name, mb: +(fs.statSync(file).size / 1e6).toFixed(1), duration: /Duration: ([\d:.]+), start: ([\d.]+)/.exec(info).slice(1).join(' start '),
        streams: info.split('\n').filter((l) => /Stream #/.test(l)).map((l) => l.trim().slice(0, 170)), faststart, frames: d.length + 1, loud: measure(file),
        dup: ranges(dupFrames(file)), dupCount: dupFrames(file).length, medianDiff: +sorted[sorted.length >> 1].toFixed(2), maxDiff: +sorted[sorted.length - 1].toFixed(2),
        jumps: jumps.map((x) => `${(x.i / 30).toFixed(2)}s:${x.v.toFixed(1)}`), onsets: ONSETS[page].map(([n, t]) => ({ n, expect: t, ...onset(file, t) })),
        bia: fs.existsSync(path.join(OUT, name + '-bia.jpg')),
      });
    }
  }
  fs.mkdirSync(path.dirname(SHEET), { recursive: true });
  await sheet(SHEET, rows);
  if (report.length) console.log(JSON.stringify(report, null, 1));
  console.log('ảnh ghép', SHEET);
})().catch((e) => { console.error(e); process.exit(1); });
