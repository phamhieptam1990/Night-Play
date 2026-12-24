// Cá mù hang: da không sắc tố trong mờ ửng hồng (mép sáng, hơi thấu), thân uốn từ giữa về đuôi khi bơi. Áp lên mô hình một lần.
import * as THREE from '../../kham-pha/engine/lib/three.module.min.js';

export const fishTime = { value: 0 };

export function dressFish(model) {
  if (model.dressed) return;
  model.dressed = true;
  const h = model.holder;
  h.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(h.matrixWorld).invert();
  h.traverse((o) => {
    if (!o.isMesh) return;
    // trục thân (đuôi → đầu, +x của holder) và trục ngang (+z) đổi sang toạ độ hình học
    const rel = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), back = rel.clone().invert();
    const axis = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix3(new THREE.Matrix3().setFromMatrix4(back));
    const len = axis(1, 0, 0), side = axis(0, 0, 1), unit = side.length();
    len.normalize();
    side.normalize();
    o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox, c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    const half = Math.abs(s.x * len.x) / 2 + Math.abs(s.y * len.y) / 2 + Math.abs(s.z * len.z) / 2;
    for (const m of [].concat(o.material)) {
      m.color?.setRGB(0.62, 0.44, 0.42);
      m.roughness = 0.32;
      m.metalness = 0;
      m.transparent = true;
      m.depthWrite = true;
      m.side = THREE.FrontSide;
      m.emissive?.setRGB(0.05, 0.012, 0.012);
      m.emissiveMap = null;
      m.emissiveIntensity = 1;
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { uFish: fishTime, uLen: { value: len }, uSide: { value: side }, uMid: { value: c.dot(len) }, uHalf: { value: half }, uAmp: { value: unit * 0.07 } });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uFish, uMid, uHalf, uAmp; uniform vec3 uLen, uSide;')
          .replace('#include <begin_vertex>', `#include <begin_vertex>
  float fs = (dot(position, uLen) - uMid) / uHalf;          // -1 đuôi … 1 đầu
  float fw = pow(clamp((.45 - fs) / 1.45, 0., 1.), 1.5);
  transformed += uSide * sin(uFish * 4. + fs * 2.6) * fw * uAmp;`);
        sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
  float rim = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 1.6);
  gl_FragColor.rgb += vec3(.34, .12, .11) * rim;            // ánh xuyên qua mép thân
  gl_FragColor.a = mix(.8, .98, rim);`);
      };
      m.needsUpdate = true;
    }
  });
}
