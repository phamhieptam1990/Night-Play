// Gom các lớp "điện ảnh" của cảnh ngoại thất: hậu kỳ nạp lười, bóng đổ + phản chiếu trời, ống kính dài ở góc đặt sẵn, camera cầm tay nhẹ, tự hạ bậc chất lượng khi FPS thấp.
import * as THREE from 'three';
import { createEnv } from './tt-env.js';

const NEXT = { high: 'med', med: 'low', low: 'low' };
export function attachCine(app) {
  const { renderer, scene, cam, lights, tod, q, ext } = app; let post = null, env = null, slow = 0, frames = 0, acc = 0, sunV = new THREE.Vector3(), W = 1, H = 1, tier = q.tier;
  const mk = () => { env = createEnv({ renderer, scene, lights, sky: app.sky, tod, q }); if (app.pending) env.attach(app.pending); };
  if (q.tier !== 'off') import('./tt-post.js').then((m) => { post = m.createPost(renderer, q); post.resize(W, H); mk(); }).catch((e) => console.warn('hậu kỳ lỗi', e));
  const api = {
    get post() { return post; }, get tier() { return post ? post.tier : 'off'; },
    attach(group) { app.pending = group; env && env.attach(group); },
    resize(w, h, dpr) { W = Math.round(w * dpr); H = Math.round(h * dpr); post && post.resize(W, H); },
    setTier(t) { tier = t; post && post.setTier(t); },
    draw(mode, reduce, timeS) {
      if (!post || !post.active) { renderer.setRenderTarget(null); renderer.render(scene, cam); return; }
      post.setGrade(tod.cur, reduce, mode); sunV.copy(tod.cur.dir).normalize(); post.render(scene, cam, reduce ? 0 : timeS, mode === 'int' ? null : sunV);
    },
    tick(dt, timeS) {
      env && env.tick(timeS, tod.cur, !!ext.drive);
      if (q.forced || tier === 'low' || !post) return;                              // tự hạ bậc nếu trung bình 60 khung > 38 ms
      acc += dt; frames++; if (frames < 60) return; slow = acc / frames > 0.038 ? slow + 1 : 0; acc = frames = 0;
      if (slow >= 2) { slow = 0; tier = NEXT[tier]; post.setTier(tier); }
    },
    lens(want) { if (Math.abs(cam.fov - want) > 0.01) { cam.fov += (want - cam.fov) * 0.2; if (Math.abs(cam.fov - want) < 0.05) cam.fov = want; cam.updateProjectionMatrix(); return true;
      } return false; },
    handheld(timeS, amt) {                                                          // rung rất nhẹ như người cầm máy
      if (amt <= 0) return; cam.rotateY(Math.sin(timeS * 0.9) * 0.0011 * amt + Math.sin(timeS * 2.3 + 1) * 0.0005 * amt);
        cam.rotateX(Math.sin(timeS * 0.7 + 2) * 0.0009 * amt + Math.sin(timeS * 1.9) * 0.0004 * amt);
    }
  };
  return api;
}
