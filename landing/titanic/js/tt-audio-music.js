// Nhạc thính phòng tự sáng tác (valse chậm 3/4, Đô trưởng, dàn dây đơn giản) sinh bằng WebAudio: bè bass gảy, hợp âm đệm phách 2-3, giai điệu vĩ cầm 16 ô nhịp.
// KHÔNG phải nhạc phim hay bản nhạc có bản quyền; cũng không khẳng định ban nhạc Titanic chơi bài nào (còn tranh cãi).
import { getBus } from './tt-audio-bus.js';

const BPM = 84, BEAT = 60 / BPM;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
// mỗi ô nhịp: [bass, [hợp âm đệm]] — C | Am | F | G | C | F | G | C
const BARS = [[48, [60, 64, 67]], [45, [60, 64, 69]], [41, [60, 65, 69]], [43, [59, 62, 67]], [48, [60, 64, 67]], [41, [60, 65, 69]], [43, [59, 62, 67]], [48, [60, 64, 67]]];
// giai điệu [cao độ MIDI, số phách]; 0 = nghỉ. Hai đoạn A và B (B cao hơn rồi về chủ âm)
const MEL = [
  [[76, 2], [79, 1], [81, 2], [79, 1], [77, 1.5], [76, 0.5], [74, 1], [74, 3], [72, 1], [76, 1], [79, 1], [81, 2], [77, 1], [79, 1.5], [77, 0.5], [74, 1], [72, 3]],
  [[79, 2], [84, 1], [83, 2], [81, 1], [81, 1.5], [79, 0.5], [77, 1], [79, 2], [74, 1], [76, 1], [79, 1], [84, 1], [81, 2], [77, 1], [74, 1.5], [77, 0.5], [79, 1], [72, 3]],
];

export function createMusic(out) {
  const b = getBus(), c = b.ctx; let timer = 0, nextT = 0, bar = 0, level = 0;
  const lay = c.createGain(); lay.gain.value = 0; lay.connect(out); lay.connect(b.rev);
  function note(type, f, t, dur, vol, att, lp, vib) {
    const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(); o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = lp;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setTargetAtTime(0, t + Math.max(att, dur - 0.12), 0.09);
    if (vib) { const l = c.createOscillator(), d = c.createGain(); l.frequency.value = 5.4; d.gain.value = f * 0.006; l.connect(d); d.connect(o.frequency); l.start(t + 0.2); l.stop(t + dur + 0.6); }
    o.connect(fl); fl.connect(g); g.connect(lay); o.start(t); o.stop(t + dur + 0.7);
  }
  function schedBar(t) {
    const k = bar % 16, [root, ch] = BARS[k % 8], pass = Math.floor(k / 8);
    note('triangle', hz(root), t, BEAT * 0.9, 0.34, 0.01, 500);                                          // bass gảy phách 1
    [1, 2].forEach((i) => ch.forEach((m) => { [-0.06, 0.06].forEach((dt) => note('sawtooth', hz(m) * (1 + dt * 0.1), t + i * BEAT, BEAT * 0.55, 0.045, 0.03, 1900)); }));   // hợp âm đệm phách 2, 3
    ch.forEach((m) => note('sawtooth', hz(m - 12) * 1.003, t, BEAT * 3, 0.022, 0.5, 1100));              // nền dây kéo dài cả ô nhịp
    const acc = []; let cum = 0;                                                                    // các nốt giai điệu rơi vào ô nhịp này
    for (const [m, d] of MEL[pass]) { const bi = Math.floor(cum / 3); if (bi === k % 8) acc.push([m, d, cum - bi * 3]); cum += d; }
    acc.forEach(([m, d, off]) => { if (m) { note('sawtooth', hz(m), t + off * BEAT, d * BEAT, 0.07, 0.08, 2600, true); note('triangle', hz(m), t + off * BEAT, d * BEAT, 0.05, 0.08, 3200); } });
    bar++;
  }
  function tick() { while (nextT < c.currentTime + 1.6) { schedBar(nextT); nextT += BEAT * 3; } }
  return {
    setLevel(v) {
      level = v; lay.gain.setTargetAtTime(v, c.currentTime, 1.2);
      if (v > 0.01 && !timer) { nextT = c.currentTime + 0.3; timer = setInterval(tick, 300); tick(); }
      else if (v <= 0.01 && timer) { clearInterval(timer); timer = 0; }
    },
    level: () => level, node: lay,
  };
}
