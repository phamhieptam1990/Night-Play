// Cây cổ thụ làm trục của cảnh: thân thon (vỏ vẽ bằng canvas), rễ bạnh, các cành ngang làm chỗ đứng cho loài (PERCHES), nền rừng (lá tán là glb thật ở rx-plants) (đất mục).
// Đơn vị = mét độ cao. Cả cây nằm trong một nhóm; setX() dời nhóm theo bề rộng màn hình.
export const PERCHES = [4.5, 9.5, 14.5, 19.5, 25, 30.5, 36, 42, 48, 54];   // y mặt trên cành (m)
const rnd = (a, b) => a + Math.random() * (b - a);
function barkTex(THREE) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#5a4634'; x.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 90; i++) { const px = Math.random() * 128, w = 2 + Math.random() * 6, l = 40 + Math.random() * 200, y0 = Math.random() * 256, v = Math.random();
    x.fillStyle = v < 0.5 ? `rgba(30,20,12,${0.2 + Math.random() * 0.3})` : `rgba(140,115,85,${0.12 + Math.random() * 0.2})`; x.fillRect(px, y0, w, l); }
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(70,110,50,${0.12 + Math.random() * 0.15})`; x.beginPath(); x.ellipse(Math.random() * 128, Math.random() * 256, 5 + Math.random() * 10,
    8 + Math.random() * 16, 0, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 10); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function soilTex(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#2e2a1c'; x.fillRect(0, 0, 256, 256);
  const cols = ['#4a3a22', '#3a4a22', '#5a4a2a', '#26301a', '#6a5232', '#1e2414'];
  for (let i = 0; i < 700; i++) { x.save(); x.translate(Math.random() * 256, Math.random() * 256); x.rotate(Math.random() * 6.28); x.fillStyle = cols[i % cols.length];
    x.globalAlpha = 0.55 + Math.random() * 0.4; x.beginPath(); x.ellipse(0, 0, 3 + Math.random() * 9, 1.5 + Math.random() * 4, 0, 0, 7); x.fill(); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 16); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function createTrunk(THREE, scene, quality) {
  const g = new THREE.Group(); scene.add(g);
  const bark = new THREE.MeshLambertMaterial({ map: barkTex(THREE), color: 0xe0d0c0 });
  // thân: hình trụ thon, đỉnh lệch nhẹ cho tự nhiên
  const tg = new THREE.CylinderGeometry(0.9, 1.6, 64, 16, 28, true), tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) { const y = tp.getY(i), k = 1 + 0.07 * Math.sin(y * 0.55) + 0.05 * Math.sin(y * 1.7 + tp.getX(i)); tp.setX(i, tp.getX(i) * k); tp.setZ(i, tp.getZ(i) * k); }
  tg.computeVertexNormals();
  const trunk = new THREE.Mesh(tg, bark); trunk.position.y = 31; g.add(trunk);
  // rễ bạnh quanh gốc
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.28 + 0.3, r = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.2, 6), bark);
    r.position.set(Math.cos(a) * 1.5, 1.2, Math.sin(a) * 1.5); r.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(r);
  }
  // cành ngang: sang phải (+x, hướng vào màn hình) dài, sang trái ngắn; mặt trên đúng y = PERCHES[i]
  PERCHES.forEach((y, i) => {
    for (const s of [1, -1]) {
      const len = s > 0 ? 17 - i * 0.5 : 8, r0 = 0.5 - i * 0.02, r1 = 0.14, br = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8, 1), bark);
      br.rotation.z = (s * Math.PI) / 2; br.position.set((s * len) / 2 + s * 0.4, y - 0.28, s > 0 ? 0 : -0.3); g.add(br);
    }
  });
  // nền rừng
  const soil = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshLambertMaterial({ map: soilTex(THREE), color: 0xc8c0b0 }));
  soil.rotation.x = -Math.PI / 2; soil.position.set(0, 0, -25); scene.add(soil);
  return { group: g, soil, setX: (x) => { g.position.x = x; } };
}
