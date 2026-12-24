// "Ngọn đèn trong bóng tối": đèn đội đầu gắn theo máy quay (quét qua vách rồi mới dừng trên chủ thể), bụi bay trong luồng sáng,
// giọt nước rơi (có tiếng vọng), hai mỏm đá ở khe hẹp để máy quay len qua.
import { S } from '../../../kham-pha/engine/js/kp-state.js';
import { getCtx } from '../ld-audio.js';
import { floorAt } from './ld-cine-set.js';
import { sm, rng, noise } from '../env/util.js';

const SWEEP = 3.4;

export function createLamp(THREE, scene, camera, quality, assets) {
  const lamp = new THREE.SpotLight(0xffe2b4, 3, 0, 0.3, 0.75, 0), hemi = new THREE.HemisphereLight(0x8a7a70, 0x140c06, 0.22);
  const bounce = new THREE.PointLight(0xffb070, 4, 9, 1.4);
  scene.add(lamp, lamp.target, hemi, bounce);
  const r = rng(91), N = quality.mobile ? 320 : 700, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos.set([r(-6, 6), r(-1, 6), r(-6, 9)], i * 3); seed[i] = r(); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const U = { uT: { value: 0 }, uDir: { value: new THREE.Vector3(0, 0, -1) }, uAng: { value: 0.98 }, uPx: { value: 1 } };
  const dust = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aSeed; uniform float uT, uAng, uPx; uniform vec3 uDir; varying float vA;
      void main(){
        vec3 p = position;
        p.x += sin(uT * .13 + aSeed * 40.) * .6; p.y = mod(p.y - uT * (.04 + aSeed * .07) + 1., 7.) - 1.; p.z += sin(uT * .1 + aSeed * 90.) * .5;
        vec3 d = p - cameraPosition;
        vA = smoothstep(uAng - .02, uAng + .012, dot(normalize(d), uDir)) * (.2 + .8 * aSeed) * smoothstep(.8, 2.4, length(d));
        vec4 v = viewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * v;
        gl_PointSize = min(9., uPx * (1.4 + aSeed * aSeed * 3.4) * 8. / max(1., -v.z));
      }`,
    fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .84, .6) * smoothstep(.5, .06, d) * vA * .6, 1.); }'
  }));
  dust.frustumCulled = false;
  scene.add(dust);
  // giọt nước: hạt sáng rơi, chạm nền thì loang vòng
  const dropGeo = new THREE.SphereGeometry(0.018, 6, 6), ringGeo = new THREE.RingGeometry(0.85, 1, 24).rotateX(-Math.PI / 2);
  const drops = [0, 1, 2].map((i) => {
    const mat = () => new THREE.MeshBasicMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const d = new THREE.Mesh(dropGeo, mat()), ring = new THREE.Mesh(ringGeo, mat());
    d.scale.y = 2.4;
    scene.add(d, ring);
    return { d, ring, t: -1 - i * 1.7, x: 0, z: 0 };
  });
  // hai mỏm đá hai bên khe
  const src = assets?.rocks?.[0];
  const jawMat = new THREE.MeshStandardMaterial({ map: src?.map || null, color: 0x2e241c, roughness: 1 });
  const jawGeo = src?.geo || new THREE.IcosahedronGeometry(0.6, 2);
  const jaws = [-1, 1].map((side) => { const m = new THREE.Mesh(jawGeo, jawMat); m.visible = false; m.userData.side = side; m.frustumCulled = false; scene.add(m); return m; });
  const dir = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), aim = new THREE.Vector3(), v = new THREE.Vector3();
  let time = 0, sound = () => false;

  // tiếng giọt nước vọng trong hang (tổng hợp, không cần tệp): một nốt tụt nhanh qua vòng lặp trễ
  function plink(pitch) {
    if (!sound() || S.sound === false) return;
    const c = getCtx();
    if (!c || c.state !== 'running') return;
    const o = c.createOscillator(), g = c.createGain(), delay = c.createDelay(1), back = c.createGain(), t = c.currentTime;
    o.frequency.setValueAtTime(pitch, t);
    o.frequency.exponentialRampToValueAtTime(pitch * 1.8, t + 0.07);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    delay.delayTime.value = 0.23;
    back.gain.value = 0.42;
    o.connect(g); g.connect(c.destination); g.connect(delay); delay.connect(back); back.connect(delay); back.connect(c.destination);
    o.start(t); o.stop(t + 0.15);
    setTimeout(() => { back.disconnect(); delay.disconnect(); g.disconnect(); }, 1800);
  }
  return {
    set sound(f) { sound = f; },
    reset() { time = 0; drops.forEach((p, i) => { p.t = -1 - i * 1.7; p.d.material.opacity = p.ring.material.opacity = 0; }); jaws.forEach((j) => { j.visible = false; }); },
    // focus: tâm chủ thể; dist: cách máy; squeeze: 0..1 tiến độ chui khe (null = không có khe); wet: có giọt nước
    update(dt, focus, dist, { squeeze, wet, dim = 1 }) {
      const still = S.reduceMotion;
      time += dt * (still ? 0.15 : 1);
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      up.setFromMatrixColumn(camera.matrixWorld, 1);
      // quét: trái → quá sang phải → về đúng chủ thể, chúc dần xuống
      const s = still ? 1 : Math.min(1, time / SWEEP), off = s < 0.55 ? -2.4 + 3.5 * sm(0.04, 0.55, s) : 1.1 * (1 - sm(0.55, 1, s));
      const reach = dist * 0.34;
      aim.copy(focus).addScaledVector(right, off * reach).addScaledVector(up, (1 - s) * reach * 0.5 + (still ? 0 : Math.sin(time * 0.6) * 0.05));
      lamp.position.copy(camera.position).addScaledVector(right, dist * 0.09).addScaledVector(up, dist * 0.12);
      lamp.target.position.copy(aim);
      // chùm hẹp lúc quét, mở rộng khi đã thấy chủ thể để thấy cả buồng đá quanh nó
      const wide = sm(0.6, 1.3, time / SWEEP);
      lamp.angle = Math.min(1.1, Math.atan(1.5 / Math.max(2, dist)) * (1 + wide * 0.9));
      lamp.intensity = 3.2 * sm(0, 0.12, time) * dim;
      bounce.position.set(focus.x + 1.4, focus.y + 1.6, focus.z + 1.8);
      bounce.intensity = 5 * sm(0.55, 1, s) * dim;
      dir.copy(aim).sub(camera.position).normalize();
      U.uDir.value.copy(dir);
      U.uAng.value = Math.cos(Math.atan(2.1 / Math.max(2, dist)));
      U.uT.value = time;
      U.uPx.value = quality.dpr();
      drops.forEach((p, i) => {
        p.t += dt;
        const fall = 0.62;
        if (!wet || still) { p.d.material.opacity = p.ring.material.opacity = 0; return; }
        if (p.t > 4.6 + i) { p.t = 0; p.x = focus.x + (noise(time, i) - 0.5) * 5; p.z = focus.z + (noise(i, time) - 0.6) * 4; plink(700 + 260 * noise(time * 3, i)); }
        const k = p.t / fall, g = floorAt(p.x, p.z);
        p.d.position.set(p.x, g + 5 * Math.max(0, 1 - k * k), p.z);
        p.d.material.opacity = p.t > 0 && k < 1 ? 0.4 : 0;
        const q = (p.t - fall) / 0.9;
        p.ring.position.set(p.x, g + 0.02, p.z);
        p.ring.scale.setScalar(0.05 + Math.max(0, q) * 0.55);
        p.ring.material.opacity = q > 0 && q < 1 ? 0.45 * (1 - q) : 0;
      });
      for (const j of jaws) {
        const on = squeeze != null && squeeze < 0.92 && !still;
        j.visible = on;
        if (!on) continue;
        const near = dist * 0.3, halfW = near * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect, size = Math.max(halfW * 1.5, near * 0.2);
        v.copy(focus).sub(camera.position).normalize();
        j.position.copy(camera.position).addScaledVector(v, near).addScaledVector(right, j.userData.side * (halfW * (0.95 + squeeze * 1.3) + size * 0.3))
          .addScaledVector(up, -size * 0.55);
        j.scale.set(size * 0.8, size * 1.7, size * 0.6);
        j.rotation.set(0, j.userData.side * 1.3, j.userData.side * -0.12);
      }
      return { aim, sweep: s };
    },
    dispose() {
      scene.remove(lamp, lamp.target, hemi, bounce, dust, ...jaws, ...drops.flatMap((p) => [p.d, p.ring]));
      drops.forEach((p) => { p.d.material.dispose(); p.ring.material.dispose(); });
      [geo, dropGeo, ringGeo].forEach((g) => g.dispose());
      if (!src) jawGeo.dispose();
      dust.material.dispose(); jawMat.dispose();
    }
  };
}
