// Đồ dùng chung cho cảnh trên cạn và ao: bóng đổ mềm, hộp bo tròn, bụi cỏ.
import * as THREE from '/vu-tru/lib/three.module.min.js';
import { patch, rng } from './shared.js';

export function shadow(w, d, fade, k = 0.55) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.onBeforeRender = () => (m.material.opacity = k * fade.value);
  m.renderOrder = 1;
  return m;
}

/** hộp bo mép */
export function rbox(w, h, d, b) {
  const s = new THREE.Shape(), x = w / 2 - b, y = h / 2 - b;
  s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.lineTo(-x, -y);
  return new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelThickness: b, bevelSize: b, bevelSegments: 4 }).translate(0, 0, -d / 2 + b);
}

/** bụi cỏ: phiến tam giác cong, rải trong các ô [x0,x1,z0,z1,y] */
export function grass(areas, n, fade, haze, seed = 9) {
  const r = rng(seed);
  const g = new THREE.BufferGeometry();
  const l0 = [-0.018, 0, 0], r0 = [0.018, 0, 0], l1 = [-0.004, 0.6, 0.03], r1 = [0.012, 0.6, 0.03], tip = [0.09, 1, 0.1];
  g.setAttribute('position', new THREE.Float32BufferAttribute([l0, r0, r1, l0, r1, l1, l1, r1, tip].flat(), 3));
  g.computeVertexNormals();
  const mat = patch(new THREE.MeshStandardMaterial({ color: 0x5c7a24, roughness: 0.85, side: THREE.DoubleSide, emissive: 0x0c1403 }), fade, { key: 'grass', rim: 0.1, caustic: 0.3, haze });
  const inst = new THREE.InstancedMesh(g, mat, n), d = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const [x0, x1, z0, z1, y] = areas[i % areas.length];
    d.position.set(x0 + r() * (x1 - x0), y, z0 + r() * (z1 - z0));
    d.rotation.set((r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5);
    d.scale.set(1, 0.12 + r() * r() * 0.34, 1);
    d.updateMatrix(); inst.setMatrixAt(i, d.matrix);
    inst.setColorAt(i, c.setRGB(0.6 + r() * 0.9, 0.7 + r() * 0.7, 0.6 + r() * 0.5));
  }
  inst.frustumCulled = false;
  return inst;
}
