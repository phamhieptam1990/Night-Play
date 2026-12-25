// Dựng tiếng (WebAudio + lời kể mp3 đúng mốc), chuẩn độ to -14 LUFS / đỉnh <= -1 dBTP, rồi ghép khung thành mp4 H.264 + AAC.
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const FF = process.env.FFMPEG || 'ffmpeg', TARGET = -14, CEIL = -1.9;
function ff(args) {
  const r = spawnSync(FF, ['-hide_banner', '-nostats', '-y', ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status) throw new Error(r.stderr.slice(-1800));
  return r.stderr;
}
function measure(file) {
  const e = ff(['-i', file, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']), s = e.slice(e.lastIndexOf('Summary:'));
  return { I: +/I:\s+(-?[\d.]+) LUFS/.exec(s)[1], TP: +/Peak:\s+(-?[\d.]+|-inf) dBFS/.exec(s)[1], LRA: +/LRA:\s+(-?[\d.]+) LU/.exec(s)[1] };
}
function mix(res, total, find, work) {
  const raw = path.join(work, 'web.f32'), dry = path.join(work, 'mix.wav'); fs.writeFileSync(raw, Buffer.from(res.pcm, 'base64'));
  const inp = ['-f', 'f32le', '-ar', String(res.sr), '-ac', '2', '-i', raw], graph = []; const names = ['[0:a]'], voices = [];
  res.media.forEach((m) => {
    const f = find(decodeURIComponent(new URL(m.src).pathname));
    if (!f) { console.log('  [!] thiếu tiếng', m.src); return; }
    const k = voices.push({ file: path.basename(f), at: m.at, stop: m.stop }), ms = Math.max(0, Math.round(m.at * 1000));
    const cut = m.stop != null && m.stop > m.at ? `atrim=end=${(m.stop - m.at).toFixed(3)},` : '';
    inp.push('-i', f); graph.push(`[${k}:a]aresample=${res.sr},aformat=channel_layouts=stereo,${cut}adelay=${ms}|${ms}[v${k}]`); names.push(`[v${k}]`);
  });
  graph.push(`${names.join('')}amix=inputs=${names.length}:normalize=0:duration=first,highpass=f=28,atrim=end=${total}[o]`);
  ff([...inp, '-filter_complex', graph.join(';'), '-map', '[o]', '-c:a', 'pcm_f32le', dry]);
  return { dry, voices };
}
// tăng âm lượng + bộ chặn đỉnh (chạy ở 192 kHz để bắt đỉnh thật), dò mức tăng tới khi đạt -14 LUFS
function master(dry, total, out) {
  const before = measure(dry);
  const run = (g) => ff(['-i', dry, '-af', `volume=${g.toFixed(2)}dB,aresample=192000,alimiter=limit=${Math.pow(10, CEIL / 20).toFixed(4)}:attack=4:release=120:level=false,`
    + `aresample=48000,afade=t=in:d=0.03,afade=t=out:st=${(total - 1.8).toFixed(3)}:d=1.8`, '-c:a', 'pcm_s24le', out]);
  let g = TARGET - before.I, after;
  for (let i = 0; i < 7; i++) { run(g); after = measure(out); if (Math.abs(after.I - TARGET) < 0.25) break; g += (TARGET - after.I) * 1.15; }
  return { before, after, gain: +g.toFixed(2), limit: +Math.max(0, before.TP + g - CEIL).toFixed(1) };
}
function video(dir, fps, wav, out) {
  ff(['-framerate', String(fps), '-i', path.join(dir, 'f%04d.jpg'), '-i', wav, '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '18', '-maxrate', '14M', '-bufsize', '28M', '-r', String(fps), '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
    '-movflags', '+faststart', out]);
}
module.exports = { ff, measure, mix, master, video };
