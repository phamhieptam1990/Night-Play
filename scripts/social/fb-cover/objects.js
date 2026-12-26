// Lớp vật thể 3D (nền trong suốt): tàu Titanic thật (glb của trang /titanic/) và khối Rubik đang xáo; kèm lớp phản chiếu của tàu.
import * as THREE from 'three';
import { loadShipModel } from '/site/titanic/js/tt-model.js';
import { buildRubik, shadeRubik } from './rubik.js';

export async function renderObjects(L) {
  const { W, H, K, horizon, F: f } = L, FOV = 2 * THREE.MathUtils.radToDeg(Math.atan(H / 2 / f));
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(W * K, H * K, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const cam = new THREE.PerspectiveCamera(FOV, W / H, 40, 4000);
  cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] = 2 * horizon / H - 1;
  const at = (sx, sy, d) => new THREE.Vector3((sx - W / 2) * d / f, camY - (sy - horizon) * d / f, -d);

  const SHIP = L.ship, DRAFT_CUT = -0.6;
  const dist = 269 * f / SHIP.width, camY = (SHIP.waterY - horizon) * dist / f;
  cam.position.set(0, camY, 0); cam.updateMatrixWorld();

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0x6f8fe0, 0x140f1c, 1.05));
  const sun = new THREE.DirectionalLight(0xffc27a, 2.4); sun.position.set(0.8, 0.55, -0.45); scene.add(sun);
  const moon = new THREE.DirectionalLight(0x8fb2ff, 0.75); moon.position.set(-0.6, 0.6, 0.7); scene.add(moon);

  const lit = [], model = await loadShipModel({ mobile: false }, lit, true);
  lit.forEach(({ mat }) => { mat.emissive.set('#ff9d12'); mat.emissiveIntensity = 3.2; });
  model.group.traverse((o) => {
    const m = o.isMesh && o.material; if (!m) return;
    if (/^material(_\d+)?$|pilot|^H\./i.test(m.name)) o.visible = false;          // dây cờ hiệu: đêm không treo
    if (m.name === 'white-hull') { m.color.setRGB(1, 0.86, 0.66); m.emissive.set('#46301a'); }
  });
  // Mặt nước ở y = 0: cắt phần chìm (đáy đỏ, chân vịt, bánh lái).
  const sea = new THREE.Plane(new THREE.Vector3(0, 1, 0), -DRAFT_CUT);
  renderer.clippingPlanes = [sea];
  const ship = new THREE.Group(); ship.add(model.group);
  ship.position.set((SHIP.x - W / 2) * dist / f, 0, -dist);
  ship.rotation.y = THREE.MathUtils.degToRad(180 + 13);
  scene.add(ship);
  // Đèn boong hắt ấm lên thượng tầng.
  for (let x = -90; x <= 90; x += 30) {
    const p = new THREE.PointLight(0xffc888, 260, 55, 1.8); p.position.set(x, 27, x > 0 ? -17 : 17); ship.add(p);
    const p2 = p.clone(); p2.position.z *= -1; ship.add(p2);
  }
  const snap = () => {
    renderer.render(scene, cam);
    const c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
    c.getContext('2d').drawImage(renderer.domElement, 0, 0);
    return c;
  };
  scene.updateMatrixWorld(true);
  ship.scale.y = -1; sea.normal.y = -1; const refl = snap(); ship.scale.y = 1; sea.normal.y = 1;

  const rubik = buildRubik();
  const [rx, ry, rs] = L.rubik;
  rubik.position.copy(at(rx, ry, 320));
  rubik.scale.setScalar(rs * 320 / f / 3);
  rubik.rotation.set(0.56, -0.66, 0.2, 'XYZ');
  scene.add(rubik);
  shadeRubik(rubik);
  const front = snap();
  renderer.dispose();
  return { front, refl };
}
