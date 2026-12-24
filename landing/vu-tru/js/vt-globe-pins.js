// Ghim thủ đô (cột sáng) + thành phố lớn (chấm sáng) trên địa cầu, kèm nhãn chữ HTML chiếu theo màn hình (ẩn khi ở mặt sau).
import * as THREE from 'three';
import { ll2v } from './vt-globe-lines.js';
import { cityName } from './vt-countries-data.js';

export function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(0.35, '#fff'); r.addColorStop(0.5, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
// khoảng dọc còn trống cho nhãn quần đảo: dưới tiêu đề (khi nút đang hiện), trên phụ đề
function bounds(h) {
  const an = document.documentElement.classList.contains('pd-an'), nav = !an && document.querySelector('.vt-navt:not([hidden]) span');
  const sub = document.querySelector('.vt-vsub:not([hidden]) span'), r = sub && sub.getBoundingClientRect();
  return [nav ? nav.getBoundingClientRect().bottom + 4 : 6, r && r.top > h * 0.3 ? r.top - 4 : h - 6];
}
export function createPins(mesh, size, THREE_cam) {
  const root = new THREE.Group(), tex = dotTexture(), host = document.createElement('div'); host.className = 'vt-glabels'; host.setAttribute('aria-hidden', 'true'); document.body.append(host);
  const iroot = new THREE.Group(); mesh.add(iroot); let isl = null, ipts = null; mesh.add(root); let items = [], t0 = 0; const R = size * 1.013, up = new THREE.Vector3(0, 1, 0), wp = new THREE.Vector3(), c0 = new THREE.Vector3(), tmp = new THREE.Vector3();
  const api = {
    // chấm đảo luôn hiện (mảnh); khi nước chủ quyền được chọn thì chấm to/sáng hơn
    islands(list) {
      isl = list; const pos = []; list.forEach((i) => { const v = ll2v(i.center[0], i.center[1], R); pos.push(v.x, v.y, v.z); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      ipts = new THREE.Points(g, new THREE.PointsMaterial({ size: 4, sizeAttenuation: false, map: tex, color: 0xd6f1ff, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
      ipts.renderOrder = 8; ipts.frustumCulled = false; iroot.add(ipts);
    },
    set(c, lang) {
      api.clear(); if (ipts) { ipts.material.size = c && c.id === 'VNM' ? 9 : 4; ipts.material.color.set(c && c.id === 'VNM' ? 0x78cdff : 0xd6f1ff); } if (!c) return; const pts = [];
      if (c.id === 'VNM' && isl) isl.forEach((i) => pts.push({ ll: i.center, name: i.label[lang] || i.label.en, cap: false, isl: true }));
      (c.cities || []).forEach((k) => pts.push({ ll: k.ll, name: cityName(k, lang), cap: !!k.cap }));
      pts.sort((a, b) => (b.isl ? 1 : 0) - (a.isl ? 1 : 0) || b.cap - a.cap);
      if (c.capital && c.capital.ll) { const i = pts.findIndex((p) => p.cap); const nm = c.capital[lang] || c.capital.en; if (i >= 0) pts[i].name = nm; else pts.push({ ll: c.capital.ll, name: nm, cap: true }); }
      const pos = [], col = [];
      pts.slice(0, 6 + (isl && c.id === 'VNM' ? isl.length : 0)).forEach((p) => {
        const v = ll2v(p.ll[0], p.ll[1], R); const lab = document.createElement('span'); lab.className = 'vt-glabel' + (p.cap ? ' vt-gcap' : '') + (p.isl ? ' vt-gisl' : ''); lab.textContent = p.name; host.append(lab);
        items.push({ v, lab, cap: p.cap, isl: p.isl });
        if (p.cap) { // cột sáng
          const g = new THREE.CylinderGeometry(0.0035 * size, 0.0035 * size, 0.12 * size, 8, 1, true); g.translate(0, 0.06 * size, 0);
          const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
          m.position.copy(v); m.quaternion.setFromUnitVectors(up, v.clone().normalize()); m.renderOrder = 7; m.userData.beam = true; root.add(m);
        }
        if (p.isl) return; pos.push(v.x, v.y, v.z); const k = p.cap ? [1, 0.85, 0.5] : [0.8, 0.95, 1]; col.push(...k);
      });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const pm = new THREE.Points(g, new THREE.PointsMaterial({ size: 11, sizeAttenuation: false, map: tex, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
      pm.renderOrder = 8; pm.frustumCulled = false; root.add(pm); t0 = performance.now();
    },
    clear() { if (ipts) { ipts.material.size = 4; ipts.material.color.set(0xd6f1ff); } items.forEach((i) => i.lab.remove()); items = []; while (root.children.length) { const o = root.children.pop(); o.geometry.dispose(); o.material.dispose(); } },
    update(camera, w, h, earthPos, show) {
      const k = Math.min(1, (performance.now() - t0) / 900);
      root.children.forEach((o) => { if (o.userData.beam) o.scale.y = Math.max(0.01, k); });
      const placed = [], lim = items.some((i) => i.isl) ? bounds(h) : [6, h - 6];
      for (const it of items) {
        wp.copy(it.v); mesh.localToWorld(wp); const nrm = tmp.copy(wp).sub(earthPos).normalize(), view = c0.copy(camera.position).sub(wp).normalize();
        const front = nrm.dot(view) > 0.14; wp.project(camera);
        const px = (wp.x * 0.5 + 0.5) * w, py = (-wp.y * 0.5 + 0.5) * h; let on = show && front && wp.z < 1 && k > 0.55;
        let x = 0, y = 0; // nhãn đảo lệch sang phía biển (x), chừa đất liền
        if (on) { // nhãn nằm trên chấm; nhãn quần đảo luôn kẹp trong màn, giữa hàng nút trên và phụ đề, nhãn sau xếp dưới nhãn trước
          const bw = it.lab.offsetWidth || 84, bh = it.lab.offsetHeight || 24;
          x = it.isl ? Math.min(Math.max(px - bw * 0.2, 6), w - bw - 6) : px - bw / 2; y = py - bh - (it.cap ? 18 : 10);
          const hit = () => placed.some((q) => x < q[2] + 6 && q[0] < x + bw + 6 && y < q[3] + 4 && q[1] < y + bh + 4);
          if (it.isl) { y = Math.max(y, lim[0]); if (hit()) y = Math.max(...placed.map((q) => q[3])) + 4; y = Math.min(y, lim[1] - bh); }
          if (hit()) on = false; else placed.push([x, y, x + bw, y + bh]); }
        it.lab.style.opacity = on ? '1' : '0';
        if (on) it.lab.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }
    },
    dispose() { api.clear(); host.remove(); mesh.remove(root); mesh.remove(iroot); }
  };
  return api;
}
