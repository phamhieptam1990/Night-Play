// Đom đóm ban đêm (cộng sáng, nhấp nháy, bay lượn chậm) đi theo máy quay + ảnh đốm sáng dùng chung. Nắng, sương, tia nắng nằm ở js/look/.
const dotTex = (THREE) => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
};
const FLY_COL = [[1.6, 2.1, 0.5], [1.2, 2.1, 0.7], [2.1, 1.9, 0.6]];

export function createFlies(THREE, scene, quality) {
  const tex = dotTex(THREE), N = quality.mobile ? 55 : 130, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), ph = new Float32Array(N), sp = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos.set([(Math.random() - 0.5) * 20, (Math.random() - 0.5) * 11, -9 + Math.random() * 14], i * 3); ph[i] = Math.random() * 6.28; sp[i] = 0.2 + Math.random() * 0.5; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const flies = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.24, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  flies.frustumCulled = false; flies.visible = false; scene.add(flies);
  return {
    tex,
    setNight(b) { flies.visible = !!b; },
    update(dt, t, camY, still) {
      flies.position.y = camY;
      if (!flies.visible) return;
      const c = g.attributes.color.array, a = g.attributes.position.array, k0 = still ? 0.2 : 1;
      for (let i = 0; i < N; i++) {
        const k = Math.max(0, Math.sin(t * (0.9 + sp[i]) + ph[i])), h = FLY_COL[i % 3];
        c[i * 3] = h[0] * k; c[i * 3 + 1] = h[1] * k; c[i * 3 + 2] = h[2] * k;
        a[i * 3] += Math.sin(t * sp[i] + ph[i]) * 0.25 * dt * k0; 
          a[i * 3 + 1] += (Math.cos(t * sp[i] * 0.8 + ph[i]) * 0.2 + 0.03) * dt * k0; a[i * 3 + 2] += Math.sin(t * 0.3 + ph[i] * 2) * 0.1 * dt * k0;
        if (a[i * 3 + 1] > 6) a[i * 3 + 1] = -6;
      }
      g.attributes.color.needsUpdate = true; g.attributes.position.needsUpdate = true;
    }
  };
}
