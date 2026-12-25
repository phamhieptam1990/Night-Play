// Phần chạy trong Chrome của check-loudness.js: dựng nhạc hành tinh + âm môi trường bằng OfflineAudioContext (đúng chuỗi của trang) rồi đo.
window.LD = (() => {
  const SR = 48000;
  const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  async function render(pl, T, opt = {}) {
    Math.random = seeded(1234);
    const ctx = new OfflineAudioContext(2, SR * T, SR), real = window.AudioContext;
    Object.defineProperty(ctx, 'state', { get: () => 'running' });
    if (opt.layer !== 'music') {
      const { createAudio } = await import('/js/vt-cine-audio.js'), { build } = await import('/js/vt-sound-build.js'), { profile } = await import('/js/vt-sound-bodies.js');
      window.AudioContext = function () { return ctx; }; const audio = createAudio(); window.AudioContext = real;
      const e = audio.ext(), prof = pl.body && profile(pl.body);
      if (prof) audio.bodyOwn(true);
      audio.bed(pl.bed);
      if (prof) { const h = build(ctx, e.master, prof, e.noise); h.out.gain.value = 1; h.sched(0, T); }
      const by = {}; (opt.fx || []).forEach(([t, ...f]) => (by[t] = by[t] || []).push(f));
      Object.entries(by).forEach(([t, list]) => ctx.suspend(+t).then(() => { list.forEach(([name, ...a]) => audio[name](...a)); ctx.resume(); }));
    }
    if (opt.layer !== 'amb') {
      const TH = window.TH, chain = TH.musicChain(ctx, ctx.destination);
      TH.musicRun(ctx, chain.input, TH.musicScenes[pl.music] || TH.musicScenes.lab, { t0: 0.05, seed: 4242, fadeIn: 1.2 }).schedule(T);
    }
    return (await ctx.startRendering()).getChannelData(0);
  }
  function biquad(x, b0, b1, b2, a1, a2) {
    const y = new Float64Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
    return y;
  }
  // BS.1770-4 (48 kHz): lọc K, khối 400 ms chồng 75%, cổng -70 LUFS rồi -10 LU; tín hiệu đơn phát ra 2 loa nên cộng 2 kênh.
  function loudness(x) {
    const k = biquad(biquad(x, 1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585), 1, -2, 1, -1.99004745483398, 0.99007225036621);
    const acc = new Float64Array(k.length + 1); for (let i = 0; i < k.length; i++) acc[i + 1] = acc[i] + k[i] * k[i];
    const lk = (ms) => -0.691 + 10 * Math.log10(2 * ms + 1e-20), mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
    const blocks = (len, hop) => { const r = []; for (let i = 0; i + len <= k.length; i += hop) r.push((acc[i + len] - acc[i]) / len); return r; };
    let z = blocks(SR * 0.4, SR * 0.1).filter((v) => lk(v) > -70);
    if (z.length) { const rel = lk(mean(z)) - 10; z = z.filter((v) => lk(v) > rel); }
    const st = blocks(Math.min(k.length, SR * 3), SR * 0.5);
    return { I: z.length ? lk(mean(z)) : -99, S: st.length ? Math.max(...st.map(lk)) : -99 };
  }
  function truePeak(x) { // nội suy 4x (sinc cửa sổ) quanh các mẫu lớn
    let sp = 0; for (const v of x) sp = Math.max(sp, Math.abs(v)); let tp = sp;
    for (let i = 8; i < x.length - 8; i++) {
      if (Math.abs(x[i]) < sp * 0.7) continue;
      for (const f of [0.25, 0.5, 0.75]) { let s = 0; for (let j = -7; j <= 8; j++) { const d = f - j;
      s += x[i + j] * (Math.sin(Math.PI * d) / (Math.PI * d)) * (0.5 + 0.5 * Math.cos((Math.PI * d) / 8)); } tp = Math.max(tp, Math.abs(s)); }
    }
    return 20 * Math.log10(tp + 1e-12);
  }
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
    for (let len = 2; len <= n; len <<= 1) {
      const a = (-2 * Math.PI) / len;
      for (let k = 0; k < len / 2; k++) {
        const c = Math.cos(a * k), s = Math.sin(a * k);
        for (let i = k; i < n; i += len) {
          const j = i + len / 2, r = re[j] * c - im[j] * s, m = re[j] * s + im[j] * c;
          re[j] = re[i] - r; im[j] = im[i] - m; re[i] += r; im[i] += m;
        }
      }
    }
  }
  // tỉ lệ năng lượng < 120 Hz + nốt đơn > 1 kHz nhô > 12 dB so với quanh nó (trung vị các bin lân cận), liền > 3 s. Sàn: biên độ nốt > -70 dBFS.
  function spectrum(x) {
    const N = 8192, H = 4096, hz = SR / N, re = new Float64Array(N), im = new Float64Array(N); let low = 0, all = 0, runs = []; const found = [];
    for (let o = 0; o + N <= x.length; o += H) {
      for (let i = 0; i < N; i++) { re[i] = x[o + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); im[i] = 0; }
      fft(re, im); const P = new Float64Array(N / 2); for (let i = 1; i < N / 2; i++) { P[i] = re[i] * re[i] + im[i] * im[i]; all += P[i]; if (i * hz < 120) low += P[i]; }
      const pk = [];
      for (let i = Math.ceil(1000 / hz); i < N / 2 - 1; i++) {
        if (P[i] < P[i - 1] || P[i] < P[i + 1] || Math.sqrt(P[i]) / (N / 4) < 3.16e-4) continue;
        const w = Math.max(12, Math.round(i * 0.12)), nb = []; for (let j = i - w; j <= i + w && j < N / 2; j++) if (Math.abs(j - i) > 3) nb.push(P[j]);
        nb.sort((a, b) => a - b); if (P[i] > nb[nb.length >> 1] * 15.85) pk.push(i);
      }
      const next = [];
      for (const i of pk) { const r = runs.find((q) => !q.used && Math.abs(q.i - i) <= 2); if (r) r.used = true; next.push({ i, n: r ? r.n + 1 : 1, gap: 0 }); }
      for (const r of runs) if (!r.used && r.gap < 2) next.push({ i: r.i, n: r.n, gap: r.gap + 1 });
      runs = next; for (const r of runs) if ((r.n - 1) * H / SR > 3) found.push(Math.round(r.i * hz));
    }
    const tones = []; found.sort((a, b) => a - b).forEach((f) => { if (!tones.length || f - tones[tones.length - 1] > 30) tones.push(f); });
    return { low: (100 * low) / (all || 1), tones };
  }
  function wav(x) {
    const n = x.length >> 1, b = new DataView(new ArrayBuffer(44 + n * 2)), str = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, SR / 2, true); b.setUint32(28, SR, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); str(36, 'data'); b.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) { const fade = Math.min(1, i / 1200, (n - i) / 1200); b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, ((x[2 * i] + x[2 * i + 1]) / 2) * fade)) * 32767, true); }
    let s = ''; const u = new Uint8Array(b.buffer); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
    return btoa(s);
  }
  return {
    async measure(pl, { T = 45, from = 10, layers = false, clip = false } = {}) {
      const x = await render(pl, T), y = x.subarray(from * SR), r = { ...loudness(y), tp: truePeak(y), ...spectrum(y) };
      if (layers) for (const l of ['music', 'amb']) { const z = (await render(pl, T, { layer: l })).subarray(from * SR); r[l] = loudness(z).I; r[l + 'Low'] = spectrum(z).low; }
      if (clip) r.wav = wav(x.subarray(from * SR, (from + 12) * SR));
      return r;
    },
    loudness, spectrum,
    async peakFx(pl, fx, T = 14) { return truePeak(await render(pl, T, { fx })); },
    async voice(url) { const buf = await (await fetch(url)).arrayBuffer(), a = await new OfflineAudioContext(1, 1, SR).decodeAudioData(buf); return loudness(a.getChannelData(0)).I; },
  };
})();
