// Tổ cắt ngang trong cảnh: một tấm đứng ở z=-5 (texture từ ld-nestpaint), vài chục chấm "kiến/mối" chạy dọc đường hầm, danh sách buồng để giao diện đặt nút chạm.
import { paintNest, nestFrame, NW, LAYOUT } from './ld-nestpaint.js';

export function createNests(THREE, scene, quality, dotTex) {
  const cache = {};
  let cur = null,
    mesh = null,
    pts = null,
    pdata = [];
  const ppu = quality.mobile ? 44 : 60,
    Z = -5;
  function clearPts() {
    if (pts) {
      scene.remove(pts);
      pts.geometry.dispose();
      pts.material.dispose();
      pts = null;
    }
    pdata = [];
  }
  function build(sp) {
    const { canvas, rooms, tun } = paintNest(sp, ppu),
      { top, bot, H } = nestFrame(sp),
      tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(NW, H),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.04, depthWrite: false, fog: false, toneMapped: false })
    );
    m.position.set(0, (top + bot) / 2, Z);
    m.frustumCulled = false;
    return { m, rooms, tun, sp, tex };
  }
  return {
    show(sp) {
      if (cur && (!sp || cur.sp.id !== sp.id)) {
        scene.remove(cur.m);
        clearPts();
        cur = null;
      }
      if (!sp || !sp.nest || !LAYOUT[sp.id] || cur) return cur;
      cur = cache[sp.id] ||= build(sp);
      scene.add(cur.m);
      const col = LAYOUT[sp.id].ants;
      if (col && cur.tun.length) {
        const N = quality.mobile ? 36 : 70,
          g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
        pts = new THREE.Points(
          g,
          new THREE.PointsMaterial({ map: dotTex, color: col, size: quality.mobile ? 7 : 8, sizeAttenuation: false, transparent: true, depthWrite: false })
        );
        pts.frustumCulled = false;
        scene.add(pts);
        for (let i = 0; i < N; i++)
          pdata.push({ p: cur.tun[i % cur.tun.length], t: Math.random(), v: (0.05 + Math.random() * 0.08) * (Math.random() < 0.5 ? 1 : -1) });
      }
      return cur;
    },
    update(dt) {
      if (!pts) return;
      const a = pts.geometry.attributes.position;
      pdata.forEach((d, i) => {
        d.t += d.v * dt;
        if (d.t > 1 || d.t < 0) {
          d.v = -d.v;
          d.t = Math.min(1, Math.max(0, d.t));
        }
        const seg = d.p.length - 1,
          f = d.t * seg,
          k = Math.min(seg - 1, Math.floor(f)),
          u = f - k,
          A = d.p[k],
          B = d.p[k + 1];
        a.setXYZ(i, A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, Z + 0.1);
      });
      a.needsUpdate = true;
    },
    get current() {
      return cur;
    },
    get rooms() {
      return cur ? cur.rooms : [];
    }
  };
}
