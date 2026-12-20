// Âm thanh núi lửa tổng hợp bằng Web Audio (không tệp): ầm ì nền (nhiễu nâu qua lọc thấp) + tiếng nổ trầm thỉnh thoảng. Tôn trọng vt:settings.sound; mở khoá ở cú chạm đầu tiên.
export function createRumble() {
  let on = true; try { on = JSON.parse(localStorage.getItem('vt-set') || '{}').sound !== false; } catch (e) { /* mặc định bật */ }
  let ac = null, master = null, boomT = 3 + Math.random() * 3, level = 0.6, gone = false;
  const sw = (e) => { if (e.detail && 'sound' in e.detail) { on = !!e.detail.sound; apply(); } }; addEventListener('vt:settings', sw);
  const apply = () => { if (master) master.gain.setTargetAtTime(on ? 0.5 * level : 0, ac.currentTime, 0.15); };
  function start() {
    if (ac || gone) { if (ac && ac.state !== 'running') ac.resume().catch(() => {}); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C();
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    const len = ac.sampleRate * 3, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); let last = 0; for (let i = 0; i < len;
      i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 120; const g = ac.createGain();
      g.gain.value = 0.9;
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 0.3; lfo.connect(lg); lg.connect(g.gain); src.connect(lp); lp.connect(g);
      g.connect(master); src.start(); lfo.start(); apply();
  }
  const vis = () => { if (!document.hidden) start(); }; document.addEventListener('visibilitychange', vis);
  const unlock = () => start(); addEventListener('pointerdown', unlock, { capture: true }); addEventListener('keydown', unlock, { capture: true }); start();
  function boom(p = 1) {
    if (!ac || !on) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(58, t);
      o.frequency.exponentialRampToValueAtTime(26, t + 1.4);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7 * p, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8); o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 1.9);
  }
  return { update(dt, intensity) { level = 0.35 + 0.65 * intensity; apply(); boomT -= dt; if (boomT < 0) { boom(0.5 + 0.5 * intensity); boomT = 4 + Math.random() * 6; } },
    dispose() { gone = true; removeEventListener('vt:settings', sw); document.removeEventListener('visibilitychange', vis); removeEventListener('pointerdown', unlock, { capture: true }); removeEventListener('keydown', unlock, { capture: true });
      if (master) master.gain.setTargetAtTime(0, ac.currentTime, 0.1); if (ac) setTimeout(() => ac.close().catch(() => {}), 400); } };
}
