// Đồ đạc bổ sung dùng chung (W0b vòng 2): sofa mây, cửa vòm kính + đồng hồ tường. Cần K (tt-int-kit make) và P (proMats). Toạ độ cục bộ khu.
//   sofas(K,P,list)  sofa mây 2 chỗ tựa cong, đệm da; list [[x,y,z,ry,scale]] (ry=0: tựa lưng về -z, mặt hướng +z)
//   archDoor(K,P,x,z,nx,nz,w,h)  cửa vòm kính nhiều ô trên tường (nx,nz = pháp tuyến hướng vào phòng) + khung gờ vàng
//   wallClock(K,P,x,y,z,nx,nz,r)  đồng hồ tròn khung đồng treo tường
import { joinGeos } from './tt-int-cherub.js';

const tf = (T, g, o = {}) => {
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(o.x || 0, o.y || 0, o.z || 0), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new T.Vector3(o.sx || 1, o.sy || 1, o.sz || 1)));
  return g;
};
export function sofas(K, P, list) {
  const T = K.THREE, seg = K.low ? 6 : 10, back = new T.CylinderGeometry(0.9, 0.9, 0.62, seg, 1, true, Math.PI + 0.35, 1.0);
  tf(T, back, { y: 0.82, z: 0.55, sx: 1, sz: 0.4 });
  const fr = [
    tf(T, new T.BoxGeometry(1.5, 0.06, 0.62), { y: 0.4 }), tf(T, new T.BoxGeometry(1.56, 0.05, 0.07), { y: 1.14, z: -0.14 }), tf(T, new T.BoxGeometry(1.56, 0.06, 0.07), { y: 0.55, z: -0.2 }),
    tf(T, new T.BoxGeometry(0.07, 0.5, 0.62), { x: 0.76, y: 0.65 }), tf(T, new T.BoxGeometry(0.07, 0.5, 0.62), { x: -0.76, y: 0.65 })
  ];
  [-1, 1].forEach((a) => [-1, 1].forEach((b) => fr.push(tf(T, new T.CylinderGeometry(0.035, 0.022, 0.4, 5), { x: a * 0.7, z: b * 0.26, y: 0.2, rz: -a * 0.1 }))));
  K.inst(joinGeos(fr), P.wickerFrame, list);
  const flat = new T.PlaneGeometry(1.5, 0.66, 1, 1);
  tf(T, flat, { y: 0.8, z: -0.16, rx: -0.12 });
  K.inst(flat, P.wickerWeave, list);
  K.inst(tf(T, new T.BoxGeometry(1.4, 0.1, 0.54), { y: 0.48, z: 0.02 }), P.leatherDark, list);
}
export function archDoor(K, P, x, z, nx, nz, w = 2, h = 2.9) {
  const T = K.THREE, g = new T.Group(), ry = Math.atan2(nx, nz);
  g.position.set(x + nx * 0.06, 0, z + nz * 0.06);
  g.rotation.y = ry;
  K.g.add(g);
  const sh = new T.Shape(), hw = w / 2, hs = h - hw;
  sh.moveTo(-hw, 0);
  sh.lineTo(-hw, hs);
  sh.absarc(0, hs, hw, Math.PI, 0, true);
  sh.lineTo(hw, 0);
  const glass = new T.Mesh(new T.ShapeGeometry(sh, 12), new T.MeshStandardMaterial({ color: '#9fb7c4', emissive: '#7f9cae', emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.2 }));
  g.add(glass);
  const bars = [];
  for (let i = -2; i <= 2; i++) bars.push(tf(T, new T.BoxGeometry(0.04, h - 0.1, 0.05), { x: i * (w / 5), y: h / 2 - 0.1 }));
  for (let j = 1; j < 6; j++) bars.push(tf(T, new T.BoxGeometry(w, 0.04, 0.05), { y: j * (hs / 5.5) }));
  const arc = new T.TorusGeometry(hw, 0.05, 5, K.low ? 12 : 20, Math.PI);
  bars.push(tf(T, arc, { y: hs }));
  bars.push(tf(T, new T.BoxGeometry(w + 0.34, 0.1, 0.12), { y: 0.05, x: 0 }), tf(T, new T.BoxGeometry(0.12, hs, 0.1), { x: -hw - 0.06, y: hs / 2 }), tf(T, new T.BoxGeometry(0.12, hs, 0.1), { x: hw + 0.06, y: hs / 2 }));
  const fm = new T.Mesh(joinGeos(bars), P.goldMetal);
  fm.position.z = 0.02;
  g.add(fm);
  return g;
}
export function wallClock(K, P, x, y, z, nx, nz, r = 0.4) {
  const T = K.THREE, c = document.createElement('canvas');
  c.width = c.height = 128;
  const f = c.getContext('2d');
  f.fillStyle = '#efe6cc';
  f.beginPath();
  f.arc(64, 64, 62, 0, 7);
  f.fill();
  f.strokeStyle = f.fillStyle = '#2a1a08';
  f.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236;
    f.beginPath();
    f.moveTo(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50);
    f.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58);
    f.stroke();
  }
  f.lineWidth = 5;
  f.beginPath();
  f.moveTo(64, 64);
  f.lineTo(64 + Math.sin(1.1) * 28, 64 - Math.cos(1.1) * 28);
  f.moveTo(64, 64);
  f.lineTo(64 + Math.sin(1.43) * 44, 64 - Math.cos(1.43) * 44);
  f.stroke();
  const tx = new T.CanvasTexture(c);
  tx.colorSpace = T.SRGBColorSpace;
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = Math.atan2(nx, nz);
  K.g.add(g);
  const ring = new T.Mesh(new T.CylinderGeometry(r * 1.12, r * 1.12, 0.07, 20), P.goldMetal);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  const face = new T.Mesh(new T.CircleGeometry(r, 20), new T.MeshStandardMaterial({ map: tx, roughness: 0.6, emissive: '#3a3020', emissiveMap: tx }));
  face.position.z = 0.04;
  g.add(face);
  return g;
}
