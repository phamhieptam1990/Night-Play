/* rb-lesson-marks.js - dấu chỉ đường trên khối: "con mắt" tròn trên nhãn chính của mảnh cần theo dõi (là con của nhãn nên bám theo khi xoay; tròn đồng tâm nên
 * nhìn hướng nào cũng đúng chiều), mũi tên cong từ mảnh tới đích, và bóng kính viền sáng ở khe đích.
 * API: createMarks(cube) -> { show(state, { pieces, ori, noArrow }) , hide(), hideMoving(), info() }. pieces = tên khe đích (mảnh thuộc về khe đó), ori = chỉ cần quay nhãn chính lên trên. */
import * as THREE from 'three';
import { names, centre, keyAt, find, homeOf, facelet, faceOfColour } from './rb-piece.js';

const CYAN = 0x8cf6ff, INK = 0x07141f, V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const noRay = (m) => { m.raycast = () => {}; return m; };

function eyeTexture() {
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
  const disc = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(n / 2, n / 2, r, 0, 7); g.fill(); };
  disc(62, '#101522'); disc(53, '#fff'); disc(31, '#101522'); disc(19, '#fff'); disc(9, '#101522');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function createMarks(cube) {
  const root = new THREE.Group(); root.name = 'marks'; cube.group.add(root);
  const eyeMat = new THREE.MeshBasicMaterial({ map: eyeTexture(), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true,
    polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
  const eyeGeo = new THREE.PlaneGeometry(0.36, 0.36), eyes = [];
  const flat = (color, opacity, order) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false, depthWrite: false, toneMapped: false, userData: { order } });
  const casing = flat(INK, 0.85, 30), ink = flat(CYAN, 1, 31), ghostFill = flat(CYAN, 0.14, 28), ghostEdge = flat(CYAN, 0.95, 29);
  const mesh = (geo, mat) => { const m = noRay(new THREE.Mesh(geo, mat)); m.renderOrder = mat.userData.order; return m; };
  // bóng khe đích: hộp mờ + 12 cạnh sáng
  const ghost = new THREE.Group(); ghost.add(mesh(new THREE.BoxGeometry(0.98, 0.98, 0.98), ghostFill));
  const bar = new THREE.CylinderGeometry(0.028, 0.028, 1.04, 6);
  [0, 1, 2].forEach((ax) => [-1, 1].forEach((a) => [-1, 1].forEach((b) => {
    const m = mesh(bar, ghostEdge), p = [0, 0, 0]; p[(ax + 1) % 3] = a * 0.5; p[(ax + 2) % 3] = b * 0.5; m.position.set(p[0], p[1], p[2]);
    if (ax === 0) m.rotation.z = Math.PI / 2; else if (ax === 2) m.rotation.x = Math.PI / 2;
    ghost.add(m);
  })));
  ghost.visible = false; root.add(ghost);
  const arrow = new THREE.Group(); root.add(arrow); let arrowKey = '', info = { eyes: 0, from: null, to: null };
  function clearArrow() { arrow.children.slice().forEach((m) => { m.geometry.dispose(); arrow.remove(m); }); arrowKey = ''; }
  function drawArrow(from, to) {
    const id = from.toArray().concat(to.toArray()).join(','); if (id === arrowKey) return; clearArrow(); arrowKey = id;
    const mid = from.clone().add(to).multiplyScalar(0.5), out = mid.lengthSq() > 0.01 ? mid.clone().normalize() : new THREE.Vector3(1, 1, 1).normalize();
    const ctrl = mid.clone().add(out.multiplyScalar(0.55 + from.distanceTo(to) * 0.45));
    const curve = new THREE.QuadraticBezierCurve3(from, ctrl, to), len = curve.getLength(), cut = Math.max(0.5, 1 - 0.34 / len);
    const pts = []; for (let i = 0; i <= 24; i++) pts.push(curve.getPoint(0.06 + (cut - 0.06) * i / 24));
    const path = new THREE.CatmullRomCurve3(pts), tip = curve.getTangent(1).normalize();
    [[casing, 0.066, 0.17, 0.42], [ink, 0.036, 0.11, 0.34]].forEach(([mat, r, cr, ch]) => {
      arrow.add(mesh(new THREE.TubeGeometry(path, 32, r, 8, false), mat));
      const head = mesh(new THREE.ConeGeometry(cr, ch, 16), mat); head.position.copy(to).addScaledVector(tip, -0.15);
      head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip); arrow.add(head);
    });
  }
  function dropEyes() { eyes.splice(0).forEach((e) => e.parent && e.parent.remove(e)); }
  function hide() { dropEyes(); clearArrow(); ghost.visible = false; info = { eyes: 0, from: null, to: null }; }
  function show(state, spec) {
    dropEyes(); ghost.visible = false; info = { eyes: 0, from: null, to: null };
    if (!spec || !spec.pieces || cube.N !== 3 || !state || state.length !== 54) { clearArrow(); return; }
    let lead = null;
    names(spec.pieces).forEach((n) => {
      const key = n.split('').map((f) => centre(state, f)).sort().join(''), pos = find(state, key); if (!pos) return;
      // nhãn chính: màu của tâm D/U (trắng, vàng); cạnh tầng giữa thì màu tâm F/B
      const main = ['D', 'U', 'F', 'B'].find((f) => n.indexOf(f) >= 0), colour = centre(state, main);
      const face = 'URFDLB'.split('').find((f) => { const i = facelet(pos, f); return i >= 0 && state.charAt(i) === colour; });
      const home = homeOf(state, key), there = pos.join() === home.join() && keyAt(state, pos) === key;
      const done = spec.ori ? face === main : there && face === faceOfColour(state, colour);
      if (done) return;
      const cb = cube.cubies.find((c) => c.pos.join() === pos.join()), st = cb && cb.stickers.find((s) => s.face === face);
      if (st) { const e = noRay(new THREE.Mesh(eyeGeo, eyeMat)); e.position.z = 0.004; st.mesh.add(e); eyes.push(e); }
      if (!lead && !spec.ori && !there) lead = { pos, face, home, homeFace: faceOfColour(state, colour) };
    });
    info.eyes = eyes.length;
    if (!lead) { clearArrow(); return; }
    const S = window.RB.state;
    ghost.position.copy(V(lead.home)); ghost.visible = true; info.to = lead.home.slice();
    if (spec.noArrow) { clearArrow(); return; }   // nhịp Tự làm: chỉ dấu mắt + bóng đích
    drawArrow(V(lead.pos).addScaledVector(V(S.NORMAL[lead.face]), 0.56), V(lead.home).addScaledVector(V(S.NORMAL[lead.homeFace]), 0.56));
    info.from = lead.pos.slice();
  }
  return { show, hide, hideMoving() { clearArrow(); ghost.visible = false; }, info: () => Object.assign({ arrow: arrow.children.length > 0, ghost: ghost.visible }, info), root };
}
