// Bộ trộn một chỗ cho mọi khu khám phá: 3 đường tiếng (music = nhạc nền, sea = tiếng thật/âm môi trường, voice = lời kể) → loa.
// Mọi âm lượng đi qua GainNode (iOS bỏ qua element.volume). Nhạc tự nhỏ khi có lời kể hoặc tiếng thật đang phát.
// createMixer({ key }) — key = khoá localStorage nhớ 3 thanh âm lượng.
const BUSES = ['music', 'sea', 'voice'];
const DEFAULTS = { music: 0.7, sea: 0.8, voice: 1 };
const DUCK = 0.28;   // nhạc còn lại khi đang nhường
let ctx = null;

export function getCtx() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) try { ctx = new C(); } catch (e) { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
export function createMixer({ key = 'kp-mix' } = {}) {
  const vol = { ...DEFAULTS };
  try { const s = JSON.parse(localStorage.getItem(key) || '{}'); for (const b of BUSES) if (s[b] >= 0 && s[b] <= 1) vol[b] = s[b]; } catch (e) { /* riêng tư */ }
  const talking = new Set();
  let nodes = null;
  const busLevel = (b) => vol[b] * (b === 'music' && talking.size ? DUCK : 1);
  function graph() {
    const c = getCtx(); if (!c) return null;
    if (nodes) return nodes;
    nodes = {};
    for (const b of BUSES) { nodes[b] = c.createGain(); nodes[b].gain.value = busLevel(b); }
    nodes.music.connect(c.destination); nodes.voice.connect(c.destination);
    const lim = c.createDynamicsCompressor();   // chặn đỉnh vọt của tiếng thật
    lim.threshold.value = -10; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.25;
    nodes.sea.connect(lim); lim.connect(c.destination);
    return nodes;
  }
  // nhường: hạ nhanh (0,25 s), trả lại chậm (0,9 s)
  function apply(tau) { const n = graph(); if (!n) return; for (const b of BUSES) n[b].gain.setTargetAtTime(busLevel(b), ctx.currentTime, tau); }
  function duck(who, on) {
    if (on === talking.has(who)) return;
    on ? talking.add(who) : talking.delete(who);
    apply(on ? 0.08 : 0.3);
  }
  // nối thẻ <audio> vào một đường; trả về set(v, giây) (v 0..1; giây > 0 = chuyển đều trong từng ấy giây). duck: nhạc nhỏ lại khi thẻ này đang kêu.
  function route(el, bus, g0 = 1, { duck: ducks = false, to = null } = {}) {
    if (ducks) {
      const on = () => { if (!el.muted) duck(el, true); }, off = () => duck(el, false);
      el.addEventListener('playing', on);
      for (const ev of ['pause', 'ended', 'emptied', 'error']) el.addEventListener(ev, off);
    }
    const n = graph(), fallback = (v) => { el.volume = Math.max(0, Math.min(1, v * vol[bus])); };
    if (!n) { fallback(g0); return fallback; }
    try {
      const g = ctx.createGain(); g.gain.value = g0;
      const src = ctx.createMediaElementSource(el);
      src.connect(g); g.connect(to || n[bus]);   // to: nút chèn giữa (vd bộ lọc của nhạc) trước đường tiếng
      const set = (v, sec = 0) => {
        const t = ctx.currentTime, p = g.gain;
        v = Math.max(0, v);
        if (sec > 0) { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + sec); } else p.setTargetAtTime(v, t, 0.08);
      };
      set.node = g;
      return set;
    } catch (e) { fallback(g0); return fallback; }
  }
  return {
    route, duck, ctx: getCtx,
    bus: (b) => graph()?.[b] || null,
    volume: (b) => vol[b],
    setVolume(b, v) {
      vol[b] = Math.max(0, Math.min(1, v)); apply(0.05);
      try { localStorage.setItem(key, JSON.stringify(vol)); } catch (e) { /* riêng tư */ }
    },
    state: () => ({ vol: { ...vol }, ducking: talking.size, gain: nodes && Object.fromEntries(BUSES.map((b) => [b, +nodes[b].gain.value.toFixed(3)])) })
  };
}
