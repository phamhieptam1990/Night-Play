// Âm thanh đi bộ tổng hợp (Web Audio, không tệp): tiếng bước chân theo mặt đất, gió Sao Hỏa, tiếng sóng vỗ Hạ Long. Mở khoá ở cú chạm/phím đầu; tôn trọng cài đặt âm thanh.
export function createWalkSound() {
  let ac = null, master = null, bed = null, nbuf = null, want = true;
  addEventListener('vt:settings', (e) => { if (e.detail && 'sound' in e.detail) { want = !!e.detail.sound; if (master) master.gain.value = want ? 1 : 0; } });
  function build() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = want ? 1 : 0; master.connect(ac.destination);
    nbuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ac && ac.state !== 'running') ac.resume().catch(() => {}); });
  const noise = (loop) => { const s = ac.createBufferSource(); s.buffer = nbuf; s.loop = !!loop; return s; };
  const api = {
    unlock() { try { if (!ac) build(); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { /* không có âm thanh */ } },
    step(kind, vol = 1) { if (!ac || !want) return; const t = ac.currentTime, n = noise(), f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = kind === 'moon' ? 'lowpass' : 'bandpass'; f.frequency.value = kind === 'moon' ? 260 : kind === 'mars' ? 1500 : 500; f.Q.value = 0.8;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5 * vol * (kind === 'moon' ? 0.7 : 1), t + 0.012); g.gain.exponentialRampToValueAtTime(0.001, t + (kind === 'moon' ? 0.22 : 0.13));
      n.connect(f); f.connect(g); g.connect(master); n.start(t, Math.random()); n.stop(t + 0.3); },
    bed(kind) { api.stop(); if (!ac) return; const n = noise(true), f = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
      f.type = kind === 'water' ? 'lowpass' : kind === 'moon' ? 'lowpass' : 'bandpass'; f.frequency.value = kind === 'water' ? 520 : kind === 'moon' ? 1800 : 340; f.Q.value = 0.5;
      g.gain.value = kind === 'water' ? 0.07 : kind === 'moon' ? 0.012 : 0.1; lfo.frequency.value = kind === 'water' ? 0.18 : 0.08; lg.gain.value = g.gain.value * 0.55;
      lfo.connect(lg); lg.connect(g.gain); n.connect(f); f.connect(g); g.connect(master); n.start(); lfo.start(); bed = { n, lfo, g }; },
    stop() { if (bed) { try { bed.n.stop(); bed.lfo.stop(); } catch (e) { /* đã dừng */ } bed = null; } },
  };
  return api;
}
