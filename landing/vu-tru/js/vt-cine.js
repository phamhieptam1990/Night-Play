// Đạo diễn: gom âm thanh, hiệu ứng 2D, chữ điện ảnh, mũ bảo hộ; chuyến bay (bước nhảy không gian + thẻ tiêu đề), mở màn, hạ cánh.
// vt-main chỉ gọi: cine.update(dt), cine.fly(goal, opts), cine.land(id), cine.intro.play(). Giảm chuyển động: mờ chuyển cảnh thay cho bay.
import { createAudio } from './vt-cine-audio.js';
import { createBodySound } from './vt-sound-body.js';
import { createPlanetMusic } from './vt-planet-music.js';
import { createFx } from './vt-cine-fx.js';
import { createTitle } from './vt-cine-title.js';
import { createHelmet } from './vt-cine-helmet.js';
import { createIntro, introSeen } from './vt-cine-intro.js';
import { createLanding } from './vt-cine-land.js';
import { registerCloud } from './vt-cine-cloud.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export { introSeen };

export function createCine(ctx) {
  const host = document.body, audio = createAudio(), pmusic = createPlanetMusic(), fx = createFx(host), title = createTitle(host), helmet = createHelmet(host, title);
  ctx.post.setBloom(0.3); // bloom tinh tế: không để quầng Mặt Trời nhoè lên mép hành tinh
  const cine = { audio, fx, title, helmet, ctx }; const anims = new Set();
  // tween đơn giản theo dt (đồng bộ với đồng hồ khung hình): anim(dur, fn(k 0..1), ease) -> Promise
  cine.anim = (dur, fn, ease = (k) => k) => new Promise((res) => { const a = { t: 0, dur: Math.max(0.01, dur), fn, ease, res }; anims.add(a); });
  cine.sleep = sleep;
  cine.intro = createIntro(ctx, cine); cine.land = createLanding(ctx, cine);
  registerCloud(ctx.scenes, ctx.post, ctx.canvas);
  cine.update = (dt) => {
    for (const a of anims) { a.t += dt; const k = Math.min(1, a.t / a.dur); a.fn(a.ease(k)); if (k >= 1) { anims.delete(a); a.res(); } }
    fx.update(dt); cine.intro.update(dt); cine.land.update(dt);
  };
  // âm thanh nền theo cảnh (drone điện ảnh + nhạc theo hành tinh; lời kể đọc thì cả hai hạ xuống)
  { const d = audio.duck; audio.duck = (f, src) => { pmusic.duck(d(f, src)); }; }
  const bsound = createBodySound(audio); cine.sound = { body: bsound };
  { const b = audio.bed; audio.bed = (x) => { bsound.level(x === 'atmo' ? 0.35 : 1); b(x); }; } // hạ cánh vào khí quyển: nền hồ sơ nhỏ lại, không chồng
  const BED = { system: 'system', body: 'body', pano: 'atmo', earth: 'system', country: 'system', intro: 'space' };
  addEventListener('vt:scene', (e) => { const s = e.detail && e.detail.scene; if (cine.intro.running && s !== 'intro') return; audio.bed(BED[s] || 'system'); if (s === 'body' && e.detail.id) bsound.play(e.detail.id); else bsound.stop(); if (s !== 'pano') { audio.wind(0); } });

  // chuyến bay: far = chặng xa (bước nhảy không gian). goal: đích của rig.to. Trả Promise khi đã tới + xong thẻ tiêu đề.
  cine.fly = async function fly(goal, o = {}) {
    const { rig, sys, THREE } = ctx, motion = ctx.motion();
    document.body.classList.add('vt-cine-on'); fx.letter(true);
    if (!motion) { // giảm chuyển động: mờ đi, đổi cảnh, mờ lại, tiêu đề tĩnh ngắn
      ctx.fade(true); await sleep(380); rig.set({ ...goal, target: sys.worldPos(o.id, new THREE.Vector3()) }); rig.follow = goal.follow; ctx.fade(false);
      await title.card(o.id, 1400, true); fx.letter(false); document.body.classList.remove('vt-cine-on'); return;
    }
    audio.riser(o.far ? 2.8 : 1.8, o.far ? 0.4 : 0.22); audio.pad(0.9);
    if (o.far) {
      const s0 = rig.s; await Promise.all([rig.to({ fov: 78, r: s0.r * 0.72, pitch: s0.pitch - 0.08, roll: 0.05 }, 1.0, 'in'), cine.anim(1.0, (k) => { fx.warp = k; rig.shake = 1 + 7 * k; }, (k) => k * k)]);
      fx.flash(1); audio.boom(0.55);
      rig.set({ yaw: goal.yaw + 0.6, pitch: goal.pitch + 0.12, r: goal.r * 8, fov: 92, fx: goal.fx, fy: goal.fy, roll: 0.03, target: sys.worldPos(o.id, new THREE.Vector3()) }); rig.follow = goal.follow;
      await Promise.all([rig.to(goal, 1.9, 'out'), cine.anim(1.9, (k) => { fx.warp = 1 - k; rig.shake = 8 - 7 * k; }, (k) => 1 - Math.pow(1 - k, 2))]);
    } else {
      await Promise.all([rig.to({ ...goal, r: goal.r * 1.7, fov: 64 }, 0.9, 'in').then(() => rig.to(goal, 1.3, 'out')), cine.anim(1.9, (k) => { fx.warp = 0.35 * Math.sin(k * Math.PI); }, (k) => k)]);
    }
    fx.warp = 0; rig.shake = 1; audio.pad(0); await sleep(450); // khựng một nhịp
    audio.boom(0.5); fx.flash(0.12); await title.card(o.id, 2000);
    fx.letter(false); document.body.classList.remove('vt-cine-on');
  };
  return cine;
}
