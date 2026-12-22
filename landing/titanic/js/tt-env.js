// Ánh sáng khối cho tàu: bóng đổ mặt trời/trăng (1 bản đồ cố định bám tàu) và phản chiếu trời (PMREM sinh runtime từ vòm trời hiện tại, chỉ áp cho vật liệu mô hình tàu).
import * as THREE from 'three';

export function createEnv({ renderer, scene, lights, sky, tod, q }) {
  const size = q.shadow, sun = lights.sun; let prev = 0, envTex = null, pm = null, mats = [], sig = 0, last = -9, shadowOn = size > 0, n = 0;
  if (shadowOn) {
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    sun.castShadow = true; sun.shadow.mapSize.set(size, size); const c = sun.shadow.camera; c.left = -150; c.right = 150; c.top = 75; c.bottom = -45; c.near = 20; c.far = 900;
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.5; sun.shadow.radius = 3;
  }
  const dome = sky.dome.clone(); dome.renderOrder = 0; const es = new THREE.Scene(); es.add(dome);             // chung ShaderMaterial với vòm trời thật
  const build = () => { pm = pm || new THREE.PMREMGenerator(renderer); const t = pm.fromScene(es, 0.02, 10, 5000).texture; envTex && envTex.dispose(); envTex = t;
    mats.forEach((m) => { m.envMap = t; m.needsUpdate = false; }); };
  return {
    attach(group) {
      mats = []; const seen = new Set();
      group.traverse((o) => {
        if (!o.isMesh || !o.material) return; const m = o.material;
        if (shadowOn && m.name !== 'lights' && !m.transparent) { o.castShadow = true; o.receiveShadow = true; }
        if (m.isMeshStandardMaterial && !seen.has(m)) { seen.add(m); mats.push(m); }
      });
      last = -9; sig = 0;
    },
    tick(time, cur, drive) {
      if (shadowOn && !drive && n++ % 3 === 0) renderer.shadowMap.needsUpdate = true;
      if (!mats.length || time - last < 1.2) return; const s = cur.top.r + cur.hor.r * 2 + cur.hor.g * 3 + cur.hor.b + cur.dir.x * 0.7 + cur.dir.y * 1.3 + cur.sunVis * 2 + cur.moon * 0.01;
      const k = cur.sunVis > 0.5 ? 0.9 : cur.sunVis > 0.1 ? 0.7 : 0.3; mats.forEach((m) => { m.envMapIntensity = k; });
      if (!envTex || (Math.abs(s - sig) > 0.04 && Math.abs(s - prev) < 0.004)) { last = time; sig = s; build(); }
      prev = s;
    }
  };
}
