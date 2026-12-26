// Trang thử: 6 mô hình mẫu (bơi, đàn, bay, đi 4 chân, bò, nhảy) để xem hoạt ảnh shader. Mở engine/demo.html.
import { createRenderer } from '../js/kp-renderer.js';
import { makeMesh, setMotionTime } from './kp-motion.js';
import { makeSchool } from './kp-boids.js';
import { MODEL_KINDS } from './kp-models.js';

const R = createRenderer(document.getElementById('c'));
const { THREE, scene, camera } = R;
scene.add(new THREE.HemisphereLight(0xffffff, 0x335577, 1.4));
const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(3, 6, 5); scene.add(sun);
const kinds = MODEL_KINDS.filter((k) => k !== 'school');
kinds.forEach((k, i) => { const m = makeMesh(k, { color: new THREE.Color().setHSL(i / 6, 0.6, 0.6).getHex() }); m.position.set((i - 2) * 3.4 + 1.7, k === 'fly' ? 1 : -1, 0); scene.add(m); });
const sc = makeSchool('school', { count: 40, bounds: { min: [-8, 2, -2], max: [8, 4, 0] }, scale: 0.3 }); scene.add(sc.mesh);
camera.position.set(0, 1, 13); camera.lookAt(0, 0, 0);
R.onTick((dt, t) => { setMotionTime(t); sc.update(dt); });
