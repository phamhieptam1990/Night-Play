// Phần riêng của bầu trời khi quay phim: máy quay là một con chim bay cùng. Máy luôn nhìn về -z; khi cú máy lượn quanh con vật thì xoay CẢ THẾ GIỚI
// (đất dạng quạt, mây, mặt trời) cùng con vật, nên hướng nào cũng có cảnh. Đất trôi ngược chiều bay, cả đàn nghiêng khi lượn, mây mỏng lướt qua.
import * as THREE from '../../../kham-pha/engine/lib/three.module.min.js';
import { S } from '../../../kham-pha/engine/js/kp-state.js';
import { createWisps } from './bt-cine-wisps.js';
import { createGarden } from './bt-cine-garden.js';
import { createWade } from './bt-cine-wade.js';

const UP = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), V = new THREE.Vector3(), HEADING = -1.45;   // hướng bay so với mặt trời: cú máy ngang thấy viền nắng

export function createWorld({ scene, subjectRef }) {
  const { camera } = scene.R, env = scene.env, wisps = createWisps(scene.R.scene, camera), garden = createGarden(scene.R.scene);
  const wade = createWade(scene.R.scene);
  let set = null;   // 'day' = vườn hoa, 'night' = đêm sương, null = cảnh đất/biển/núi chung
  let prev = null, plan = null, sub = null, psi = 0, clock = 0;
  // đặt trời, đất, mây theo độ cao + hướng của cảnh phim
  function face(a) { psi = a; env.drift(0, 0, psi); scene.look.setHeading(psi); }
  return {
    subject(info) { sub = info; return { boost: 1, base: 0 }; },
    remember() { prev = { h: scene.height, night: scene.night, x: env.pos.x, z: env.pos.z }; },
    reset() { sub = null; plan = null; },
    enter(p) {
      plan = p; clock = 0;
      scene.film(true);
      if (scene.night !== p.night) scene.setNight(p.night);
      scene.snap(p.depth);
      env.pos.x = prev?.x || 0; env.pos.z = prev?.z || 0;   // chuyển loài: trả chỗ cũ trước (loài biển đã dời ra khơi)
      env.film({ sea: p.sea, alt: p.ground, meadow: p.meadow });
      face(HEADING);
      wisps.show(false);
      set = p.meadow ? 'day' : p.model && p.night && !p.sea && p.depth <= 150 ? 'night' : null;
      env.hideGround(false);
      scene.look.uniforms.uBtMoon.value = set === 'night' ? 0 : 1;   // đêm sương có trăng riêng luôn trong khung
      if (set) garden.show(set, scene.R.quality.mobile); else garden.hide();
      if (p.stand) wade.show(); else wade.hide();
    },
    async floorReady() {},
    ready() { if (!plan.model) env.hideGround(true);   // phim ảnh phủ kín: khỏi vẽ đất, cây, mây phía dưới
      wisps.show(!!subjectRef() && !set && !plan.stand, plan.night, plan.depth > 150); },
    glow: (p) => (p.night ? 0.12 : 0),
    camera(dist, _plan, frameDt) {
      const root = subjectRef(); if (!root || !plan) return;
      const dt = Math.min(0.05, frameDt);   // cùng dt với con vật, không thì nền và con vật lệch nhau từng khung
      const still = !!S.reduceMotion; clock += still ? 0 : dt;
      if (plan.stand) { env.hideGround(true); wade.frame(still ? 0 : dt, root, camera, dist, plan.stand, clock); return; }
      // cả đàn lượn: chim lượn nghiêng rõ và lâu, chim vỗ nghiêng nhẹ
      const c = (clock + 6) % 14, u = c < 6 ? Math.sin((c / 6) * Math.PI) : 0, dir = Math.floor((clock + 6) / 14) % 2 ? 1 : -1;
      const bank = u * u * (plan.glide ? 0.3 : 0.12) * dir;
      // hướng máy đang nhìn → dồn hết vào "hướng của thế giới"
      camera.getWorldDirection(V);
      const b = Math.atan2(-V.x, -V.z);
      Q.setFromAxisAngle(UP, -b);
      camera.position.sub(root.position).applyQuaternion(Q).add(root.position); camera.quaternion.premultiply(Q);
      face(psi + b);
      root.rotation.order = 'YXZ'; root.rotation.y = Math.PI / 2 + HEADING - psi; root.rotation.x = bank;
      // đất và mây trôi ngược chiều bay (chiều bay cố định trong thế giới)
      const v = (scene.look.params.speed || 8) * (still ? 0.04 : plan.glide ? 0.7 : 1);
      env.drift(-Math.sin(HEADING) * v * dt, -Math.cos(HEADING) * v * dt, psi);
      camera.rotateZ(-bank * 0.45);
      // "bay song song rồi vượt lên": con vật trôi nhẹ trong khung
      if (!still) { camera.translateX(Math.sin(clock * 0.37) * sub.len * 0.03); camera.translateY(Math.sin(clock * 0.61) * sub.len * 0.025); }
      camera.translateZ(dist * 0.1);   // chừa chỗ cho sải cánh lúc vỗ hết cỡ
      camera.far = 1600; camera.updateProjectionMatrix();
      wisps.update(still ? 0 : dt, Math.max(dist, 0.4), 0.09);
      if (set) { env.hideGround(true); camera.updateMatrixWorld(); garden.update(still ? 0 : dt, root, camera, dist, -psi); }
    },
    leave() { wisps.show(false); garden.hide(); wade.hide(); env.hideGround(false); scene.look.uniforms.uBtMoon.value = 1; set = null; sub = null; plan = null; },
    restore() {
      env.film(null); env.pos.x = prev?.x || 0; env.pos.z = prev?.z || 0; env.drift(0, 0, 0); scene.look.setHeading(0);
      if (prev) { if (scene.night !== prev.night) scene.setNight(prev.night); scene.snap(prev.h); }
      scene.film(false);
    }
  };
}
