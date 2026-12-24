// Sân khấu phim: đặt con vật vào môi trường (trên mặt đất theo heightAt), đường đi vòng rộng, hạt trôi quanh, đèn khoá/đèn viền riêng cho phim.
// opts: { motes: { color, opacity }, light(depth) → { key, rim, keyColor, rimColor }, ceiling(depth, len) → y tối đa,
//   hosts: { <plan.host>: (THREE, spot, floor) → { obj, height, center(), radius, top, seat, lift, update(dt, t, still), dispose() } } }
export function createStage(THREE, scene, camera, opts) {
  const rig = new THREE.Group(), key = new THREE.DirectionalLight(0xffffff, 1), rim = new THREE.DirectionalLight(0x9fd8ff, 1);
  rig.add(key, rim, key.target, rim.target);
  const N = 260, seed = new Float32Array(N * 3), pos = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) seed[i] = Math.random();
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  const g = dot.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  const mat = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dot), size: 0.01, color: opts.motes.color, transparent: true, opacity: opts.motes.opacity,
    depthWrite: false, blending: THREE.AdditiveBlending });
  const motes = new THREE.Points(geo, mat); motes.frustumCulled = false;
  let host = null, sub = null, around = null, floorAt = () => null, path = null, drift = 0, box = 1;
  // máy quay tránh cả vật làm tổ (không chui vào giữa nó che mất con vật)
  const floor = (x, z) => {
    const f = floorAt(x, z), m = host?.center();
    return m && Math.hypot(x - m.x, z - m.z) < host.radius ? Math.max(f ?? m.y, m.y + host.height * host.top) : f;
  };
  // chỗ đất thoáng nhất gần giữa sân (đỉnh cao nhất quanh đó thấp nhất)
  function clearSpot(rad) {
    let best = null;
    for (let x = -5; x <= 5; x += 1.25) for (let z = -9; z <= 1; z += 1.25) {
      const h = floorAt(x, z); if (h == null) return null;
      let top = h, low = h;
      for (let a = 0; a < 8; a++) for (const r of [rad * 0.5, rad, rad * 2]) {
        const v = floorAt(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r); if (v != null) { top = Math.max(top, v); low = Math.min(low, v); }
      }
      const score = (top - h) * 2 + (h - low) + (Math.abs(x) + Math.abs(z + 5)) * 0.03;
      if (!best || score < best.score) best = { x, z, y: h, score };
    }
    return best;
  }
  const maxAround = (x, z, r) => {
    let m = null;
    for (let a = 0; a < 16; a++) for (const k of [0, 0.5, 1]) { const v = floorAt(x + Math.cos(a * 0.393) * r * k, z + Math.sin(a * 0.393) * r * k); if (v != null && (m == null || v > m)) m = v; }
    return m;
  };
  return {
    floor,
    enter(subject, plan, env, depth) {
      sub = subject; floorAt = env?.heightAt ? (x, z) => env.heightAt(x, z) : () => null;
      scene.add(sub.root, motes, rig);
      const L = sub.length, ground = plan.floor, hover = plan.hover;
      const lit = opts.light(depth, plan);
      key.intensity = lit.key; rim.intensity = lit.rim; if (plan.light) [key.intensity, rim.intensity] = plan.light;
      key.color.set(lit.keyColor); rim.color.set(lit.rimColor);
      // plan.spot (khu trên cạn): thế giới chỉ chỗ đứng { x, y (mặt đất/cành, hoặc tâm thân khi ở trên không), z, yaw }
      if (ground || hover || plan.spot) {
        const s = plan.spot || clearSpot(Math.max(0.6, L)) || { x: 0, z: -5, y: null };
        const air = plan.spot && !ground && !hover;
        const y = s.y == null ? -1 : air ? s.y : s.y + (hover ? sub.height * 0.62 + L * 0.35 : -sub.box.min[1] - sub.height * 0.02);
        sub.root.position.set(s.x, y, s.z); sub.root.rotation.y = s.yaw ?? -0.5; path = null;
        const make = opts.hosts?.[plan.host];
        if (make && s.y != null) {   // vật làm tổ ngay dưới bụng, đàn lượn sát trên đó
          host = make(THREE, { x: s.x, y: s.y, z: s.z }, floor);
          scene.add(host.obj); sub.root.position.y = s.y + host.height * host.seat + sub.height * host.lift;
        }
      } else {
        // vòng đi không quá rộng để con vật lớn không lạc vào vách phía xa
        const R = Math.max(2.4, Math.min(12, L * 1.7)), cz = -5 - R, top = maxAround(0, cz, R);
        let y = top == null ? 0 : top + Math.max(1.1, L * 0.42);
        if (plan.nearFloor && top != null) y = top + L * 0.5;
        y = Math.min(Math.max(y, top == null ? 0 : -1.2), opts.ceiling(depth, L));
        path = { cx: 0, cz, R, a: Math.PI / 2, y, v: Math.min(1.5, 0.1 + L * 0.085) };
        sub.root.position.set(0, y, -5); sub.root.rotation.y = 0;
        if (plan.calm) { path = null; sub.root.rotation.y = -0.5; }   // đứng tại chỗ xa, không đi vòng về phía máy quay
      }
      // gom vật trên mặt đất quanh chỗ quay để xoay 360° không thấy đất trống
      const inner = path ? 0 : Math.max(0.9, L * 1.2 + 0.4), mid = path || sub.root.position;
      around = env; env?.focus?.({ x: path ? path.cx : mid.x, z: path ? path.cz : mid.z, inner, outer: inner + (path ? path.R + 7 : 8), cap: Math.max(0.22, Math.min(1.4, L * 0.3)) });
      box = Math.max(0.5, L * 3); drift = 0; mat.size = Math.min(0.09, 0.004 + L * 0.006);
      sub.root.updateMatrixWorld(true);
    },
    update(dt, t, motion) {
      if (!sub) return;
      const r = sub.root;
      host?.update(dt, t, motion < 0.5);
      if (path && motion > 0.5) {
        path.a -= (path.v / path.R) * dt;
        r.position.set(path.cx + Math.cos(path.a) * path.R, path.y + Math.sin(t * 0.45) * sub.length * 0.03, path.cz + Math.sin(path.a) * path.R);
        r.rotation.y = Math.PI / 2 - path.a;                 // mũi (+x) theo tiếp tuyến đường đi
        r.rotation.z = Math.sin(t * 0.6) * 0.025;
      } else if (!path && sub.length) r.position.y += Math.sin(t * 0.9) * sub.length * 0.0004 * motion;
      r.updateMatrixWorld(true);
      drift += (path ? path.v : 0.02 + sub.length * 0.03) * dt * motion;
      for (let i = 0; i < N; i++) {
        const fx = (((seed[i * 3] - drift / box) % 1) + 1) % 1, fy = (((seed[i * 3 + 1] - (t * 0.012 * motion)) % 1) + 1) % 1;
        pos[i * 3] = (fx - 0.5) * box * 1.6; pos[i * 3 + 1] = (fy - 0.5) * box; pos[i * 3 + 2] = (seed[i * 3 + 2] - 0.5) * box * 1.4;
      }
      geo.attributes.position.needsUpdate = true; motes.position.copy(r.position); motes.quaternion.copy(r.quaternion);
      const c = camera.position, p = r.position;
      key.position.set(c.x, c.y + sub.length * 0.6 + 0.5, c.z); key.target.position.copy(p);
      rim.position.set(2 * p.x - c.x, p.y + sub.length + 1, 2 * p.z - c.z); rim.target.position.copy(p);
    },
    leave() { host?.dispose(); host = null; around?.focus?.(null); around = null; motes.removeFromParent(); rig.removeFromParent(); sub = null; path = null; }
  };
}
