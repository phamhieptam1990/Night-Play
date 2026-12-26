// Tiếng thật (tiếng con vật): phát qua đường 'sea' của bộ trộn, vào và ra dần ≥0,8 giây, không vọt; chế độ bé thì nhỏ hơn và báo trước.
// createRealSound({ mixer, kid: () => bool, announce: (id) => Promise, kidScale })
const FADE = 0.9;

export function createRealSound({ mixer, kid = () => false, announce = null, hush = null, kidScale = 0.55 }) {
  let cur = null;
  function stop(fade = FADE) {
    const c = cur; if (!c) return;
    cur = null; clearTimeout(c.timer); hush?.(); c.onEnd?.();
    if (c.el.paused) return;
    c.set(0, fade); setTimeout(() => c.el.pause(), fade * 1000 + 60);
  }
  // gọi ngay trong cử chỉ bấm (iOS). dur: cắt sau ngần ấy giây (bỏ trống = hết tệp); onEnd: khi dừng vì bất cứ lý do gì
  function play(url, { id = '', volume = 0.8, dur = 0, loop = false, onEnd = null } = {}) {
    stop(0.3);
    const el = new Audio(url), set = mixer.route(el, 'sea', 0, { duck: true }), level = volume * (kid() ? kidScale : 1);
    el.loop = loop;
    const me = (cur = { el, set, onEnd, timer: 0, fading: false, level });
    const fadeAway = () => { if (cur === me && !me.fading) { me.fading = true; set(0, FADE); } };
    el.addEventListener('timeupdate', () => { if (!el.loop && el.duration && el.duration - el.currentTime <= FADE + 0.3) fadeAway(); });
    el.addEventListener('ended', () => { if (cur === me) stop(0); });
    el.addEventListener('error', () => { if (cur === me) stop(0); });
    const go = () => {
      if (cur !== me) return;
      el.muted = false; el.currentTime = 0; set(0); set(level, FADE);
      el.play()?.catch(() => { if (cur === me) stop(0); });
      if (dur) me.timer = setTimeout(() => { fadeAway(); me.timer = setTimeout(() => { if (cur === me) stop(0); }, FADE * 1000); }, Math.max(0, dur - FADE) * 1000);
    };
    if (kid() && announce) {
      el.muted = true;   // mở khoá thẻ tiếng trong cử chỉ, phát thật sau câu báo trước
      el.play()?.then(() => { if (cur === me && el.muted) el.pause(); }, () => {});
      announce(id).then(go);
    } else go();
    return () => { if (cur === me) stop(); };
  }
  return { play, stop, playing: () => !!cur, state: () => (cur ? { paused: cur.el.paused, gain: cur.set.node?.gain.value, level: cur.level, t: cur.el.currentTime } : null) };
}
