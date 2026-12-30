/* rb-move-arrow.js - "mũi tên nước": cung tròn quanh lớp cần xoay + nhãn ký hiệu, gắn vào nhóm khối (đi theo khi lật xem phía sau). Vẽ đè (không bị khối che).
 * API: createMoveArrow(scene) -> { show(move|null), hide(), shown() -> move|'' }. Chiều cung = đúng chiều lớp sẽ quay. */
import * as THREE from 'three';

const INK = 0x07141f, GOLD = 0xffd60a, V = THREE.Vector3;

function badge(text) {
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
  g.fillStyle = '#07141f'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill();
  g.fillStyle = '#ffd60a'; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill();
  g.fillStyle = '#07141f'; g.font = '700 ' + (text.length > 2 ? 54 : 70) + 'px -apple-system, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 64, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createMoveArrow(scene) {
  const root = new THREE.Group(); root.name = 'move-arrow'; root.visible = false; scene.cube.group.add(root);
  const mat = (color, order) => new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, userData: { order } });
  const casing = mat(INK, 40), ink = mat(GOLD, 41);
  let cur = '';
  const add = (geo, m) => { const o = new THREE.Mesh(geo, m); o.renderOrder = m.userData.order; o.raycast = () => {}; root.add(o); return o; };
  function clear() {
    root.children.slice().forEach((m) => { if (m.isSprite) { m.material.map.dispose(); m.material.dispose(); } else m.geometry.dispose(); root.remove(m); });
  }
  function hide() { if (!cur) return; cur = ''; root.visible = false; clear(); scene.hold(60); scene.frame(); }
  function show(move) {
    if (!move) { hide(); return; }
    const RB = window.RB, S = RB.state, p = RB.notation.split(move), def = S.def(p.face);
    if (!def || scene.cube.N !== 3) { hide(); return; }
    clear(); cur = move; root.visible = true;
    const n = new V(...S.NORMAL[def.n]), mean = def.layers.reduce((a, b) => a + b, 0) / def.layers.length;
    const rot = def.layers.length === 3, radius = rot ? 2.3 : mean ? 1.08 : 2.2, centre = n.clone().multiplyScalar(mean ? (rot ? 0 : 1.72) : 0);
    // đầu giữa của cung quay về phía người nhìn (trong hệ của khối) để không bị khuất
    scene.cube.group.updateWorldMatrix(true, false);
    const eye = scene.camera.position.clone().applyMatrix4(scene.cube.group.matrixWorld.clone().invert()).normalize();
    const up = new V(0, 1, 0).applyQuaternion(scene.camera.quaternion).applyQuaternion(scene.cube.group.getWorldQuaternion(new THREE.Quaternion()).invert());
    let mid = eye.clone().addScaledVector(n, -eye.dot(n));
    if (mid.length() < 0.35) mid = up.addScaledVector(n, -up.dot(n));
    mid.normalize();
    const side = new V().crossVectors(n, mid).normalize(), sweep = (p.turns === 2 ? 210 : 140) * Math.PI / 180, sign = p.turns === 3 ? 1 : -1;
    const at = (a, r = radius) => centre.clone().addScaledVector(mid, Math.cos(a) * r).addScaledVector(side, Math.sin(a) * r);
    const pts = []; for (let i = 0; i <= 32; i++) pts.push(at(sign * sweep * (i / 32 - 0.5)));
    const path = new THREE.CatmullRomCurve3(pts), tip = path.getTangent(1).normalize(), end = pts[pts.length - 1];
    [[casing, 0.1, 0.26, 0.52], [ink, 0.058, 0.18, 0.42]].forEach(([m, r, cr, ch]) => {
      add(new THREE.TubeGeometry(path, 40, r, 8, false), m);
      const head = add(new THREE.ConeGeometry(cr, ch, 16), m); head.position.copy(end).addScaledVector(tip, ch * 0.35);
      head.quaternion.setFromUnitVectors(new V(0, 1, 0), tip);
    });
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: badge(move), depthTest: false, depthWrite: false, transparent: true, toneMapped: false }));
    label.position.copy(at(0)); label.scale.setScalar(0.66); label.renderOrder = 42; label.raycast = () => {}; root.add(label);
    scene.hold(120); scene.frame();
  }
  return { show, hide, shown: () => cur, root };
}
