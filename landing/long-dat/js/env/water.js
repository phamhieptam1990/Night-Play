// Hồ ngầm xanh ngọc: mặt nước gợn (nhìn từ trên thấy bóng hang soi ngược, từ dưới thấy trần nước lấp loáng), bọt khí.
import { WL, W0, ZB } from './shape.js';
import { rng } from './util.js';

// bọt khí: vòng tròn mảnh có đốm sáng
function dot(THREE) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d');
  x.strokeStyle = '#fff';
  x.lineWidth = 3;
  x.beginPath();
  x.arc(16, 16, 12, 0, 6.3);
  x.stroke();
  x.fillStyle = '#fff';
  x.beginPath();
  x.arc(12, 11, 3, 0, 6.3);
  x.fill();
  return new THREE.CanvasTexture(c);
}
export function createWater(THREE, scene, quality, mirrorSrc) {
  const U = { uT: { value: 0 }, uBelow: { value: 0 }, uLamp: { value: new THREE.Vector3(0, WL, -3) } };
  const surf = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 24, 1, 1).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vW; uniform float uT, uBelow; uniform vec3 uLamp;
        float h(vec2 p){ return sin(p.x * 2.1 + uT * .9 + sin(p.y * 1.3 + uT * .5)) + sin(p.y * 2.7 - uT * 1.1 + sin(p.x * 1.7)) * .7; }
        void main(){
          float a = h(vW.xz * 1.3), b = h(vW.xz * 3.1 + 4.);
          float ridge = pow(1. - abs(a) * .55, 4.) * .7 + pow(1. - abs(b) * .55, 6.) * .45;
          float spot = exp(-dot(vW.xz - uLamp.xz, vW.xz - uLamp.xz) * .11);
          vec3 v = normalize(cameraPosition - vW);
          float fr = pow(1. - clamp(abs(v.y), 0., 1.), 3.);
          vec3 c = mix(vec3(.004, .07, .075), vec3(.03, .26, .25), spot);
          c += vec3(.35, .95, .85) * ridge * (.05 + spot * .5) + vec3(.02, .12, .12) * fr;
          float al = mix(.42 + fr * .22, .62, uBelow);
          if (uBelow > .5) c = mix(vec3(.01, .16, .17), vec3(.28, .8, .7), ridge * (.25 + spot));
          gl_FragColor = vec4(c, al);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    })
  );
  surf.position.set(0, WL, -1);
  surf.renderOrder = 3;
  scene.add(surf);
  // bóng soi: bản sao lật gương của vách và nhũ phía trên mặt nước (dùng chung hình và chất liệu)
  const mirror = new THREE.Group();
  mirror.scale.y = -1;
  mirror.position.y = 2 * WL;
  for (const src of mirrorSrc) {
    if (src.userData.band[0] > WL + 9 || src.userData.band[1] < WL) continue;
    const m = src.isInstancedMesh ? new THREE.InstancedMesh(src.geometry, src.material, src.count) : new THREE.Mesh(src.geometry, src.material);
    if (src.isInstancedMesh) m.instanceMatrix = src.instanceMatrix;
    m.frustumCulled = false;
    mirror.add(m);
  }
  scene.add(mirror);
  const r = rng(9), N = quality.mobile ? 45 : 100, pos = new Float32Array(N * 3), sp = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos.set([r(-W0 * 1.3, W0 * 1.3), r(WL - 16, WL), r(ZB + 1, -1)], i * 3);
    sp[i] = r(0.3, 1.1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const bubbles = new THREE.Points(
    g,
    new THREE.PointsMaterial({ map: dot(THREE), color: 0x8fe8dd, size: 0.11, transparent: true, opacity: 0.6, depthWrite: false })
  );
  bubbles.frustumCulled = false;
  scene.add(bubbles);
  return {
    mirror,
    update(dt, camY, lamp, still) {
      const near = camY < WL + 12 && camY > WL - 20;
      surf.visible = near;
      bubbles.visible = camY < WL + 1 && camY > WL - 13.5;
      mirror.visible = near && camY > WL;
      U.uBelow.value = camY < WL ? 1 : 0;
      U.uLamp.value.copy(lamp);
      U.uT.value += dt * (still ? 0.15 : 1);
      if (!bubbles.visible || still) return;
      for (let i = 0; i < N; i++) {
        let y = pos[i * 3 + 1] + dt * sp[i] * 0.6;
        if (y > WL) y = WL - 16;
        pos[i * 3 + 1] = y;
      }
      g.attributes.position.needsUpdate = true;
    }
  };
}
