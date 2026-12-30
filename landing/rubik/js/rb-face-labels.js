/* rb-face-labels.js - nhãn U D L R F B nổi quanh khối 3D (bài học ký hiệu/cầm khối). Lớp HTML đặt trên canvas, toạ độ lấy từ camera + tâm 6 mặt (theo trục khối, không theo màu).
 * Mặt quay lưng camera mờ + viền nét đứt. API: createFaceLabels(scene) -> { show(bool), isOn() }. Chỉ chạy khi bật (ticker của scene, không tốn khi tắt). */
import * as THREE from 'three';

const FACES = { U: [0, 1, 0], D: [0, -1, 0], L: [-1, 0, 0], R: [1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] };
export function createFaceLabels(scene) {
  const root = document.createElement('div'); root.id = 'rb-flabels'; root.hidden = true; root.setAttribute('aria-hidden', 'true');
  const els = {}; Object.keys(FACES).forEach((f) => { const e = document.createElement('i'); e.textContent = f; els[f] = e; root.appendChild(e); });
  document.body.appendChild(root);
  const v = new THREE.Vector3(), p = new THREE.Vector3(), cam = new THREE.Vector3(); let on = false, off = null;
  const scr = (x, y, z, r) => { v.set(x, y, z).project(scene.camera); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
  function update() {
    if (!on) return false;
    const r = scene.renderer.domElement.getBoundingClientRect(); scene.camera.getWorldPosition(cam);
    const o = scene.cube.group.getWorldPosition(new THREE.Vector3()), c0 = scr(o.x, o.y, o.z, r);
    Object.keys(FACES).forEach((f) => {
      const n = FACES[f], c = scene.cube.cubies.find((q) => q.pos[0] === n[0] && q.pos[1] === n[1] && q.pos[2] === n[2]), e = els[f];
      if (!c) { e.hidden = true; return; }
      c.group.getWorldPosition(p); const front = p.clone().sub(o).normalize().dot(cam.clone().sub(p).normalize()) > 0.02;
      let xy;
      if (front) xy = scr(p.x * 1.72 - o.x * .72, p.y * 1.72 - o.y * .72, p.z * 1.72 - o.z * .72, r);   // mặt thấy được: nổi trước tâm mặt
      else {   // mặt khuất: đặt ngoài viền khối theo hướng của mặt đó trên màn hình (không chồng lên khối)
        const q = scr(o.x + (p.x - o.x) * 3, o.y + (p.y - o.y) * 3, o.z + (p.z - o.z) * 3, r), d = [q[0] - c0[0], q[1] - c0[1]], L = Math.hypot(d[0], d[1]) || 1;
        xy = [c0[0] + d[0] / L * rad(r), c0[1] + d[1] / L * rad(r)];
      }
      xy = keep(xy); e.hidden = false; e.classList.toggle('back', !front); e.style.transform = 'translate(' + xy[0].toFixed(1) + 'px,' + xy[1].toFixed(1) + 'px) translate(-50%,-50%)';
    });
    return false;
  }
  function keep(xy) {   // nhãn không ra khỏi vùng khối (đè thẻ lời/bàn phím) và không chui dưới cột nút hai bên
    const u = document.getElementById('rb-usable'), q = u && u.getBoundingClientRect(); if (!q || q.height < 60) return xy;
    let l = q.left + 16, rt = q.right - 16; const y = Math.max(q.top + 14, Math.min(q.bottom - 14, xy[1]));
    document.querySelectorAll('#rb-top-tools > *, #rb-voice').forEach((n) => {
      const b = n.getBoundingClientRect(); if (!b.width || y < b.top - 14 || y > b.bottom + 14) return;
      if (b.left > innerWidth / 2) rt = Math.min(rt, b.left - 15); else l = Math.max(l, b.right + 15);
    });
    return [Math.max(l, Math.min(rt, xy[0])), y];
  }
  const rad = (r) => { const a = scene.cube.cubies.find((q) => q.pos.join() === '1,0,0'), b = scene.cube.cubies.find((q) => q.pos.join() === '-1,0,0'), A = new THREE.Vector3(), B = new THREE.Vector3();
    a.group.getWorldPosition(A); b.group.getWorldPosition(B); const s = scr(A.x, A.y, A.z, r), t = scr(B.x, B.y, B.z, r);
    const u = scene.cube.cubies.find((q) => q.pos.join() === '0,1,0'), w = scene.cube.cubies.find((q) => q.pos.join() === '0,-1,0'); u.group.getWorldPosition(A); w.group.getWorldPosition(B);
    const s2 = scr(A.x, A.y, A.z, r), t2 = scr(B.x, B.y, B.z, r); return Math.max(Math.hypot(s[0] - t[0], s[1] - t[1]), Math.hypot(s2[0] - t2[0], s2[1] - t2[1])) * 1.2 + 14; };
  return {
    show(b) { on = !!b; root.hidden = !on; document.body.classList.toggle('rb-flabels-on', on); if (on && !off) off = scene.addTicker(update); else if (!on && off) { off(); off = null; } if (on) { update(); scene.hold(300); } },
    isOn: () => on
  };
}
