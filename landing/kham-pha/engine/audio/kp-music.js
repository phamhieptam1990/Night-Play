// Nhạc nền dùng chung: chọn bài (nhớ riêng người lớn / bé) hoặc tắt, chỉ tải bài đang chọn sau cú chạm đầu tiên, nối vòng chồng mờ,
// xuống sâu thì trầm và chậm hơn một chút (không u ám). Nội dung (bài, mức độ sâu) do trang đưa vào, không dính riêng biển.
// createMusic({ mixer, data: {default, kidDefault, fade, tracks:[{id,title,file,gain,end}]}, key, kid: () => bool, on: () => bool, depth: m → 0..1 })
const XFADE_PICK = 1.5;

export function createMusic({ mixer, data, key = 'kp-music', kid = () => false, on = () => true, depthK = () => 0 }) {
  const tracks = Object.fromEntries(data.tracks.map((t) => [t.id, t]));
  let saved = { off: false, adult: null, kid: null };
  try { saved = { ...saved, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch (e) { /* riêng tư */ }
  const save = () => { try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) { /* riêng tư */ } };
  const mode = () => (kid() ? 'kid' : 'adult');
  const choice = () => (saved.off ? 'off' : tracks[saved[mode()]] ? saved[mode()] : kid() ? data.kidDefault : data.default);
  let slots = null, cur = 0, gesture = false, depth = 0, filter = null, switching = 0, loops = 0;

  function make() {
    const c = mixer.ctx();
    if (c) { filter = c.createBiquadFilter(); filter.type = 'lowpass'; filter.Q.value = 0.5; filter.frequency.value = 18000; filter.connect(mixer.bus('music')); }
    slots = [0, 1].map(() => { const el = new Audio(); el.preload = 'none'; return { el, set: mixer.route(el, 'music', 0, { to: filter }), id: null }; });
    slots.forEach((s, i) => s.el.addEventListener('timeupdate', () => { if (i === cur) near(); }));
  }
  const tone = () => {
    if (!slots) return;
    const k = depth * (kid() ? 0.35 : 1);
    if (filter) filter.frequency.setTargetAtTime(18000 * Math.pow(3600 / 18000, k), mixer.ctx().currentTime, 0.8);
    const rate = Math.round((1 - 0.08 * k) * 100) / 100;
    for (const s of slots) {
      s.el.preservesPitch = s.el.webkitPreservesPitch = false;
      if (s.el.playbackRate !== rate) s.el.defaultPlaybackRate = s.el.playbackRate = rate;
    }
  };
  function start(slot, track, sec) {
    if (slot.id !== track.id) { slot.id = track.id; slot.el.src = track.file; } else slot.el.currentTime = 0;
    slot.set(0); tone();
    slot.el.play()?.then(() => slot.set(track.gain, sec)).catch(() => {});
  }
  function fadeOut(slot, sec) {
    slot.set(0, sec);
    const id = slot.id, stamp = (slot.stamp = (slot.stamp || 0) + 1);
    setTimeout(() => { if (slot.stamp === stamp && slot.id === id && slots[cur] !== slot) slot.el.pause(); }, sec * 1000 + 150);
  }
  // gần hết bài: bài mới (cùng bài) chồng lên
  function near() {
    const s = slots[cur], tr = tracks[s.id];
    if (!tr || switching > performance.now() || s.el.paused) return;
    const fade = data.fade || 4;
    if (s.el.currentTime >= tr.end - fade) swap(tr, fade, true);
  }
  function swap(track, sec, loop) {
    const old = slots[cur]; cur = 1 - cur; switching = performance.now() + sec * 1000 + 500;
    const next = slots[cur]; next.stamp = (next.stamp || 0) + 1;
    start(next, track, sec); fadeOut(old, sec);
    if (loop) loops++;
  }
  function sync() {
    const id = choice(), want = id !== 'off' && on() && !document.hidden && gesture;
    if (!want) { slots?.forEach((s) => s.el.pause()); return; }
    if (!slots) make();
    const s = slots[cur], track = tracks[id];
    if (!s.id) start(s, track, 2.5);
    else if (s.id !== id) swap(track, XFADE_PICK);
    else if (s.el.paused) { s.el.play()?.then(() => s.set(track.gain, 1)).catch(() => {}); }
    tone();
  }
  // trình duyệt chặn tự phát: bắt đầu trong chính cú chạm đầu tiên (iOS tính pointerup/touchend/click/phím)
  const EV = ['pointerup', 'touchend', 'click', 'keydown'];
  const first = () => {
    gesture = true; mixer.ctx(); sync();
    if (slots) {
      const o = slots[1 - cur];
      if (!o.id) {
        o.el.muted = true; o.el.src = slots[cur].el.src;
        o.el.play()?.then(() => { o.el.pause(); o.el.muted = false; }).catch(() => { o.el.muted = false; }); o.id = slots[cur].id;
      }
    }
    if (choice() === 'off' || (slots && !slots[cur].el.paused)) EV.forEach((e) => removeEventListener(e, first, true));
  };
  EV.forEach((e) => addEventListener(e, first, true));
  document.addEventListener('visibilitychange', sync);
  addEventListener('kp:settings', sync);
  return {
    tracks: data.tracks, choice, sync,
    pick(id) { if (id === 'off') saved.off = true; else { saved.off = false; saved[mode()] = id; } save(); gesture = true; sync(); },
    setDepth(m) { const k = depthK(m); if (Math.abs(k - depth) < 0.02) return; depth = k; tone(); },
    state: () => {
      const s = slots?.[cur];
      return { choice: choice(), gesture, id: s?.id || null,
         playing: !!s && !s.el.paused, t: s ? s.el.currentTime : 0, rate: s?.el.playbackRate, gain: s?.set.node?.gain.value,
        other: slots ? { playing: !slots[1 - cur].el.paused, gain: slots[1 - cur].set.node?.gain.value, t: slots[1 - cur].el.currentTime } : null, loops, lp: filter?.frequency.value };
    },
    seek(t) { if (slots) slots[cur].el.currentTime = t; }
  };
}
