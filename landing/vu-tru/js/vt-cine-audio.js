// Âm thanh điện ảnh tổng hợp bằng Web Audio (không tệp bản quyền, không speechSynthesis). Chỉ bắt đầu sau cú chạm đầu tiên (luật autoplay),
// trạng thái "muốn" được nhớ để vào giữa chừng vẫn nghe đúng cảnh. Tôn trọng vt:settings.sound.
export function createAudio() {
  let ctx = null, master, comp, noise, on = true, duckF = 1, ducks = {}, own = false, hooks = [], want = { bed: 'system', breath: 0, wind: 0, radio: false, pad: 0 };
  const N = {}; // nút điều khiển
  try { on = JSON.parse(localStorage.getItem('vt-set') || '{}').sound !== false; } catch (e) { on = true; }
  addEventListener('vt:settings', (e) => { if (e.detail && 'sound' in e.detail) { on = !!e.detail.sound; apply(); } });
  const gain = (v = 0) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const osc = (type, f, dest) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(dest); o.start(); return o; };
  const noiseSrc = (dest) => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(dest); s.start(); return s; };
  const filt = (type, f, q, dest) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(dest); return x; };
  const to = (param, v, tc = 0.4) => { if (ctx) param.setTargetAtTime(v, ctx.currentTime, tc); };

  function limiter() { // chặn đỉnh: thẳng tới 0,3 rồi bo mềm, không quá 0,42 (-7,5 dBFS), chừa chỗ cho nhạc nền
    const w = ctx.createWaveShaper(), c = new Float32Array(2049);
    for (let i = 0; i < c.length; i++) { const x = i / 1024 - 1, a = Math.abs(x); c[i] = Math.sign(x) * (a <= 0.3 ? a : 0.3 + 0.12 * Math.tanh((a - 0.3) / 0.12)); }
    w.curve = c; w.connect(ctx.destination); return w;
  }
  function build() {
    master = gain(0); comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(limiter());
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = nb;
    // nền êm: hợp âm thấp vừa (không dưới 100 Hz để khỏi ù) qua lọc thấp, hít thở chậm bằng LFO
    N.drone = gain(0); const lp = filt('lowpass', 420, 0.7, N.drone); N.droneLp = lp; N.drone.connect(master);
    [[130.8, 'triangle'], [131.5, 'triangle'], [196, 'sine'], [261.6, 'sine']].forEach(([f, t]) => osc(t, f, lp));
    const lfo = osc('sine', 0.07, gain(0.5)); lfo.disconnect(); const lg = gain(20); lfo.connect(lg); lg.connect(lp.frequency);
    // pad nhạc dâng: hợp âm La thứ mở rộng, lọc thấp mở dần
    N.pad = gain(0); const plp = filt('lowpass', 500, 0.5, N.pad); N.padLp = plp; N.pad.connect(master);
    [110, 164.8, 220, 261.6, 329.6, 440].forEach((f, i) => { const o = osc(i % 2 ? 'triangle' : 'sawtooth', f * (1 + (i - 2) * 0.0015), plp); o.detune.value = i * 3; });
    // gió/khí quyển
    N.wind = gain(0); N.windBp = filt('bandpass', 420, 0.8, N.wind); N.wind.connect(master); noiseSrc(N.windBp);
    // thở trong mũ: nhiễu qua lọc, nhịp 0.24 Hz
    N.breath = gain(0); N.breath.connect(master); const bg = gain(0.5); const bb = filt('bandpass', 700, 0.6, bg); bg.connect(N.breath); noiseSrc(bb); N.breathG = bg;
    const bl = osc('sine', 0.24, gain(1)); bl.disconnect(); const blg = gain(0.5); bl.connect(blg); blg.connect(bg.gain);
    // radio: nhiễu băng hẹp, rè ngắt quãng
    N.radio = gain(0); N.radio.connect(master); const rb = filt('bandpass', 2100, 3, N.radio); noiseSrc(rb);
    setInterval(() => { if (!ctx || !want.radio) { if (ctx) to(N.radio.gain, 0, 0.05); return; } to(N.radio.gain, Math.random() < 0.45 ? 0.05 + Math.random() * 0.05 : 0.004, 0.03); }, 140);
    apply();
  }
  function level(v) { // mức tổng: về 0 thì tắt hẳn trong 0,4 s (setTargetAtTime không bao giờ tới 0); từ 0 trở lại êm ~1 s
    const g = master.gain, t = ctx.currentTime, x = g.value; g.cancelScheduledValues(t); g.setValueAtTime(x, t);
    if (v === 0) g.linearRampToValueAtTime(0, t + 0.4); else g.setTargetAtTime(v, t, x < 0.01 ? 0.3 : 0.25);
  }
  function apply() {
    if (!ctx) return; level(on ? 0.8 * duckF : 0);
    const bed = { space: 0.002, system: 0.0062, body: own ? 0 : 0.0055, atmo: 0.0045, off: 0 }[want.bed] ?? 0.0045;
    to(N.drone.gain, bed, 1.2); to(N.pad.gain, want.pad * 0.16, 0.8); to(N.padLp.frequency, 380 + want.pad * 2600, 0.8);
    to(N.wind.gain, want.wind * 0.5, 0.5); to(N.windBp.frequency, 260 + want.wind * 1100, 0.5);
    to(N.breath.gain, want.breath * 0.6, 0.3); hooks.forEach((f) => f());
  }
  const set = (o) => { Object.assign(want, o); apply(); };
  function tone(f0, f1, dur, vol, type = 'sine', lpf) { // hồi đơn: tần số trượt, tắt theo hàm mũ
    if (!ctx || !on || ctx.state !== 'running') return; const t = ctx.currentTime, g = gain(0), o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(lpf ? filt('lowpass', lpf, 0.7, g) : g); g.connect(master); o.start(t); o.stop(t + dur + 0.1);
  }
  function burst(dur, vol, f0, f1, q = 0.7) { // nhiễu quét tần
    if (!ctx || !on || ctx.state !== 'running') return; const t = ctx.currentTime, s = ctx.createBufferSource(), g = gain(0), x = filt('bandpass', f0, q, g);
    s.buffer = noise; s.connect(x); g.connect(master); x.frequency.setValueAtTime(f0, t); x.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.start(t); s.stop(t + dur + 0.1);
  }
  const api = {
    get on() { return on; }, get running() { return !!ctx && ctx.state === 'running'; },
    unlock() { try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); build(); ctx.onstatechange = () => { if (ctx.state === 'running') apply(); }; } if (ctx.state !== 'running') ctx.resume().then(apply, () => {}); } catch (e) { /* không có âm thanh */ } },
    ext() { return ctx ? { ctx, master, noise } : null; }, hook(f) { hooks.push(f); }, bodyOwn(v) { own = v; apply(); }, // cho vt-sound-body: dùng chung ctx/master, tắt drone 'body' khi có hồ sơ riêng
    // Hạ nền (1 = bình thường, 0 = tắt hẳn). Mỗi nguồn (voice/real/anthem) giữ mức riêng, lấy mức thấp nhất: bên này dừng không nâng mức của bên kia.
    duck(f, src = 'other') { ducks[src] = f; duckF = Math.min(1, ...Object.values(ducks)); apply(); return duckF; },
    set, bed: (b) => set({ bed: b }), breath: (v) => set({ breath: v }), wind: (v) => set({ wind: v }), radio: (v) => set({ radio: v }), pad: (v) => set({ pad: v }),
    riser(dur = 2.5, vol = 0.35) { burst(dur, vol, 180, 5200, 0.9); tone(55, 220, dur, vol * 0.5, 'sawtooth', 400); },
    boom(big = 1) { tone(110, 48, 2.2, 0.3 * big, 'sine'); burst(1.6, 0.25 * big, 600, 90, 0.5); },
    thud() { tone(100, 50, 0.7, 0.35, 'sine'); burst(0.5, 0.22, 900, 90, 0.6); },
    beep() { tone(1040, 1040, 0.09, 0.16, 'square', 2600); },
    stop() { set({ bed: 'off', breath: 0, wind: 0, radio: false, pad: 0 }); },
  };
  // Giữ âm luôn sống: trình duyệt/iOS có thể tự tạm dừng ("suspended"/"interrupted") khi đổi tab, khoá máy, có cuộc gọi → thử bật lại ở mọi cú chạm, khi quay lại tab, và khi trạng thái đổi.
  const revive = () => { try { if (!ctx) { api.unlock(); return; } if (ctx.state !== 'running' && !document.hidden) ctx.resume().then(apply, () => {}); } catch (e) { /* bỏ qua */ } };
  ['pointerdown', 'keydown', 'touchend', 'click'].forEach((ev) => addEventListener(ev, revive, true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) revive(); });
  addEventListener('focus', revive); addEventListener('pageshow', revive);
  setInterval(() => { if (!document.hidden && ctx && ctx.state !== 'running') revive(); }, 2000);
  api.unlock(); // nếu trình duyệt cho phép sẵn (đã có tương tác trước đó) thì chạy ngay
  return api;
}
