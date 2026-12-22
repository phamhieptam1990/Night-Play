/* Môi trường phản chiếu nhỏ (softbox tự dựng, PMREM) + 2 đèn; mỗi theme một bộ, đổi tức thì. */
import * as THREE from 'three';

function panel(scene, w, h, pos, look, intensity, tint) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(intensity), side: THREE.DoubleSide }));
  m.position.set(...pos); m.lookAt(...look); scene.add(m);
}
function skyTexture(top, mid, bot) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 128;
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, top); gr.addColorStop(.5, mid); gr.addColorStop(1, bot);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; return t;
}
function buildEnvScene(theme) {
  const s = new THREE.Scene(), light = theme === 'light';
  const sky = skyTexture(light ? '#f4f4f8' : '#3b3d48', light ? '#e4e5ec' : '#363841', light ? '#c4c6d0' : '#25262e');
  const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide }));
  s.add(dome);
  panel(s, 22, 22, [0, 14, 0], [0, 0, 0], light ? .9 : .32, '#ffffff');        // softbox trên đầu (nhẹ: mặt trên không được sáng hơn mặt bên)
  panel(s, 14, 14, [13, 2, 9], [0, 0, 0], light ? .8 : .5, '#ffffff');          // softbox trước-phải: bù sáng cho mặt bên
  panel(s, 5, 12, [-14, 3, 6], [0, 0, 0], light ? 1.0 : 1.2, '#fff4e6');       // dải sáng trái
  panel(s, 5, 10, [13, 2, -8], [0, 0, 0], light ? 1.0 : 1.6, light ? '#e8f0ff' : '#7aa2ff');   // viền sáng sau-phải
  return s;
}

export function createEnv(renderer, scene) {
  const maps = {}, targets = {};
  function build() {   // gọi lại được: sau khi mất ngữ cảnh WebGL (iOS bỏ GPU khi nền) bản đồ môi trường phải dựng lại, không thì khối tối sầm
    const pm = new THREE.PMREMGenerator(renderer);
    for (const th of ['light', 'dark']) {
      const es = buildEnvScene(th); if (targets[th]) targets[th].dispose();
      maps[th] = pm.fromScene(es, 0.04).texture; targets[th] = maps[th]; es.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    }
    pm.dispose();
  }
  build();
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(5, 5, 5);   // đều 3 mặt U/F/R: cos = .577 mỗi mặt
  const rim = new THREE.DirectionalLight(0x9fb8ff, .6); rim.position.set(-5, 3, -6);
  scene.add(key, rim);
  let cur = 'dark';
  return {
    rebuild() { build(); this.setTheme(cur); },
    setTheme(mode) {
      cur = mode; const light = mode === 'light';
      scene.environment = maps[mode];
      scene.environmentIntensity = light ? 0.9 : 1.1;
      key.intensity = light ? 1.9 : 2.1; rim.intensity = light ? .25 : .3;
    },
    dispose() { maps.light.dispose(); maps.dark.dispose(); }
  };
}
