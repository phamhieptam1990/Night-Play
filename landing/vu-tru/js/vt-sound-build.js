// Dựng đồ thị âm thanh của một hồ sơ thiên thể vào (ctx, dest) bất kỳ: dùng được cho AudioContext thật lẫn OfflineAudioContext (xuất thử).
// build(ctx, dest, prof) -> { out, sched(t0, t1), stop() }. Nguồn thường trực: dao động + nhiễu lọc; nguồn một lần: sự kiện ngẫu nhiên (sched lên lịch trước).
const rnd = (v) => (Array.isArray(v) ? v[0] + Math.random() * (v[1] - v[0]) : v);
export function makeNoise(ctx) { const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }

export function build(ctx, dest, p, noise) {
  const srcs = [], nodes = [];
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); nodes.push(g); return g; };
  const filt = (type, f, q, to) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; if (to) x.connect(to); nodes.push(x); return x; };
  const osc = (type, f, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(); srcs.push(o); return o; };
  const nz = (to) => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(to); s.start(0, Math.random() * 1.5); srcs.push(s); return s; };
  const out = gain(0, dest), bus = filt('lowpass', 5200, 0.5, out); // lọc thấp chung: bỏ dải gắt
  const top = gain((p.g == null ? 1 : p.g) * 0.4, bus);
  if (p.drone) { // dao động trầm lệch nhẹ qua lọc thấp, LFO chậm trên tần số cắt
    const d = p.drone, g = gain(d.g, top), lp = filt('lowpass', d.lp, 0.7, g);
    d.f.forEach((f, i) => { const o = osc(d.t, f * (1 + i * 0.004), lp); o.detune.value = i * 4; });
    if (d.lfo) { osc('sine', d.lfo[0], gain(d.lfo[1], lp.frequency)); }
  }
  (p.air || []).forEach((a) => { // gió/khí quyển/mưa: nhiễu lọc, LFO điều biên + tần số
    const g = gain(a.g, top), x = filt(a.ty || 'bandpass', a.f, a.q, g); nz(x);
    if (a.lfo) { const l = ctx.createOscillator(); l.frequency.value = a.lfo[0]; const lg = gain(a.g * a.lfo[1], g.gain), lf = gain(a.f * 0.25 * a.lfo[1], x.frequency); l.connect(lg); l.connect(lf); l.start(); srcs.push(l); }
  });
  if (p.pad) { // hợp âm chậm, rung biên nhẹ
    const d = p.pad, g = gain(d.g, top), lp = filt('lowpass', d.lp, 0.5, g);
    d.n.forEach((f, i) => { const o = osc(i % 2 ? 'triangle' : 'sine', f * (1 + (i - 1) * 0.002), lp); o.detune.value = i * 3; });
    const l = ctx.createOscillator(); l.frequency.value = d.trem; const lg = gain(d.g * 0.5, g.gain); l.connect(lg); l.start(); srcs.push(l);
  }
  const evBus = bus; // sự kiện đi qua cùng bộ lọc thấp
  const env = (t, a, dur, v) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(evBus); return g; };
  const nsrc = (t, dur, x) => { const s = ctx.createBufferSource(); s.buffer = noise; s.connect(x); s.start(t, Math.random() * 1.5, dur + 0.05); };
  const one = (e, t) => {
    const f = rnd(e.f), d = rnd(e.d || 0.1), v = e.g;
    if (e.k === 'tick') { const g = env(t, 0.002, 0.03, v), x = ctx.createBiquadFilter(); x.type = 'bandpass'; x.frequency.value = f; x.Q.value = 3; x.connect(g); nsrc(t, 0.03, x); }
    else if (e.k === 'crack') { [0, 0.035].forEach((o, i) => { const g = env(t + o, 0.003, 0.07, v * (1 - i * 0.5)), x = ctx.createBiquadFilter(); x.type = 'bandpass'; x.frequency.value = f * (1 - i * 0.3); x.Q.value = 1.6; x.connect(g); nsrc(t + o, 0.07, x); }); }
    else if (e.k === 'ping') { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(env(t, 0.004, d, v)); o.start(t); o.stop(t + d + 0.05); }
    else if (e.k === 'chirp') { const o = ctx.createOscillator(), f1 = rnd(e.f1); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); o.connect(env(t, d * 0.25, d, v)); o.start(t); o.stop(t + d + 0.05); }
    else if (e.k === 'boom') { const o = ctx.createOscillator(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.4, t + d); o.connect(env(t, 0.04, d, v)); o.start(t); o.stop(t + d + 0.05);
      const x = ctx.createBiquadFilter(); x.type = 'lowpass'; x.frequency.value = 220; x.connect(env(t, 0.05, d * 0.7, v * 0.4)); nsrc(t, d * 0.7, x); }
    else if (e.k === 'puff') { const x = ctx.createBiquadFilter(); x.type = 'bandpass'; x.Q.value = 1.2; x.frequency.setValueAtTime(f, t); x.frequency.exponentialRampToValueAtTime(f * 1.7, t + d); x.connect(env(t, d * 0.3, d, v)); nsrc(t, d, x); }
    else if (e.k === 'warble') { const o = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(); o.frequency.value = f; m.frequency.value = 6 + Math.random() * 3; mg.gain.value = f * 0.05; m.connect(mg); mg.connect(o.frequency); o.connect(env(t, d * 0.3, d, v)); o.start(t); m.start(t); o.stop(t + d + 0.05); m.stop(t + d + 0.05); }
  };
  const next = (e) => -Math.log(1 - Math.random()) / e.r;
  const evs = (p.ev || []).map((e) => ({ e, at: null }));
  const sched = (t0, t1) => { evs.forEach((s) => { if (s.at == null || s.at < t0) s.at = t0 + next(s.e); while (s.at < t1) { one(s.e, s.at); s.at += next(s.e); } }); };
  return { out, sched, stop() { srcs.forEach((s) => { try { s.stop(); } catch (e) { /* đã dừng */ } }); out.disconnect(); } };
}
