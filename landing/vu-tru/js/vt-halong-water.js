// Mặt nước: một mặt phẳng lớn đi theo người chơi, shader sóng nhẹ + Fresnel + vệt nắng; từ bậc Vừa có phản chiếu phẳng thật (vẽ cảnh lật qua mặt nước vào RT nhỏ).
import * as THREE from 'three';
import { HL_WATER_VS, HL_WATER_FS } from './shaders/vt-halong-glsl.js';

export const waveH = (x, z, t) => 0.045 * Math.sin(x * 0.55 * 0.95 + z * 0.55 * 0.31 + t * 1.5) + 0.03 * Math.sin(x * -0.4 * 0.8 + z * 0.8 * 0.92 + t * 1.2); // độ nhấp nhô để thuyền dập dềnh
export function createWater(sky, tier) {
  const scale = [0, 0.45, 0.65, 0.85][tier] || 0, deep = new THREE.Color(0.008, 0.09, 0.075), shallow = new THREE.Color(0.02, 0.2, 0.15);
  const u = { ...sky.sky, uDeep: { value: deep }, uShallow: { value: shallow }, uFog: sky.lit.uFog, uFogD: sky.lit.uFogD, tRefl: { value: null }, uRefl: { value: scale ? 1 : 0 }, uTexM: { value: new THREE.Matrix4() } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: HL_WATER_VS, fragmentShader: HL_WATER_FS, uniforms: u })); mesh.frustumCulled = false; mesh.renderOrder = 1;
  let rt = null, rw = 0, rh = 0; const vc = new THREE.PerspectiveCamera(), rp = new THREE.Vector3(), cp = new THREE.Vector3(), la = new THREE.Vector3(), rot = new THREE.Matrix4(), n = new THREE.Vector3(0, 1, 0), tm = new THREE.Matrix4();
  function ensure(renderer) {
    if (!scale) return false; const s = renderer.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(64, Math.round(s.x * scale)), h = Math.max(64, Math.round(s.y * scale));
    if (!rt || w !== rw || h !== rh) { if (rt) rt.dispose(); rw = w; rh = h; rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: true, samples: 4 }); rt.texture.minFilter = rt.texture.magFilter = THREE.LinearFilter; u.tRefl.value = rt.texture; }
    return true;
  }
  return {
    mesh, uniforms: u,
    pre(renderer, camera, scene, lit) { // vẽ phản chiếu
      mesh.position.set(camera.position.x, 0, camera.position.z); if (!ensure(renderer)) return; camera.updateMatrixWorld();
      cp.setFromMatrixPosition(camera.matrixWorld); rot.extractRotation(camera.matrixWorld); la.set(0, 0, -1).applyMatrix4(rot).add(cp);
      vc.position.set(cp.x, -cp.y, cp.z); vc.up.set(0, 1, 0).applyMatrix4(rot); vc.up.y *= -1; vc.lookAt(la.x, -la.y, la.z); vc.projectionMatrix.copy(camera.projectionMatrix); vc.updateMatrixWorld(); vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
      tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse); u.uTexM.value.copy(tm);
      mesh.visible = false; lit.uClip.value = 1; const old = renderer.getRenderTarget(), ac = renderer.autoClear; renderer.setRenderTarget(rt); renderer.autoClear = true; renderer.clear(); renderer.render(scene, vc); renderer.setRenderTarget(old); renderer.autoClear = ac; lit.uClip.value = 0; mesh.visible = true;
    },
    dispose() { if (rt) rt.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}
