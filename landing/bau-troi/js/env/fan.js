// Lưới hình quạt dùng cho đất và biển mây: hàng dày gần máy, rộng dần ra xa.
export function fan(THREE, cols, rows, far) {
  const pos = new Float32Array((cols + 1) * (rows + 1) * 3), idx = [];
  for (let j = 0, k = 0; j <= rows; j++) for (let i = 0; i <= cols; i++, k += 3) {
    const t = j / rows, z = 18 - Math.pow(t, 2.2) * far, half = 26 + (18 - z) * 1.2, u = (i / cols) * 2 - 1; pos.set([u * half, 0, z], k);
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
