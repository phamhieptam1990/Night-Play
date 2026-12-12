/* Ghép video dọc: clip quay thật (phủ kín, hoặc đặt giữa nền + bo góc bằng mặt nạ) + phụ đề PNG theo mốc thời gian → đoạn giữa;
   nối [thẻ mở][giữa][thẻ kết] + trộn âm thanh (audio.js) → mp4 h264/aac. */
const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");
const mix = require("../audio"), { FPS, W, H, THEMES } = require("./theme");
const FFMPEG = process.env.FFMPEG || "ffmpeg";
const run = (args) => { const r = spawnSync(FFMPEG, ["-y", "-v", "error", ...args]); if (r.status) throw new Error(String(r.stderr)); };
const durOf = (f) => { const r = spawnSync(FFMPEG, ["-i", f], { encoding: "utf8" }), m = /Duration: (\d+):(\d+):([\d.]+)/.exec(r.stderr); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0; };
const ENC = ["-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(FPS)];
/* Nhấn nhịp lên clip game (chỉ khung "full"): o.fx = [{type:"dim",a,b} | {type:"punch",t}] theo giờ tệp game.
   dim: tối 35% + zoom chậm 1→1,05 rồi hạ lại trong 0,15s; punch: zoom 1→1,08→1 trong 0,25s + chớp trắng 80ms. Trả về chuỗi filter ("" nếu không có). */
function fxChain(fx) {
  const E = (a, b) => `between(t\\,${a.toFixed(3)}\\,${b.toFixed(3)})`, z = [], box = [];
  fx.forEach((f) => {
    if (f.type === "dim") {
      z.push(`${E(f.a, f.b)}*0.05*(t-${f.a.toFixed(3)})/${Math.max(.1, f.b - f.a).toFixed(3)}`, `${E(f.b, f.b + .15)}*0.05*(1-(t-${f.b.toFixed(3)})/0.15)`);
      box.push(`drawbox=x=0:y=0:w=iw:h=ih:color=black@0.35:t=fill:enable='between(t,${f.a.toFixed(3)},${f.b.toFixed(3)})'`);
    } else {
      z.push(`${E(f.t, f.t + .25)}*0.08*sin(PI*(t-${f.t.toFixed(3)})/0.25)`);
      box.push(`drawbox=x=0:y=0:w=iw:h=ih:color=white@0.5:t=fill:enable='between(t,${f.t.toFixed(3)},${(f.t + .08).toFixed(3)})'`);
    }
  });
  if (!fx.length) return "";
  const k = `(1+${z.join("+")})`;
  return `,scale=w='trunc(${W}*${k}/2)*2':h='trunc(${H}*${k}/2)*2':eval=frame:flags=bicubic,crop=${W}:${H}:(in_w-${W})/2:(in_h-${H})/2,` + box.join(",");
}
/* o = { clip: {w,h,x,y,r}, bg, mask (chỉ khi inset), game, caps: [{mov,a,b,x,y}], fx, dur, out }; thời gian caps/fx tính từ đầu clip game; cap.mov đã có pop/trượt */
function middle(o) {
  const d = o.dur.toFixed(2), full = o.clip.w === W && o.clip.h === H, ins = []; let f, last = "v0", k;
  if (full) {
    ins.push("-t", d, "-i", o.game); f = `[0:v]fps=${FPS},scale=${W}:${H}${fxChain(o.fx || [])}[v0]`; k = 1;
  } else {
    ins.push("-loop", "1", "-t", d, "-i", o.bg, "-t", d, "-i", o.game, "-loop", "1", "-t", d, "-i", o.mask); k = 3;
    const sz = `${o.clip.w}:${o.clip.h}`;
    f = `[1:v]fps=${FPS},scale=${sz},format=yuva420p[g];[2:v]scale=${sz},format=gray[m];[g][m]alphamerge[ga];` +
      `[0:v][ga]overlay=${o.clip.x}:${o.clip.y}:shortest=1[v0]`;
  }
  o.caps.forEach((c) => ins.push("-i", c.mov));
  o.caps.forEach((c, i) => {
    f += `;[${i + k}:v]setpts=PTS+${c.a.toFixed(3)}/TB[c${i}];[v${i}][c${i}]overlay=${c.x}:${c.y}:enable='between(t,${c.a.toFixed(3)},${c.b.toFixed(3)})'[v${i + 1}]`; last = `v${i + 1}`;
  });
  run([...ins, "-filter_complex", f, "-map", `[${last}]`, "-t", d, ...ENC, o.out]);
}
/* nối bằng xfade: thẻ mở →(zoomin X1)→ game →(slideup X2)→ thẻ kết; + âm thanh. sfx theo đồng hồ cả video. Trả về { total, starts } (mốc bắt đầu từng đoạn) */
const X1 = .35, X2 = .4;
function starts(d) { const s1 = d[0] - X1, s2 = s1 + d[1] - X2; return [0, s1, s2]; }
function finish(parts, sfx, tmp, theme, out) {
  const d = parts.map(durOf), st = starts(d), total = st[2] + d[2], af = path.join(tmp, "a.raw");
  sfx = sfx.concat([[st[1] + X1 - .45, "whoosh"], [st[2] + X2 - .45, "whoosh"]]);
  fs.writeFileSync(af, mix(THEMES[theme].key, total, sfx, [], FFMPEG, [0, st[1] + X1, st[2] + X2]));
  const fc = `[0:v][1:v]xfade=transition=zoomin:duration=${X1}:offset=${st[1].toFixed(3)}[a];[a][2:v]xfade=transition=slideup:duration=${X2}:offset=${st[2].toFixed(3)}[v]`;
  run([...parts.flatMap((p) => ["-i", p]), "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", af, "-filter_complex", fc, "-map", "[v]", "-map", "3:a", "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p",
    "-profile:v", "high", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "128k", "-t", total.toFixed(2), out]);
  return { total, starts: st };
}
function frame(src, t, out, q) { run(["-ss", t.toFixed(2), "-i", src, "-frames:v", "1", "-q:v", String(q || 3), out]); }
module.exports = { middle, finish, starts, frame, durOf, run };
