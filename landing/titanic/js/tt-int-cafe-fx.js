// W0b: hiệu ứng riêng Café Parisien — dây thường xuân (nhiều lá nhỏ, 1 mesh) leo giàn mắt cáo, vệt nắng xiên qua cửa sổ đổ lên sàn + tia nắng. Hàm: ivy, sunlight.
// ivy(K, stems, mat, n): stems = [[x,y0,z,y1,nx]] — thân leo từ y0 tới y1 trên mặt phẳng (z cố định) hoặc (x cố định khi vertical='x').
export function ivy(K, stems, mat, perStem = 56) {
  const T = K.THREE,
    pos = [],
    col = [],
    idx = [],
    pals = [[0.16, 0.36, 0.12], [0.22, 0.46, 0.16], [0.12, 0.28, 0.1], [0.28, 0.5, 0.2]];
  let s = 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647,
    o = new T.Object3D(),
    v = new T.Vector3(),
    L = [[0, 0.06], [0, 0], [-0.07, 0.05], [-0.04, 0.115], [0, 0.145], [0.04, 0.115], [0.07, 0.05]];   // lá tim mềm: tâm + 6 đỉnh viền
  stems.forEach(([x, y0, z, y1, axis]) => {
    for (let i = 0; i < perStem; i++) {
      const u = i / perStem,
        y = y0 + (y1 - y0) * u * (0.55 + 0.45 * r()),
        w = Math.sin(u * 9 + x) * 0.16 + (r() - 0.5) * 0.28,
        c = pals[(r() * 4) | 0],
        k = 0.34 + r() * 0.22;
      o.position.set(axis === 'x' ? x : x + w, y, axis === 'x' ? z + w : z + (r() - 0.5) * 0.04);
      o.rotation.set((r() - 0.5) * 0.9, axis === 'x' ? Math.PI / 2 + (r() - 0.5) * 0.9 : (r() - 0.5) * 0.9, r() * 6.283, 'YXZ');
      o.scale.setScalar(k);
      o.updateMatrix();
      const b = pos.length / 3;
      L.forEach(([a, c2]) => {
        v.set(a, c2, 0).applyMatrix4(o.matrix);
        pos.push(v.x, v.y, v.z);
        const sh = 0.85 + r() * 0.3;
        col.push(c[0] * sh, c[1] * sh, c[2] * sh);
      });
      for (let q = 1; q <= 6; q++) idx.push(b, b + q, b + (q % 6) + 1);
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return K.mesh(g, mat);
}
// sunlight: windows = [[x, ybot, ytop, zWall, halfWidth]] trên mạn z=zWall (nắng chiếu vào +z, xiên dọc x theo sx, độ dài theo kz);
// trả { patch, beam } (2 mesh cộng sáng) + hàm tod(t) chỉnh độ sáng
export function sunlight(K, wins, matPatch, matBeam, { sx = 0.5, kz = 1.4 } = {}) {
  const T = K.THREE,
    P = [],
    U = [],
    I = [],
    BP = [],
    BU = [],
    BI = [];
  const proj = (x, y, z) => [x + y * sx, 0.012, z + y * kz];
  wins.forEach(([x, yb, yt, zw, hw]) => {
    const a = proj(x - hw, yb, zw),
      b = proj(x + hw, yb, zw),
      c = proj(x + hw, yt, zw),
      d = proj(x - hw, yt, zw),
      n = P.length / 3;
    P.push(...a, ...b, ...c, ...d);
    U.push(0, 0, 1, 0, 1, 1, 0, 1);
    I.push(n, n + 1, n + 2, n, n + 2, n + 3);
    [[x - hw, a, d], [x + hw, b, c]].forEach(([wx, p0, p1]) => {
      const m = BP.length / 3;
      BP.push(wx, yb, zw, wx, yt, zw, ...p1.slice(0, 1), 0.02, p1[2], ...p0.slice(0, 1), 0.02, p0[2]);
      BU.push(0, 1, 1, 1, 1, 0, 0, 0);
      BI.push(m, m + 1, m + 2, m, m + 2, m + 3);
    });
  });
  const mk = (p, u, i, m, ro) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(i);
    const me = K.mesh(g, m);
    me.renderOrder = ro;
    return me;
  };
  const patch = mk(P, U, I, matPatch, 3),
    beam = mk(BP, BU, BI, matBeam, 4),
    st = K.setTod;
  K.setTod = (t) => {
    st(t);
    const k = t === 'day' ? 1 : t === 'dusk' ? 0.45 : 0;
    matPatch.opacity = 0.4 * k;
    matBeam.opacity = 0.3 * k;
    patch.visible = beam.visible = k > 0;
    K.g.userData.setTod = K.setTod;
  };
  return { patch, beam };
}
