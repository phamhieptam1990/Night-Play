// Chạm vào RMS Carpathia trong cảnh 3D (Đêm định mệnh, W6): raycast vào hộp bao lớn quanh tàu (và vùng chạm tròn ~60 px quanh tâm tàu trên màn hình để ngón tay dễ trúng)
// rồi mở thẻ thông tin (cùng nội dung tt-carpathia-i18n.js). Chạm ≠ kéo: chỉ tính khi ngón/chuột di chuyển < 10 px và dưới 0,6 giây.
import * as THREE from 'three';
import { h } from './tt-dom.js';
import { S } from './tt-state.js';
import { carpData } from './tt-carpathia-i18n.js';

export function createCarpTouch({ canvas, cam, root, getCarp }) {
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), proxy = new THREE.Mesh(new THREE.BoxGeometry(190, 46, 34), new THREE.MeshBasicMaterial({ visible: false })), c3 = new THREE.Vector3();
  proxy.position.set(0, 18, 0); let card = null, down = null, owner = null;
  const close = () => { card?.remove(); card = null; };
  function open() {
    const d = carpData(S.lang); close();
    card = h('aside', { class: 'tt-ccard tt-glass', role: 'dialog', 'aria-label': d.t }, h('div', { class: 'tt-ccard-h' }, h('b', null, d.t), h('button',
      { class: 'tt-nb', type: 'button', 'aria-label': d.close, onclick: close }, '×')),
      h('p', { class: 'tt-nnote' }, d.s), h('ul', { class: 'tt-nnote tt-ncarp-l' }, d.r.map(([k, v]) => h('li', null, h('b', null, k + ': '), v))), h('p', { class: 'tt-nnote' }, d.src));
    root.append(card);
  }
  function hit(e) {
    const carp = getCarp(); if (!carp || !carp.visible) return false; if (owner !== carp) { owner?.remove(proxy); carp.add(proxy); owner = carp; }
    const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam);
    if (ray.intersectObject(proxy).length) return true;
    carp.getWorldPosition(c3); c3.y += 12; c3.project(cam); if (c3.z > 1) return false;                                // vùng chạm tròn quanh tâm tàu trên màn hình
    return Math.hypot((c3.x * 0.5 + 0.5) * r.width - (e.clientX - r.left), (-c3.y * 0.5 + 0.5) * r.height - (e.clientY - r.top)) < 60;
  }
  const pd = (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const pu = (e) => { const d = down; down = null; if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10 && performance.now() - d.t < 600 && hit(e)) open(); };
  canvas.addEventListener('pointerdown', pd); canvas.addEventListener('pointerup', pu);
  return { close, open, isOpen: () => !!card, dispose() { close(); canvas.removeEventListener('pointerdown', pd); canvas.removeEventListener('pointerup', pu); owner?.remove(proxy); owner = null; } };
}
