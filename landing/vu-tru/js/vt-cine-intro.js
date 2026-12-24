// Mở màn 30 giây (kịch bản docs/PLAN §10.11): đen + thở/radio -> Trái Đất ngược sáng, Mặt Trời ló -> lùi xa, Mặt Trăng lướt tiền cảnh -> toàn cảnh Hệ + Ngân Hà -> khựng, tiêu đề + tiếng đập.
// Máy quay được lái từng khung theo đồng hồ mở màn (không dùng tween) để bỏ qua/vào giữa chừng đều đúng. Chạm để bỏ qua.
const KEY = 'vt-intro-seen';
const sm = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const eIn = (k) => k * k * k, eOut = (k) => 1 - Math.pow(1 - k, 3);
export const introSeen = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return true; } };
export const DUR = 30;

export function createIntro(ctx, cine) {
  const { rig, sys, post } = ctx; const T = cine.title, A = cine.audio, F = cine.fx;
  let clock = 0, run = false, fired = {}, skipOn = null; const tgt = new ctx.THREE.Vector3(), eo = new ctx.THREE.Vector3(), em = new ctx.THREE.Vector3();
  const sunP = new ctx.THREE.Vector3(); const earthLink = () => { sys.worldPos('trai-dat', eo); return Math.atan2(eo.x, eo.z); };

  function frame(t) {
    const w = sm(15, 24.5, t), k1 = sm(3, 10, t), k2 = eIn(sm(10, 18, t)); // k2: lùi gia tốc
    const end = ctx.director.firstPose(), r0 = ctx.portrait() ? 5.6 : 3.7;
    const rEarth = lerp(r0, 3.3 * (ctx.portrait() ? 1.5 : 1), k1) * Math.pow(70 / (3.3 * (ctx.portrait() ? 1.5 : 1)), k2); // ~3.7 -> 70 lúc 18s
    const r = lerp(rEarth, end.r, eOut(sm(18, 25, t)));
    sys.worldPos('trai-dat', eo); const link = earthLink();
    const offYaw = lerp(1.05, 0.16, sm(5, 17, t)) + lerp(0, 0.32, w); // đầu phim: lệch ~35° khỏi trục Mặt Trời -> lưỡi liềm sáng
    const endYaw = link + offYaw + Math.atan2(Math.sin(end.yaw - link - offYaw), Math.cos(end.yaw - link - offYaw)); // đi đường quay ngắn nhất
    const totalYaw = lerp(link + offYaw, endYaw, w);
    const r1 = lerp(r0, 3.3 * (ctx.portrait() ? 1.5 : 1), k1), pitch = Math.asin(Math.min(0.99, 1 / r1)) * lerp(0.7, 1.1, sm(3, 11, t)) + lerp(0, 0.34, sm(11, 24, t)); // Mặt Trời ló dần khỏi đường cong
    const fov = lerp(40, end.fov, sm(10, 25, t));
    tgt.copy(eo).lerp(end.target, w);
    Object.assign(rig.s, { r, pitch: lerp(pitch, end.pitch, w), fov, roll: lerp(lerp(0.02, 0, sm(3, 12, t)), end.roll, w), fx: end.fx * w,
      fy: lerp(ctx.portrait() ? -0.22 : -0.42, end.fy, w), yaw: totalYaw - (rig.link ? rig.link() : 0) });
    sys.setMagnify(1 + (end.mag - 1) * w, true); ctx.sunDisc(t < 15.5 ? 0.3 : lerp(1, end.disc, w));
    rig.target.copy(tgt); rig.follow = null; rig.shake = lerp(2.2, 1, sm(0, 8, t)) + 5 * sm(10, 12.5, t) * (1 - sm(12.5, 17, t)); rig.drift = { yaw: 0, pitch: 0, r: 0 };
    // Mặt Trăng ghim trong không gian: lướt qua tiền cảnh khi máy lùi xa
    const moon = sys.byId['mat-trang'], phi = link + lerp(0.7, -0.7, sm(7, 17, t)), eAng = sys.byId['trai-dat'].angle; moon.angle = phi - Math.PI / 2 - eAng;
    post.setFade(sm(2.2, 4.2, t));
    // loá vàng bình minh: chiếu vị trí Mặt Trời lên màn hình (kẹp vào rìa nếu ra ngoài khung)
    const sp = sunP.set(0, 0, 0).project(ctx.camera), a = sm(2.4, 5, t) * (1 - sm(8, 14, t)), behind = sp.z > 1 ? 0 : 1;
    F.glow(behind ? { x: Math.max(-0.05, Math.min(1.05, sp.x / 2 + 0.5)), y: Math.max(0.05, Math.min(0.95, 0.5 - sp.y / 2)), a } : null);
  }
  function cues(t) {
    sys.reveal(sm(15.5, 20, t));
    const once = (k, at, fn) => { if (!fired[k] && t >= at) { fired[k] = 1; fn(); } };
    once('b', 0, () => { A.bed('space'); A.breath(1); A.radio(true); A.beep(); T.setHint('skip'); });
    once('hint', 6, () => T.setHint(null));
    once('pad', 3, () => { A.breath(0.5); A.pad(0.25); });
    once('b2', 6.5, () => { A.breath(0); A.radio(false); });
    once('rise', 10, () => { A.riser(7, 0.4); A.pad(0.75); });
    once('peak', 18, () => { A.pad(1); A.bed('system'); });
    once('orb', 15.5, () => { sys.setOrbits(true); sys.setBeltVisible(true); post.grade('system'); });
    once('sil', 25, () => { A.pad(0); A.bed('space'); });
    once('boom', 26, () => { A.boom(1); F.flash(0.18); T.hero(3600); });
    once('end', 29.4, () => finish(false));
  }
  function play(opt = {}) {
    if (run) return; run = true; fired = {}; clock = 0;
    try { if (!opt.replay) localStorage.setItem(KEY, '1'); } catch (e) { /* riêng tư */ }
    ctx.director.plan(); ctx.enterIntro(); ctx.sunDisc(0.3); sys.showOnly(null); sys.reveal(0); document.body.classList.add('vt-cine-on'); F.letter(false); post.setFade(0);
    if (!ctx.motion()) { reduced(); return; }
    ctx.setBusy(true); skipOn = () => finish(true); ctx.canvas.addEventListener('pointerdown', skipOn, { once: true });
    addEventListener('keydown', onKey);
  }
  const onKey = (e) => { if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') finish(true); };
  async function reduced() { // giảm chuyển động: mờ dần vào Hệ + tiêu đề tĩnh, không bay
    ctx.setBusy(true); ctx.toSystemSnap(); post.setFade(0); await new Promise((r) => setTimeout(r, 150)); post.setFade(1); T.hero(2600); await new Promise((r) => setTimeout(r, 2600)); finish(false);
  }
  function finish(skipped) {
    if (!run) return; run = false; ctx.canvas.removeEventListener('pointerdown', skipOn); removeEventListener('keydown', onKey); T.setHint(null);
    F.glow(null); if (skipped) { T.clear(); A.stop(); A.bed('system'); F.flash(0.35); }
    post.setFade(1); rig.shake = 1; F.letter(false); sys.setOrbits(true); sys.setBeltVisible(true); sys.showOnly(null); sys.reveal(1); ctx.sunDisc(null);
    ctx.toSystemSnap(); document.body.classList.remove('vt-cine-on'); A.bed('system'); A.pad(0); A.breath(0); A.radio(false); ctx.setBusy(false);
    if (!skipped) setTimeout(() => T.clear(), 900);
  }
  return { play, skip: () => finish(true), get running() { return run; }, update(dt) { if (!run || !ctx.motion()) return; clock += dt; frame(clock); cues(clock); }, get clock() { return clock; }, seek: (t) => { clock = t; } };
}
