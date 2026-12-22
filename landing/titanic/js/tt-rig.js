// Ống khói (4 ống, ống thứ 4 giả), cột buồm + tổ chim + dây, cần cẩu, neo, nắp hầm hàng, 20 xuồng cứu sinh (InstancedMesh) và giá treo xuồng.
import * as THREE from 'three';
import { sheerY } from './tt-hull.js';
import { Y_BOAT, Y_ROOF } from './tt-decks.js';

const M = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.05, ...o });
export const FUNNEL_X = [30, 11, -8, -27], FUNNEL_H = 19.6, RAKE = 0.17;
export const funnelTop = (i) => [FUNNEL_X[i] - Math.sin(RAKE) * FUNNEL_H, Y_ROOF + Math.cos(RAKE) * FUNNEL_H, 0];
const cyl = (r0, r1, h, seg, mat, open) => new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg, 1, !!open), mat);

function funnels(g, q) {
  const buff = M('#d9a441', { roughness: 0.6 }), dark = M('#0d0e10', { roughness: 0.6 }), band = M('#e8c36c'), pipe = M('#bda35a', { metalness: 0.4 });
  const seg = q.mobile ? 24 : 40;
  FUNNEL_X.forEach((x, i) => {
    const f = new THREE.Group(); f.position.set(x, Y_ROOF, 0); f.rotation.z = RAKE;
    const body = cyl(0.94, 1.0, FUNNEL_H - 3.8, seg, buff, true), top = cyl(0.94, 0.94, 3.8, seg, dark), base = cyl(1.07, 1.07, 1.1, seg, dark);
    body.material = buff.clone(); body.material.side = THREE.DoubleSide;
    [body, top, base].forEach((m) => m.scale.set(3.65, 1, 2.9)); body.position.y = (FUNNEL_H - 3.8) / 2; top.position.y = FUNNEL_H - 1.9; base.position.y = 0.55; f.add(body, top, base);
    [6, 13].forEach((y) => { const b = cyl(1.012, 1.012, 0.35, seg, band); b.scale.set(3.65, 1, 2.9); b.position.y = y; f.add(b); });
    const rim = cyl(0.93, 0.93, 0.2, seg, M('#030304')); rim.scale.set(3.4, 1, 2.65); rim.position.y = FUNNEL_H - 0.2; f.add(rim);
    if (i === 1) [-1, 0, 1].forEach((k) => { const p = cyl(0.14, 0.14, 4.5 - Math.abs(k), 8, pipe); p.position.set(3.75, 23.5 - 19.6 + 8 - Math.abs(k) / 2, k * 0.55); f.add(p); });
    f.userData.fake = i === 3; g.add(f);
    f.updateMatrixWorld(true); const v = (lx, ly, lz) => f.localToWorld(new THREE.Vector3(lx, ly, lz));
    const pts = []; [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => pts.push(v(a * 2.55, 15, b * 2.0), new THREE.Vector3(x + a * 7.2, Y_ROOF + 1.1, b * 6.6)));
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#1a1a1c' })));
  });
}
function masts(g) {
  const wood = M('#8a6a42', { roughness: 0.8 }), dark = M('#1a1b1e'), lines = [], P = (x, y, z) => new THREE.Vector3(x, y, z);
  const mast = (x, y0, y1) => {
    const m = cyl(0.26, 0.55, y1 - y0, 10, wood); m.position.set(x - Math.sin(0.05) * (y1 - y0) / 2, (y0 + y1) / 2, 0); m.rotation.z = 0.05; g.add(m);
    return (y) => x - Math.sin(0.05) * (y - y0);
  };
  const fx = mast(96.5, 12.5, 43), mx = mast(-98, 12.9, 36);
  const nest = cyl(0.8, 0.72, 1.7, 14, dark, true); nest.material.side = THREE.DoubleSide; nest.position.set(fx(29.3) + 0.0, 29.3, 0); g.add(nest);
  const hood = cyl(0.1, 0.8, 0.8, 14, dark); hood.position.set(fx(29.3), 30.4, 0); g.add(hood);
  [[fx(33), 33, 3.8], [mx(30), 30, 3.2], [mx(24), 24, 3.2], [fx(24), 24, 3.4]].forEach(([x, y, w]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, w), wood); b.position.set(x, y, 0); g.add(b); });
  const ft = P(fx(43), 43, 0), mt = P(mx(36), 36, 0);
  lines.push(ft, mt, ft, P(121, 14.6, 0), ft, P(78, 19.5, 0), mt, P(-124, 13.2, 0), mt, P(-82, 21, 0));      // dây ăng-ten, dây néo mũi/lái
  [1, -1].forEach((s) => lines.push(P(fx(29), 29, s * 0.7), P(94, 12.7, s * 13.5), P(mx(26), 26, s * 0.6), P(-98, 12.9, s * 12.5)));
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lines), new THREE.LineBasicMaterial({ color: '#15161a' })));
  const pole = cyl(0.12, 0.12, 9, 6, wood); pole.position.set(-129, sheerY(-129) + 4.5, 0); pole.rotation.z = 0.2; g.add(pole);   // cột cờ đuôi
  return { fore: P(fx(43), 43, 0), main: P(mx(36), 36, 0), nest: P(fx(29.3), 30.2, 0), flag: P(-129 - 0.2 * 4.5 - 0.5, sheerY(-129) + 9.2, 0) };
}
function deckGear(g, anchors) {
  const gray = M('#2c2d31'), rust = M('#3a2d27'), cr = M('#c9c4b2');
  [[100, 3.2], [100, -3.2], [-112, 0], [112, 0]].forEach(([x, z], i) => { const h = i < 2 ? 0.9 : 1.1, c = cyl(0.7, 0.8, h, 12, rust); c.position.set(x, sheerY(x) + h / 2, z); g.add(c); });
  [[88, 0], [100, 0], [-108, 3.4], [-108, -3.4]].forEach(([x, z]) => { const hc = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.6, 5.6), gray); hc.position.set(x, sheerY(x) + 0.3, z); g.add(hc); });
  [[76, 7.3], [76, -7.3], [-88, 8], [-88, -8]].forEach(([x, z]) => {                              // cần cẩu hàng
    const y0 = x > 0 ? 12.4 : 15.4, t = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.5, 0.9), cr); t.position.set(x, y0 + 3.3, z); g.add(t);
    const j = cyl(0.17, 0.2, 12.5, 8, cr); j.position.set(x + 2.3, y0 + 9.2, z + Math.sign(z) * 4.0); j.rotation.set(Math.sign(z) * 0.7, 0, -0.35); g.add(j);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 1.4), gray); cab.position.set(x, y0 + 6.9, z); g.add(cab);
  });
  anchors.forEach(([x, y, z]) => {
    const sg = Math.sign(z), a = new THREE.Group(); a.position.set(x, y, z);
    const sh = cyl(0.14, 0.14, 3.4, 8, gray); a.add(sh); const fl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.35, 2.6), gray); fl.position.y = -1.6; a.add(fl);
    const st = cyl(0.1, 0.1, 1.6, 6, gray); st.rotation.x = Math.PI / 2; st.position.y = 1.5; a.add(st);
    const hp = cyl(0.55, 0.55, 0.8, 12, gray); hp.position.set(0, 2.2, sg * -0.1); hp.rotation.x = Math.PI / 2; a.add(hp); g.add(a);
  });
}
function boats(g) {
  const geo = new THREE.SphereGeometry(1, 16, 10), p = geo.attributes.position, col = [], lo = new THREE.Color('#f3f0e6'), up = new THREE.Color('#e2dbc6');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, p.getZ(i) * (1 - 0.7 * Math.pow(Math.abs(x), 2.3))); const c = y < 0.02 ? lo : up; col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const im = new THREE.InstancedMesh(geo, M('#ffffff', { vertexColors: true, roughness: 0.75 }), 20);
  const dm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 3.6, 0.22), M('#2a2c30'), 40), o = new THREE.Object3D(), o2 = new THREE.Object3D();
  let n = 0, d = 0;
  [1, -1].forEach((sg) => { for (let i = 0; i < 10; i++) {
    const x = 58 - i * 9.7; o.position.set(x, Y_BOAT + 1.45, sg * 11.3); o.rotation.set(0, 0, 0); o.scale.set(4.55, 1.05, 1.3); o.updateMatrix(); im.setMatrixAt(n++, o.matrix);
    [-3.4, 3.4].forEach((dx) => { o2.position.set(x + dx, Y_BOAT + 1.8, sg * 12.1); o2.rotation.set(sg * 0.1, 0, 0); o2.scale.set(1, 1, 1); o2.updateMatrix(); dm.setMatrixAt(d++, o2.matrix); });
  } });
  g.add(im, dm);
}
export function buildRig(q, anchors) {
  const g = new THREE.Group(); funnels(g, q); const pts = masts(g); deckGear(g, anchors); boats(g); g.userData.pts = pts; return g;
}
