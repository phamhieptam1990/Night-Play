// Chỉnh mô hình cho phim: vỗ cánh bằng shader cho mô hình tĩnh, tô màu đúng loài lên mô hình họ hàng, gộp lệnh vẽ đại bàng, cắt đoạn bay của quạ.
import * as THREE from '../../../kham-pha/engine/lib/three.module.min.js';
import { painted, paintModel, labels } from '../bt-paint.js';
import { mergeStatic } from '../bt-merge.js';
import { closeLoop } from '../../../kham-pha/engine/fauna/kp-loop.js';

const smooth = THREE.MathUtils.smoothstep;
// điểm của từng lưới trong hệ của holder (mũi +x, sải cánh dọc z)
function points(model) {
  const holder = model.holder, out = [], v = new THREE.Vector3();
  holder.updateMatrixWorld(true);
  const inv = holder.matrixWorld.clone().invert();
  holder.traverse((o) => {
    if (!o.isMesh) return;
    o.skeleton?.update();
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), n = o.geometry.attributes.position.count, P = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { o.getVertexPosition(i, v).applyMatrix4(m); P.set([v.x, v.y, v.z], i * 3); }
    out.push({ mesh: o, m, P });
  });
  return out;
}

// mô hình tĩnh: mỗi đỉnh cánh nhấp nhô theo phương đứng của thân, càng xa thân càng nhiều, đầu cánh trễ pha
export function deform(THREE_, model, wave, uni) {
  if (!wave?.amp || (wave.auto && model.gltf?.animations?.length)) return;
  const parts = points(model);
  let z0 = 1e9, z1 = -1e9;
  for (const { P } of parts) for (let i = 2; i < P.length; i += 3) { z0 = Math.min(z0, P[i]); z1 = Math.max(z1, P[i]); }
  const cz = (z0 + z1) / 2, half = (z1 - z0) / 2 || 1;
  for (const { mesh, m, P } of parts) {
    const up = new THREE.Vector3(0, 1, 0).applyMatrix3(new THREE.Matrix3().setFromMatrix4(m).invert()), F = new Float32Array((P.length / 3) * 4);
    for (let i = 0; i < P.length / 3; i++) {
      const d = Math.abs(P[i * 3 + 2] - cz), k = Math.max(0, d - half * 0.1) * smooth(d / half, 0.1, 0.55);
      F.set([up.x * k, up.y * k, up.z * k, d / half], i * 4);
    }
    mesh.geometry.setAttribute('aFlap', new THREE.BufferAttribute(F, 4));
    for (const mat of [].concat(mesh.material)) {
      const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey.bind(mat);
      mat.onBeforeCompile = (sh, r) => {
        prev.call(mat, sh, r);
        sh.uniforms.uFlapT = uni.uT; sh.uniforms.uFlapK = { value: wave.k }; sh.uniforms.uFlapA = { value: wave.amp };
        sh.vertexShader = 'attribute vec4 aFlap; uniform float uFlapT, uFlapK, uFlapA;\n' + sh.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n  transformed += aFlap.xyz * (sin(uFlapT * uFlapK - aFlap.w * .9) * uFlapA);');
      };
      mat.customProgramCacheKey = () => key() + '|bt-cine-flap';
      mat.side = THREE.DoubleSide; mat.needsUpdate = true;
    }
  }
}

// tệp quạ gộp đi bộ + bay trong một đoạn: chỉ lấy 3 nhịp vỗ cánh
function cutFlight(model) {
  const clip = model.gltf.animations[0]; if (!clip) return;
  const mixer = new THREE.AnimationMixer(model.gltf.scene);
  mixer.clipAction(closeLoop(THREE.AnimationUtils.subclip(clip, 'fly', 73, 132, 30))).play(); mixer.update(0.05);
  model.update = (dt) => mixer.update(dt);
}

// đoạn hoạt ảnh có thể đưa thân ra xa gốc (khung bao lúc nạp lấy theo tư thế nghỉ): canh lại tâm theo tư thế đang bay
function recenter(model) {
  model.update(0.12, 0.12);
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (const { P } of points(model)) for (let i = 0; i < P.length; i++) { min[i % 3] = Math.min(min[i % 3], P[i]); max[i % 3] = Math.max(max[i % 3], P[i]); }
  if (max[0] > min[0]) model.holder.children[0].position.sub(new THREE.Vector3((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2));
}

export function dress(THREE_, model, sp) {
  const id = sp.model.replace('.glb', ''), scene = model.gltf.scene;
  if (id === 'qua-den') cutFlight(model);
  if (id === 'dai-bang-dau-trang') {   // ~300 mảnh → vài lệnh vẽ; gộp khi đã tách khỏi nhóm xoay/thu phóng
    const wrap = scene.parent; wrap.remove(scene); mergeStatic(model.gltf); wrap.add(scene);
  }
  if (painted(sp.id)) {
    model.update(0.1, 0.1);
    const parts = points(model), all = [];
    for (const { P } of parts) for (const v of P) all.push(v);
    const L = labels(all);
    let from = 0;
    for (const { mesh, P } of parts) { mesh.geometry.setAttribute('aCan', new THREE.BufferAttribute(L.slice(from, from + P.length), 3)); from += P.length; }
    paintModel(model, sp.id);
  }
  if (model.animated) recenter(model);
  // vật liệu "trong suốt" không ghi độ sâu thì mây vẽ đè lên con vật
  model.holder.traverse((o) => { for (const m of o.isMesh ? [].concat(o.material) : []) if (m.transparent) { m.depthWrite = true;
    if (m.opacity > 0.98) { m.transparent = false; m.alphaTest = m.alphaTest || 0.4; } m.needsUpdate = true; } });
}
