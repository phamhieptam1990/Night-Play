// Web Audio dùng chung: iOS bỏ qua audio.volume nên mọi âm lượng đi qua GainNode. route(el, g0) nối thẻ <audio> vào GainNode, trả hàm đặt âm lượng 0..1.
let ctx = null;
export function getCtx() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (C)
      try {
        ctx = new C();
      } catch (e) {
        ctx = null;
      }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
export function route(el, g0 = 1) {
  const c = getCtx();
  if (!c) {
    el.volume = Math.min(1, g0);
    return (v) => {
      el.volume = Math.min(1, v);
    };
  }
  try {
    const g = c.createGain();
    g.gain.value = g0;
    c.createMediaElementSource(el).connect(g);
    g.connect(c.destination);
    return (v) => {
      g.gain.setTargetAtTime(Math.max(0, v), c.currentTime, 0.15);
    };
  } catch (e) {
    el.volume = Math.min(1, g0);
    return (v) => {
      el.volume = Math.min(1, v);
    };
  }
}
