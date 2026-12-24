// Vết bò trên bùn: dải mỏng bám theo nền, ảnh vẽ bằng canvas (hai hàng lỗ chân + rãnh giữa).
function trackTexture(THREE) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(27, 0, 10, 256);
  x.fillStyle = 'rgba(255,255,255,.9)';
  for (let y = 8; y < 256; y += 22) for (const [px, dy] of [[14, 0], [50, 11]]) { x.beginPath(); x.ellipse(px, y + dy, 6, 8, 0, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping;
  return t;
}
export function createTracks(THREE, patch, h, rnd) {
  const pos = [], uv = [], idx = [], W = 0.2;
  const starts = [[-7, 8], [5, 4], [-2, -6], [11, -2], [-12, -9]];
  for (const [sx, sz] of starts) {
    let x = sx, z = sz, a = rnd() * 6.28, turn = 0, len = 0;
    for (let i = 0; i < 90; i++) {
      const nx = -Math.sin(a), nz = Math.cos(a), base = pos.length / 3;
      for (const s of [-1, 1]) { const px = x + nx * W * s, pz = z + nz * W * s; pos.push(px, h(px, pz) + 0.035, pz); uv.push(s < 0 ? 0 : 1, len / 1.6); }
      if (i) idx.push(base - 2, base - 1, base, base - 1, base + 1, base);
      turn = turn * 0.9 + (rnd() - 0.5) * 0.09; a += turn; x += Math.cos(a) * 0.22; z += Math.sin(a) * 0.22; len += 0.22;
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const tex = trackTexture(THREE);
  const mat = new THREE.MeshBasicMaterial({ color: 0x000000, map: tex, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3 });
  mat.userData.tex = tex;
  return new THREE.Mesh(g, patch(mat));
}
