/* Vuốt vùng (V4): vùng N×N (3x3 mặc định) của MẶT CHÍNH (mặt hướng về camera nhất) phủ rộng ra ngoài khối ~20px;
 * vuốt bắt đầu ở hàng/cột nào thì xoay lớp đó, hướng vuốt quyết định chiều, lệch tới ±35° so với một trục của mặt vẫn nhận,
 * không cần trúng ô. Điểm bắt đầu chiếu lên mặt phẳng của mặt chính
 * (kể cả ngoài khối) rồi kẹp vào ô 3x3. API: createSwipeZones(canvas, scene, anim) -> { inside(x,y), plan(x0,y0,dx,dy) -> {move} | 'wait' | null }
 * (toạ độ clientX/Y). Người gọi (rb-input.js) tự bắn nước qua userMove để đi theo hàng đợi/bộ lọc/chế độ Tốc độ. */
import * as THREE from 'three';

const PAD = 20, TOL = Math.tan(35 * Math.PI / 180), AXES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((a) => new THREE.Vector3(...a));

export function createSwipeZones(canvas, scene, anim) {
  const cam = scene.camera, group = scene.cube.group, ray = new THREE.Raycaster();
  const toScreen = (local, r) => { const p = group.localToWorld(local.clone()).project(cam); return new THREE.Vector2((p.x + 1) / 2 * r.width, (1 - p.y) / 2 * r.height); };
  function inside(x, y) {   // trong hộp bao màn hình của khối, nới PAD
    const r = canvas.getBoundingClientRect(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) { const q = toScreen(new THREE.Vector3(i & 1 ? 1.5 : -1.5, i & 2 ? 1.5 : -1.5, i & 4 ? 1.5 : -1.5), r); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x);
      y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    const px = x - r.left, py = y - r.top; return px >= x0 - PAD && px <= x1 + PAD && py >= y0 - PAD && py <= y1 + PAD;
  }
  function mainFace() {
    const camL = group.worldToLocal(cam.position.clone()).normalize(); let n = AXES[0];
    AXES.forEach((a) => { if (a.dot(camL) > n.dot(camL)) n = a; }); return n;
  }
  function plan(x0, y0, dx, dy) {
    const len = Math.hypot(dx, dy); if (len < 9) return 'wait';
    const r = canvas.getBoundingClientRect(), n = mainFace();
    ray.setFromCamera(new THREE.Vector2((x0 - r.left) / r.width * 2 - 1, -((y0 - r.top) / r.height) * 2 + 1), cam);
    const o = group.worldToLocal(ray.ray.origin.clone()), d = group.worldToLocal(ray.ray.origin.clone().add(ray.ray.direction)).sub(o).normalize();
    const den = d.dot(n); if (Math.abs(den) < 1e-4) return null;
    const hit = o.add(d.multiplyScalar((1.5 - o.dot(n)) / den));   // chạm mặt phẳng của mặt chính
    const dm = window.RB.dim, N = dm.get(), k = (N - 1) / 2, lc = (v) => Math.max(0, Math.min(N - 1, Math.floor(v * N / 3 + N / 2))) - k;   // ô (N×N) theo đơn vị mảnh, kẹp vào mặt
    const pos = [0, 1, 2].map((i) => (Math.abs(n.getComponent(i)) > 0.5 ? n.getComponent(i) * k : lc(hit.getComponent(i))));
    const c0 = toScreen(new THREE.Vector3(0, 0, 0), r); let best = null;
    [0, 1, 2].filter((i) => Math.abs(n.getComponent(i)) < 0.5).forEach((i) => [1, -1].forEach((sgn) => {
      const t = new THREE.Vector3(); t.setComponent(i, sgn);
      const ts = toScreen(t.clone().multiplyScalar(1.5), r).sub(c0); ts.normalize();
      const along = (dx * ts.x + dy * ts.y) / len, perp = Math.abs(dx * -ts.y + dy * ts.x) / len;
      if (!best || along > best.along) best = { t, along, perp };
    }));
    if (!best || best.along <= 0 || best.perp / best.along > TOL) return len > 40 ? null : 'wait';   // chéo quá: chờ rõ hơn rồi bỏ
    const a = new THREE.Vector3().crossVectors(n, best.t), c = Math.round((pos[0] * a.x + pos[1] * a.y + pos[2] * a.z) * 2) / 2;
    return { move: anim.moveFor(a, c, 1) };
  }
  return { inside, plan };
}
