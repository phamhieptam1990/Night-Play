/* Dựng âm thanh bằng code: nhạc nền có nhịp trống + bass + hợp âm + giai điệu (nhẹ lúc mở đầu, "drop" khi vào cảnh thật, dâng lên ở màn cuối), tiếng chạm thành nốt nhạc,
   hiệu ứng chuyển cảnh, giọng đọc tiếng Anh (lệnh `say` macOS). mix(kind, dur, sfx, voices, ffmpeg, cuts) → Buffer s16le mono 44100Hz. */
const { execFileSync } = require("child_process");
const SR = 44100, BPM = 120, BEAT = 60 / BPM, TAU = 2 * Math.PI;
const mid = (m) => 440 * Math.pow(2, (m - 69) / 12);
const KEYS = { toan: 0, viet: 5, anh: 2, hub: 7, game: 9, ngoaingu: 4 };            /* chủ âm theo môn (nửa cung so với C) */
const PROG = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]];   /* I – V – vi – IV */
const PENTA = [0, 2, 4, 7, 9];
const idx = (t) => Math.floor(t * SR);
function add(buf, t, n, fn, vol) { const s0 = idx(t); for (let i = 0; i < n && s0 + i < buf.length; i++) if (s0 + i >= 0) buf[s0 + i] += fn(i / SR, i) * vol; }
const env = (x, d, p) => Math.pow(Math.max(0, 1 - x / d), p || 2);
function tone(buf, t, f, d, vol, kind) {
  add(buf, t, Math.floor((d + .05) * SR), (x) => {
    const a = Math.min(1, x / .005) * env(x, d, 1.8), ph = TAU * f * x;
    if (kind === "tri") return Math.asin(Math.sin(ph)) * 2 / Math.PI * a;
    if (kind === "pluck") return (Math.sin(ph) + .5 * Math.sin(2 * ph) * Math.exp(-x * 14) + .25 * Math.sin(3 * ph) * Math.exp(-x * 25)) * a;
    if (kind === "saw") { let v = 0; for (let h = 1; h <= 6; h++) v += Math.sin(ph * h) / h; return v * .55 * a; }
    return Math.sin(ph) * a;
  }, vol);
}
const kick = (b, t, v) => add(b, t, .26 * SR, (x) => Math.sin(TAU * (48 + 130 * Math.exp(-x * 28)) * x) * env(x, .26, 2.2), v);
const noise = (b, t, d, v, hp) => { let prev = 0; add(b, t, d * SR, (x) => { const n = Math.random() * 2 - 1, o = hp ? n - prev : n; prev = n; return o * env(x, d, 2.5); }, v); };
const snare = (b, t, v) => { noise(b, t, .16, v, 1); tone(b, t, 190, .1, v * .5); };
const hat = (b, t, v, open) => noise(b, t, open ? .16 : .04, v, 1);
const boom = (b, t, v) => add(b, t, .9 * SR, (x) => Math.sin(TAU * (42 + 60 * Math.exp(-x * 5)) * x) * env(x, .9, 1.6), v);
const riser = (b, t, d, v) => { let y = 0; add(b, t, d * SR, (x) => { const k = x / d; y += (.02 + .5 * k * k) * ((Math.random() * 2 - 1) - y); return y * k * (1 - Math.pow(k, 8) * .3); }, v); };

function music(buf, duck, kind, dur, cuts) {
  const key = KEYS[kind] || 0, drop = cuts[1] !== undefined ? cuts[1] : 3.2, last = cuts[cuts.length - 1] !== undefined ? cuts[cuts.length - 1] : dur - 3.3;
  const bars = Math.ceil(dur / (BEAT * 4)) + 1;
  for (let bar = 0; bar < bars; bar++) {
    const t0 = bar * BEAT * 4, ch = PROG[bar % 4], rootN = 48 + key + ch[0] - (ch[0] > 6 ? 12 : 0), full = t0 >= drop - .01, out = t0 >= last - .01;
    for (let s = 0; s < 8; s++) {                       /* nốt tám */
      const t = t0 + s * BEAT / 2; if (t > dur) break;
      const hatV = full ? .1 : .05; hat(buf, t, s % 2 ? hatV * 1.2 : hatV * .8, s === 7 && full);
      if (full && s % 2 === 0) tone(buf, t, mid(rootN - 12 + (s === 4 ? 7 : 0)), BEAT * .45, .17, "tri");   /* bass */
      if (!full && s % 4 === 0) tone(buf, t, mid(rootN - 12), BEAT * 1.4, .1, "tri");
      if (s % 2 === 1 && full) ch.forEach((n) => tone(buf, t, mid(60 + key + n), BEAT * .3, .045, "pluck"));  /* hợp âm lệch nhịp */
      if (full || out) { const note = PENTA[(bar * 3 + s * 2 + (s > 3 ? 1 : 0)) % 5] + (s % 3 === 0 ? 12 : 0); tone(buf, t, mid(72 + key + note), BEAT * .38, out ? .085 : .06, "pluck"); }   /* giai điệu */
      if (out && s % 2 === 0) tone(buf, t, mid(84 + key + PENTA[(s / 2 + bar) % 5]), BEAT * .3, .04, "pluck");   /* lấp lánh */
    }
    ch.forEach((n) => tone(buf, t0, mid(60 + key + n), BEAT * 4, full ? .035 : .05, "saw"));   /* nền hợp âm */
    if (t0 + BEAT * 2 < dur) {
      for (const b of [0, 1, 2, 3]) { const t = t0 + b * BEAT; if ((full && (b % 2 === 0 || (out && b === 3))) || (!full && b === 0)) { kick(buf, t, full ? .5 : .28); for (let i = idx(t); i < idx(t + .22) && i < duck.length; i++) duck[i] = Math.min(duck[i], .45 + .55 * (i - idx(t)) / (.22 * SR)); } }
      if (full) [1, 3].forEach((b) => snare(buf, t0 + b * BEAT, .22));
    }
  }
  cuts.forEach((c, i) => { if (i === 0) return; riser(buf, c - .7, .7, .09); boom(buf, c, i === cuts.length - 1 ? .55 : .35); });   /* chuyển cảnh: dâng + "thịch" */
  riser(buf, Math.max(0, drop - 1.2), 1.2, .12);
}
/* tiếng chạm = nốt thang ngũ cung đi lên, đúng = chuông ngân, sai = "bwomp" mềm, sao = lấp lánh */
const SFX = {
  tap: (b, t, ctx) => { const n = PENTA[ctx.tap++ % 5] + 12 * (Math.floor(ctx.tap / 5) % 2); tone(b, t, mid(76 + ctx.key + n), .22, .2, "pluck"); },
  pop: (b, t) => add(b, t, .16 * SR, (x) => Math.sin(TAU * Math.max(160, 800 - 2800 * x) * x) * env(x, .16, 2), .45),
  star: (b, t, c) => [0, 4, 7, 12].forEach((n, k) => tone(b, t + k * .055, mid(84 + c.key + n), .5, .2, "pluck")),
  ding: (b, t, c) => { tone(b, t, mid(83 + c.key), .5, .22, "pluck"); tone(b, t + .09, mid(88 + c.key), .6, .22, "pluck"); },
  boop: (b, t) => add(b, t, .34 * SR, (x) => Math.sin(TAU * (300 - 330 * x) * x) * env(x, .34, 1.4), .38),
  cheer: (b, t, c) => [0, 4, 7, 12, 16, 19].forEach((n, k) => tone(b, t + k * .06, mid(72 + c.key + n), .8, .17, "pluck")),
  whoosh: (b, t) => riser(b, t, .45, .22),
  boom: (b, t) => boom(b, t, .5)
};
function voice(buf, t, text, v, ffmpeg) {
  const f = "/tmp/vv_" + process.pid + ".aiff";
  execFileSync("say", ["-v", v, "-r", "150", "-o", f, text]);
  const raw = execFileSync(ffmpeg, ["-v", "error", "-i", f, "-ac", "1", "-ar", String(SR), "-f", "s16le", "-"], { maxBuffer: 1 << 26 }), s0 = idx(t);
  for (let i = 0; i < raw.length / 2 && s0 + i < buf.length; i++) buf[s0 + i] += raw.readInt16LE(i * 2) / 32768 * 1.1;
}
module.exports = function mix(kind, dur, sfx, voices, ffmpeg, cuts) {
  const n = idx(dur + .5), bed = new Float32Array(n), duck = new Float32Array(n).fill(1), fx = new Float32Array(n), ctx = { key: KEYS[kind] || 0, tap: 0 };
  music(bed, duck, kind, dur, cuts || []);
  sfx.forEach(([t, ty]) => SFX[ty] && SFX[ty](fx, t, ctx));
  voices.forEach(([t, text, v]) => voice(fx, t, text, v, ffmpeg));
  const out = Buffer.alloc(n * 2), fade = idx(.7);
  for (let i = 0; i < n; i++) {
    let x = Math.tanh((bed[i] * (.55 + .45 * duck[i]) + fx[i]) * 1.9) * .9;
    if (i > n - fade) x *= (n - i) / fade; if (i < idx(.05)) x *= i / idx(.05);
    out.writeInt16LE(Math.round(x * 32767), i * 2);
  }
  return out;
};
