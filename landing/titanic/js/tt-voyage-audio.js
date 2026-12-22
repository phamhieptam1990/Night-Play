// Âm thanh phim, tạo hoàn toàn bằng WebAudio (không dùng tệp, không âm thanh của phim 1997): tiếng còi tàu trầm (vài dao động lệch tần + lọc thấp + vang)
// và tiếng sóng biển (nhiễu lọc, thở chậm). Chỉ khởi tạo sau khi người dùng bấm "Chuyến đi" (chính sách autoplay).
import { ensure, getBus, resume } from './tt-audio-bus.js';
export function createAudio() {
  let nodes = [], ctx = null, master = null, sea = null, muted = false, on = false;
  try { muted = localStorage.getItem('tt-vy-mute') === '1'; } catch { /* riêng tư */ }
  const impulse = (c) => {
    const n = c.sampleRate * 2.4, b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
    return b;
  };
  function init() {
    if (!ensure()) return false; const B = getBus(); ctx = B.ctx; master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(B.sfx);
    const rev = ctx.createConvolver(); rev.buffer = impulse(ctx); const wet = ctx.createGain(); wet.gain.value = 0.22; rev.connect(wet); wet.connect(master);
    ctx._bus = ctx.createGain(); ctx._bus.connect(master); ctx._bus.connect(rev);
    const nb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = nb.getChannelData(0); let a = 0;
    for (let i = 0; i < d.length; i++) { a = a * 0.985 + (Math.random() * 2 - 1) * 0.12; d[i] = a; }
    const src = ctx.createBufferSource(); src.buffer = nb; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; sea = ctx.createGain(); sea.gain.value = 0;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.11; lg.gain.value = 0.35; lfo.connect(lg); lg.connect(sea.gain);
    src.connect(lp); lp.connect(sea); sea.connect(B.ambient); nodes = [src, lfo]; src.start(); lfo.start(); return true;
  }
  return {
    start() { if (on) return; on = init(); if (on) resume(); if (on) sea.gain.setTargetAtTime(0.5, ctx.currentTime, 1.5); },
    horn(dur = 2.4) {
      if (!on || muted) return; const t0 = ctx.currentTime + 0.05, g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 640; lp.Q.value = 0.8;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.5, t0 + 0.3); g.gain.setValueAtTime(0.5, t0 + dur); g.gain.linearRampToValueAtTime(0, t0 + dur + 1.5);
      [['sawtooth', 58, 0.5], ['sawtooth', 59.2, 0.4], ['square', 87, 0.16], ['sawtooth', 116.4, 0.12], ['triangle', 29, 0.4]].forEach(([ty, f, v]) => {
        const o = ctx.createOscillator(), og = ctx.createGain(); o.type = ty; o.frequency.setValueAtTime(f * 1.03, t0); o.frequency.exponentialRampToValueAtTime(f, t0 + 0.4);
        og.gain.value = v; o.connect(og); og.connect(g); o.start(t0); o.stop(t0 + dur + 1.7);
      });
      g.connect(lp); lp.connect(ctx._bus);
    },
    setMuted(v) { muted = v; try { localStorage.setItem('tt-vy-mute', v ? '1' : '0'); } catch { /* bỏ qua */ } if (on) master.gain.setTargetAtTime(v ? 0 : 0.9, ctx.currentTime, 0.1); },
    isMuted: () => muted,
    stop() {   // AudioContext dùng chung: không đóng, chỉ dừng nguồn của phim
      if (!on) return; const c = ctx, m = master, sg = sea, ns = nodes; on = false; m.gain.setTargetAtTime(0, c.currentTime, 0.2); sg.gain.setTargetAtTime(0, c.currentTime, 0.2);
      setTimeout(() => { ns.forEach((n) => { try { n.stop(); } catch { /* đã dừng */ } }); try { m.disconnect(); sg.disconnect(); } catch { /* bỏ qua */ } }, 700); ctx = null;
    }
  };
}
