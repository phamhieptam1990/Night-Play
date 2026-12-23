// Ghép trailer: khung jpg (DPR 2) -> clip từng cảnh (nhiều đoạn nối xfade 0,2 s) -> cảnh điện thoại (khung iPhone + ngón tay) -> chuỗi xfade đa dạng theo nhịp
// -> grade điện ảnh (tương phản, bloom, vignette, hạt) -> lớp chữ PNG alpha -> mp4 H.264/AAC gắn bt709.
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const FF = process.env.FFMPEG || 'ffmpeg', FPS = 30;
const ff = (a) => { const r = spawnSync(FF, ['-hide_banner', '-loglevel', 'error', '-y', ...a], { encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status) throw new Error(r.stderr.slice(-1500)); };
const ENC = ['-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-r', String(FPS), '-pix_fmt', 'yuv420p'];
const scaleF = (w, h) => `scale=${w}:${h}:flags=lanczos:out_color_matrix=bt709:out_range=tv`;
// use: [a,b] | [[a,b],...] (giây trong chuỗi khung); target: độ dài cần (giây) -> cắt/ kiểm đủ
function sceneClip(dir, count, use, w, h, out, target) {
  const rng = !use ? [[0, count / FPS]] : Array.isArray(use[0]) ? use : [use], seg = rng.map(([a, b]) => [Math.round(a * FPS), Math.round((b - a) * FPS)]), X = 0.2, inp = [];
  seg.forEach(([a]) => inp.push('-framerate', String(FPS), '-start_number', String(a), '-i', path.join(dir, 'f%04d.jpg')));
  let g = '', last = '0:v', len = seg[0][1] / FPS;
  seg.forEach(([, n], i) => { g += `[${i}:v]trim=end_frame=${n},setpts=PTS-STARTPTS[s${i}];`; });
  last = 's0';
  for (let i = 1; i < seg.length; i++) { g += `[${last}][s${i}]xfade=transition=fade:duration=${X}:offset=${(len - X).toFixed(3)}[c${i}];`; last = 'c' + i; len += seg[i][1] / FPS - X; }
  if (len + 1e-3 < target) throw new Error(`cảnh ${path.basename(dir)} thiếu khung: ${len.toFixed(2)}s < ${target.toFixed(2)}s`);
  ff([...inp, '-filter_complex', g + `[${last}]${scaleF(w, h)},format=yuv420p[o]`, '-map', '[o]', '-t', target.toFixed(3), ...ENC, out]);
}
// Cảnh điện thoại: nền + khung máy (PNG) + màn hình (khung quay 1170x2532) + ngón tay theo đường kéo
function phoneClip({ dir, start, w, h, g, bg, bezel, finger, out, target, path: P }) {
  const tip = [g.fw * 48 / 58, g.fw * 5 / 58], T = P.T;
  // đường ngón tay: mặc định kéo ngang; P.fx/P.fy (tuỳ chọn) = biểu thức ffmpeg theo u=(t+start)/T trong khung 390x844 của app
  const U = `((t+${start})/${T})`, fx = `${g.sx}+${g.sw}*(${P.fx ? P.fx.replace(/\bu\b/g, U) : `90+210*(0.5-0.5*cos(PI*(t+${start})/${T}))`})/390-${tip[0].toFixed(1)}`, fy = `${g.sy}+${g.sh}*(${P.fy ? P.fy.replace(/\bu\b/g, U) : `330+40*sin(3*(t+${start})/${T})`})/844-${tip[1].toFixed(1)}`;
  ff(['-loop', '1', '-framerate', String(FPS), '-t', target.toFixed(3), '-i', bg, '-framerate', String(FPS), '-start_number', String(Math.round(start * FPS)), '-i', path.join(dir, 'f%04d.jpg'),
    '-loop', '1', '-framerate', String(FPS), '-t', target.toFixed(3), '-i', bezel, '-loop', '1', '-framerate', String(FPS), '-t', target.toFixed(3), '-i', finger,
    '-filter_complex', `[1:v]scale=${g.sw}:${g.sh}:flags=lanczos[sc];[0:v][sc]overlay=${g.sx}:${g.sy}[a];[a][2:v]overlay=0:0[b];[b][3:v]overlay=x='${fx}':y='${fy}':eval=frame,${scaleF(w, h)},format=yuv420p[o]`,
    '-map', '[o]', '-frames:v', String(Math.round(target * FPS)), ...ENC, out]);
}
function endClip(img, dur, w, h, out) {
  ff(['-loop', '1', '-framerate', String(FPS), '-t', dur.toFixed(3), '-i', img, '-vf', `scale=${w * 2}:${h * 2}:out_color_matrix=bt709,zoompan=z='1+0.0006*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${w}x${h}:fps=${FPS},format=yuv420p`, ...ENC, out]);
}
// clips: [{file, xf}] đã đúng độ dài; bounds: giây tại ranh giới (n-1 phần tử); overlayDir: thư mục PNG (0000.png…); wav
function assemble({ clips, bounds, XF, overlayDir, wav, out, total }) {
  const inp = []; clips.forEach((c) => inp.push('-i', c.file)); let g = '', last = '0:v';
  for (let k = 1; k < clips.length; k++) { const nm = 'x' + k; g += `[${last}][${k}:v]xfade=transition=${clips[k - 1].xf}:duration=${XF}:offset=${(bounds[k - 1] - XF / 2).toFixed(3)}[${nm}];`; last = nm; }
  g += `[${last}]eq=contrast=1.07:saturation=1.1:gamma=0.97,split[a][b];[b]gblur=sigma=22[bl];[a][bl]blend=c0_expr='A+0.2*((255-(255-A)*(255-B)/255)-A)':c1_expr=A:c2_expr=A,vignette=angle=PI/4.5,noise=c0s=5:allf=t[gr];`;
  inp.push('-framerate', String(FPS), '-i', path.join(overlayDir, '%04d.png'), '-i', wav); const oi = clips.length, ai = oi + 1;
  g += `[gr][${oi}:v]overlay=format=auto:eof_action=pass,fade=t=out:st=${(total - 0.5).toFixed(3)}:d=0.5,format=yuv420p[vout]`;
  ff([...inp, '-filter_complex', g, '-map', '[vout]', '-map', `${ai}:a`, '-t', total.toFixed(3), '-c:v', 'libx264', '-profile:v', 'high', '-crf', '17', '-preset', 'slow', '-maxrate', '8M', '-bufsize', '16M', '-r', String(FPS),
    '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-shortest', out]);
}
module.exports = { ff, sceneClip, phoneClip, endClip, assemble, FPS };
