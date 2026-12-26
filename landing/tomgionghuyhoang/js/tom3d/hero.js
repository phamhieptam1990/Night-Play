// Tôm lớn: tư thế theo chặng, bơi từ xa vào lúc mở màn, thỉnh thoảng lướt sát ống kính, bò tới ăn, trứng, lột vỏ.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { loadShrimp } from './shrimp-load.js';
import { makeRig } from './shrimp-rig.js';
import { makeEggs } from './st-eggs.js';
import { U, smooth, patch } from './shared.js';

const BOI = 3.4, XA = 17;   // giây bơi vào; độ lùi xa lúc đầu

export async function makeHero(fade, uniforms, nhip) {
  const shrimp = await loadShrimp(fade, uniforms, nhip);
  const group = new THREE.Group(), tilt = new THREE.Group();
  shrimp.root.position.set(-2.1, 9.0, 7.0);   // đưa tâm thân về gốc toạ độ
  tilt.add(shrimp.root);
  group.add(tilt);
  const rig = makeRig(shrimp);
  const eggs = makeEggs();
  tilt.add(eggs.group);
  let intro = 0, idle = 0, userYaw = 0, food = null, walk = 0;
  const offset = new THREE.Vector3(), tmp = new THREE.Vector3(), mouth = new THREE.Vector3();
  const foodGeo = new THREE.IcosahedronGeometry(0.032, 0);
  const foodMat = patch(new THREE.MeshStandardMaterial({ color: 0xc89a55, roughness: 0.8, emissive: 0x241604 }), fade, { key: 'food', rim: 0.4 });
  const pellets = new THREE.InstancedMesh(foodGeo, foodMat, 9), d = new THREE.Object3D();
  pellets.visible = false; pellets.frustumCulled = false;

  return {
    group, pellets, shrimp,
    skipIntro() { intro = 10; },
    daToi: () => intro >= BOI,
    /** đứng yên đúng tư thế (để chụp ảnh tĩnh) */
    settle() { intro = 10; idle = 0; userYaw = 0; },
    rotate(dYaw) { userYaw = Math.max(-2.6, Math.min(2.6, userYaw + dYaw)); idle = 0; },
    flick() { rig.flick(); idle = 0; },
    /** rải thức ăn quanh điểm world; tôm bò tới rồi quay lại */
    feed(at) { food = { at: at.clone(), t: 0 }; pellets.visible = true; idle = 0; },
    get turned() { return Math.min(1, Math.abs(userYaw) / 1.1); },
    /** D: khoảng cách máy quay; boi=false thì còn đứng chờ ở xa */
    update(dt, pose, D = 6, boi = true) {
      // khung chậm lẻ tẻ chỉ làm chậm một nhịp, không làm tôm nhảy một quãng
      if (boi) { intro += Math.min(dt, 1 / 30); idle += dt; }
      const t = U.uTime.value;
      // phóng to đều theo cỡ nhìn thấy (log khoảng cách), đầu êm cuối êm: chia đều theo mét thì cỡ trên màn vọt ở cuối
      const xa = D * (Math.pow((D + XA) / D, 1 - smooth(0, 1, intro / BOI)) - 1) / XA;   // 1 ở xa .. 0 tới nơi
      const k = 1 - xa;
      const far = xa * pose.introK;
      // cứ ~17 giây lướt sát ống kính một lần rồi về chỗ
      const u = (idle % 17) / 17, close = Math.pow(Math.max(0, Math.sin((u - 0.45) * Math.PI / 0.4)), 2) * (u > 0.45 && u < 0.85 ? 1 : 0) * pose.pass;
      walk = 0;
      tmp.set(0, 0, 0);
      if (food) {
        food.t += dt;
        const go = smooth(0.5, 2.2, food.t) * (1 - smooth(4.6, 6.4, food.t));
        walk = smooth(0.5, 0.9, food.t) * (1 - smooth(2.0, 2.4, food.t)) + smooth(4.6, 5, food.t) * (1 - smooth(6, 6.4, food.t));
        tmp.copy(mouth.copy(food.at).sub(pose.pos).multiplyScalar(0.55)).multiplyScalar(go);
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4, fall = Math.min(1, food.t / 1.6);
          d.position.set(food.at.x + Math.cos(a) * 0.09 * i, food.at.y + (1 - fall) * (1.4 + (i % 3) * 0.3), food.at.z + Math.sin(a) * 0.09 * i);
          d.scale.setScalar(food.t > 2.6 + i * 0.18 ? 0 : 1);
          d.updateMatrix(); pellets.setMatrixAt(i, d.matrix);
        }
        pellets.instanceMatrix.needsUpdate = true;
        if (food.t > 6.4) { food = null; pellets.visible = false; }
      }
      offset.lerp(tmp, Math.min(1, dt * 4));
      const r = rig.update(dt, { ...pose, reach: pose.reach * k + far * 0.4, walk });
      const bob = Math.sin(t * 0.9) * 0.06 * pose.alive;
      const gone = 1 - fade.value;
      group.position.copy(pose.pos).add(offset);
      group.position.x += (pose.side || 0) * gone * 3.5 + far * 3.2 + close * (pose.portrait ? 0.04 : -0.12);
      group.position.y += bob + far * 0.9 - close * 0.1;
      group.position.z += close * (pose.portrait ? 0.3 : 0.55) - far * XA - gone * 5;
      const yaw = pose.yaw + userYaw + far * 0.45 + Math.sin(t * 0.37) * 0.07 * pose.alive - close * (pose.portrait ? 0.04 : 0.08);
      group.position.x += Math.sin(yaw) * r.back * 0.5; group.position.z += Math.cos(yaw) * r.back * 0.5;
      group.rotation.y = yaw;
      tilt.rotation.x = pose.pitch + Math.sin(t * 0.9 + 1) * 0.02 * pose.alive - r.curl * 0.12 + walk * 0.05;
      tilt.rotation.z = pose.roll + Math.sin(t * 0.53) * 0.025 * pose.alive;
      group.scale.setScalar(pose.scale);
      userYaw *= 1 - Math.min(1, dt * pose.yawReturn);
      eggs.set(pose.eggs * fade.value, pose.eggAge);
      // vỏ lột: nhấc lên và tụt về sau so với thân
      const m = pose.molt;
      shrimp.shellFade.value = smooth(0, 0.25, m) * fade.value;
      for (const s of shrimp.shells) s.visible = m > 0.01;
      shrimp.shellOff.value.set(0.5 * m, 0.95 * m, -0.6 * m);
    },
    dispose() { rig.dispose(); foodGeo.dispose(); foodMat.dispose(); pellets.dispose(); },
  };
}
