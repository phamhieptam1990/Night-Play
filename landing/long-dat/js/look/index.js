// "Look" Lòng Đất "Ngọn đèn trong bóng tối": đèn đội đầu ấm (từ máy quay), ánh hắt chỗ đèn chiếu, ánh trời ở miệng hang, sương tối theo tầng, bụi trong chùm sáng, hậu kỳ.
// Không phụ thuộc giao diện sáng/tối. createLook(...) → { patch, setHeight(camY), setLamp(point, aspect), setStill, setWorld(world, x, y, radius, mix), update(dt), render(), params, lights }
import { makeParams } from './params.js';
import { createPost } from './post.js';
import { createDust } from './dust.js';

export function createLook({ THREE, R, scene, camera, quality }) {
  const renderer = R.renderer, paramsAt = makeParams(THREE);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x221100, 0.6);
  const lamp = new THREE.SpotLight(0xffe0b0, 3, 0, 0.3, 0.9, 0);
  const bounce = new THREE.PointLight(0xffb878, 10, 9, 1.6);
  const day = new THREE.DirectionalLight(0xffe6b8, 2);
  day.position.set(2, 10, 3);
  scene.add(hemi, lamp, lamp.target, bounce, day);
  scene.fog = new THREE.FogExp2(0x000000, 0.02);
  const dust = createDust(THREE, scene, quality), post = createPost({ THREE, R, quality });
  renderer.info.autoReset = false;
  if (!post) renderer.toneMapping = THREE.ACESFilmicToneMapping;
  let p = paramsAt(-0.5), camY = -0.5, still = false, time = 0, world = null, whole = false;
  const aim = new THREE.Vector3(0, -1, -4), dir = new THREE.Vector3(), v = new THREE.Vector3();
  function apply() {
    p = paramsAt(camY);
    scene.fog.color.copy(p.fog);
    scene.fog.density = p.dens;
    renderer.setClearColor(p.fog, 1);
    hemi.color.copy(p.hemiS);
    hemi.groundColor.copy(p.hemiG);
    hemi.intensity = p.hemi;
    lamp.color.copy(p.col);
    lamp.intensity = p.lamp;
    bounce.color.copy(p.col);
    day.intensity = 2.4 * Math.max(0, Math.min(1, (camY + 11) / 9));
  }
  const api = {
    patch: (m) => m,
    lights: { hemi, lamp, bounce, day },
    get params() {
      return p;
    },
    setHeight(y) {
      camY = y;
      apply();
    },
    // point = điểm đèn đang chiếu trong cảnh
    setLamp(point) {
      aim.copy(point);
      lamp.position.set(camera.position.x + 0.5, camera.position.y + 0.6, camera.position.z);
      lamp.target.position.copy(point);
      const d = lamp.position.distanceTo(point), half = d * Math.tan((camera.fov * Math.PI) / 360);
      lamp.angle = Math.atan((Math.min(half * camera.aspect, half) * 0.66) / d);
      bounce.position.set(point.x, point.y + 0.6, point.z + 2.2);
      dir.copy(point).sub(camera.position).normalize();
      dust.uniforms.uDir.value.copy(dir);
      dust.uniforms.uAng.value = Math.cos(lamp.angle * 0.95);
      dust.uniforms.uY.value = camera.position.y;
      v.copy(point).project(camera);
      if (post) post.uniforms.uLamp.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, camera.aspect < 1 ? 0.2 : 0.3);
    },
    setStill(b) {
      still = !!b;
    },
    // cảnh thời đại đang mở: tâm (uv màn hình), bán kính (theo chiều cao màn), độ trộn
    // full: cảnh đã tràn màn → chỉ vẽ cảnh thời đại (không vẽ hang phía sau, đỡ một nửa tam giác)
    setWorld(w, x, y, radius, mix, full) {
      world = w && mix > 0.004 ? w : null;
      whole = !!(world && full);
      if (post) post.uniforms.uEra.value.set(x, y, world ? radius : 0, world ? mix : 0);
    },
    update(dt) {
      time += Math.min(dt, 0.05) * (still ? 0.1 : 1);
      dust.uniforms.uT.value = time;
      dust.uniforms.uCol.value.copy(p.col);
      dust.uniforms.uPx.value = R.quality.dpr();
      dust.points.visible = quality.degrade < 2 && quality.tier !== 'low';
      if (post) post.uniforms.uTime.value = time;
    },
    render() {
      renderer.info.reset();
      if (post) post.render(scene, camera, p, world, whole);
      else {
        renderer.toneMappingExposure = p.expo;
        renderer.setRenderTarget(null);
        renderer.render(scene, camera);
      }
    }
  };
  apply();
  R.setRender(api.render);
  return api;
}
