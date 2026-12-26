// Uốn thân bơi cho mô hình KHÔNG có clip (kỳ giông mù, tiktaalik): sóng ngang chạy từ đầu xuống đuôi bằng shader đỉnh, đầu gần như yên.
// Thay cho kiểu xoay cứng cả thân. Gắn một lần lên mô hình của makeModel (mũi +x, cạnh dài nhất = 1); model.update(dt) đẩy pha sóng.
import * as THREE from '../lib/three.module.min.js';

// amp = biên độ ở chót đuôi (phần chiều dài thân), hz = số nhịp/giây, waves = số bước sóng trên thân
export function addSwimWave(model, { amp = 0.08, hz = 0.7, waves = 0.9 } = {}) {
  if (model.animated || model.swim) return;
  const holder = model.holder, v = new THREE.Vector3(), parts = [];
  model.swim = { value: Math.random() * 6.28 };
  holder.updateMatrixWorld(true);
  const inv = holder.matrixWorld.clone().invert();
  let head = -1e9, tail = 1e9;
  holder.traverse((o) => {
    if (!o.isMesh) return;
    o.skeleton?.update();
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), n = o.geometry.attributes.position.count, xs = new Float32Array(n);
    for (let i = 0; i < n; i++) { xs[i] = o.getVertexPosition(i, v).applyMatrix4(m).x; head = Math.max(head, xs[i]); tail = Math.min(tail, xs[i]); }
    parts.push({ mesh: o, m, xs });
  });
  const len = Math.max(head - tail, 1e-6);
  for (const { mesh, m, xs } of parts) {
    // hướng "sang bên" của thân (trục z của holder) viết trong hệ của lưới, dài đúng 1 đơn vị holder
    const side = new THREE.Vector3(0, 0, 1).applyMatrix3(new THREE.Matrix3().setFromMatrix4(m).invert()), a = new Float32Array(xs.length * 4);
    xs.forEach((x, i) => {
      const s = (head - x) / len, w = s * s * amp * len;
      a.set([side.x * w, side.y * w, side.z * w, s], i * 4);
    });
    mesh.geometry.setAttribute('aSwim', new THREE.BufferAttribute(a, 4));
    for (const mat of [].concat(mesh.material)) {
      if (mat.userData.kpSwim) continue;
      mat.userData.kpSwim = true;
      const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey.bind(mat);
      mat.onBeforeCompile = (sh, r) => {
        prev.call(mat, sh, r);
        sh.uniforms.uSwimT = model.swim; sh.uniforms.uSwimK = { value: waves * Math.PI * 2 };
        sh.vertexShader = 'attribute vec4 aSwim; uniform float uSwimT, uSwimK;\n'
          + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += aSwim.xyz * sin(uSwimT - aSwim.w * uSwimK);');
      };
      mat.customProgramCacheKey = () => key() + '|kp-swim';
      mat.needsUpdate = true;
    }
  }
  model.update = (dt) => { model.swim.value = (model.swim.value + dt * hz * Math.PI * 2) % (Math.PI * 2); };
}
