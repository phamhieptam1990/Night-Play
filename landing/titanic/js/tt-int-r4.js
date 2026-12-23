// W0b vòng 4 (R1): chi tiết bổ sung cho 5 khu nội thất theo ảnh chuẩn. Dựng thủ tục, gộp mesh/instancing (không thêm draw call đáng kể).
//   rugBig(THREE)                      thảm Ba Tư tối hoạ tiết hoa-lá LỚN (không lặp ô nhỏ), trả vật liệu
//   acanthusCaps(K, mat, list, H)      vòng lá acanthus quanh đầu cột (Corinth)       list = [[x,y,z,ry,s]]
//   goldTrim(K, P, walls, H, pw)       gờ mạ vàng chia pa-nô tường (đứng + 2 thanh ngang), walls=[[x0,z0,x1,z1,nx,nz]]
//   diamondCeiling(K, mat, x0,z0,x1,z1,y,cell)  mảng trần nổi hình thoi (Jacobean)
//   reliefPanels(K, mat, gold, list)   pa-nô tường chạm nổi 3D khung lồng + núm     list = [[x,y,z,ry,w,h]]
//   stairBalcony(K, P, ...)            ban công cong tầng trên + cột/cửa gỗ tối phía sau (cầu thang lớn)
//   archAlcoves(K, frame, lattice, back, list) vòm mắt cáo lõm trên tường (café)
export function rugBig(T, k = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#1d0f0f';
  g.fillRect(0, 0, 512, 512);
  let s = 29;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647,
    cols = ['#6b2a26', '#8c5a3a', '#4a5f5a', '#b69a66', '#3a2330'];
  const leaf = (x, y, a, L, W, col, edge) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = col;
    g.strokeStyle = edge;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(W, L * 0.25, W * 1.1, L * 0.75, 0, L);
    g.bezierCurveTo(-W * 1.1, L * 0.75, -W, L * 0.25, 0, 0);
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(-1, L * 0.1, 2, L * 0.7);
    g.restore();
  };
  // viền ngoài + viền trong
  g.strokeStyle = '#b69a66';
  g.lineWidth = 8;
  g.strokeRect(20, 20, 472, 472);
  g.strokeStyle = '#6b2a26';
  g.lineWidth = 14;
  g.strokeRect(40, 40, 432, 432);
  g.strokeStyle = '#b69a66';
  g.lineWidth = 3;
  g.strokeRect(58, 58, 396, 396);
  // hoa-lá lớn: 5 chùm cuộn (acanthus) kích thước 70–110 px, màu lệch nhau
  [[140, 150], [372, 150], [256, 256], [140, 362], [372, 362]].forEach(([cx, cy], i) => {
    for (let k = 0; k < 7; k++) leaf(cx, cy, k * 0.9 + i, 78 + r() * 30, 26 + r() * 10, cols[(k + i) % 5], '#d8c08a');
    g.fillStyle = '#d8c08a';
    g.beginPath();
    g.arc(cx, cy, 13, 0, 7);
    g.fill();
    g.fillStyle = '#6b2a26';
    g.beginPath();
    g.arc(cx, cy, 7, 0, 7);
    g.fill();
  });
  for (let k = 0; k < 40; k++) leaf(70 + r() * 372, 70 + r() * 372, r() * 6.28, 20 + r() * 16, 7 + r() * 4, cols[(r() * 5) | 0], 'rgba(216,192,138,.5)');
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  const m = new T.MeshStandardMaterial({ map: t, roughness: 1 });
  m.color.setScalar(k);
  return m;
}
export function acanthusCaps(K, mat, list, H) {
  const T = K.THREE, parts = [], n = K.low ? 6 : 10;
  for (let ring = 0; ring < 2; ring++)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + ring * 0.3, rr = 0.2 + ring * 0.045, g = new T.ConeGeometry(0.075 - ring * 0.012, 0.3 + ring * 0.06, 4);
      g.scale(1, 1, 0.38);
      parts.push([g, Math.cos(a) * rr, H - 0.37 + ring * 0.11, -Math.sin(a) * rr, 0, a + Math.PI / 2]);
    }
  K.inst(K.merge(parts), mat, list);
}
export function goldTrim(K, P, walls, H, pw = 2.4) {
  // walls = [[x0,z0,x1,z1,nx,nz]]: thanh đứng chia pa-nô + 2 thanh ngang, gộp 1 mesh cho mọi tường
  const T = K.THREE, g = [], vh = H - 1.15;
  walls.forEach(([x0, z0, x1, z1, nx, nz]) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / pw)), ux = (x1 - x0) / len, uz = (z1 - z0) / len, ry = Math.atan2(-uz, ux);
    for (let i = 0; i <= n; i++) g.push([new T.BoxGeometry(0.06, vh, 0.035), x0 + ux * (i / n) * len + nx * 0.2, 0.45 + vh / 2, z0 + uz * (i / n) * len + nz * 0.2, 0, ry]);
    [0.45, H - 0.72].forEach((y) => g.push([new T.BoxGeometry(len, 0.05, 0.035), (x0 + x1) / 2 + nx * 0.2, y, (z0 + z1) / 2 + nz * 0.2, 0, ry]));
  });
  K.mesh(K.merge(g), P.goldMetal);
}
export function diamondCeiling(K, mat, x0, z0, x1, z1, y, cell = 8) {
  const T = K.THREE, gs = [], nx = Math.max(1, Math.round((x1 - x0) / cell)), nz = Math.max(1, Math.round((z1 - z0) / cell)), sx = (x1 - x0) / nx, sz = (z1 - z0) / nz;
  const hx = sx * 0.4, hz = sz * 0.4, L = Math.hypot(hx, hz);
  const edge = new T.BoxGeometry(L, 0.15, 0.14), ring = new T.TorusGeometry(Math.min(sx, sz) * 0.16, 0.04, 4, 16);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const cx = x0 + (i + 0.5) * sx, cz = z0 + (j + 0.5) * sz;
      [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sa, sb]) => gs.push([edge, cx + (sa * hx) / 2, y, cz + (sb * hz) / 2, 0, Math.atan2(-sb * hz, -sa * hx)]));
      gs.push([ring, cx, y, cz, Math.PI / 2, 0]);
    }
  return K.mesh(K.merge(gs), mat);
}
export function reliefPanels(K, mat, gold, list) {
  const T = K.THREE, parts = [], knobs = [];
  list.forEach(([x, y, z, ry, w, h]) => {
    const c = Math.cos(ry), s = Math.sin(ry), P = (u, v, d) => [x + c * u + s * d, y + v, z - s * u + c * d];
    [[w, h, 0.035, 0], [w * 0.82, h * 0.82, 0.03, 0.035], [w * 0.62, h * 0.62, 0.03, 0.065]].forEach(([ww, hh, dd, off]) => {
      const p = P(0, h / 2, off + dd / 2);
      parts.push([new T.BoxGeometry(ww, hh, dd), p[0], p[1], p[2], 0, ry]);
    });
    const k = P(0, h / 2, 0.11);
    knobs.push([new T.SphereGeometry(Math.min(w, h) * 0.05, 8, 6).scale(1, 1.3, 0.6), k[0], k[1], k[2], 0, ry]);
    [[w * 0.84, 0.03, 0, h * 0.41], [w * 0.84, 0.03, 0, -h * 0.41], [0.03, h * 0.82, w * 0.42, 0], [0.03, h * 0.82, -w * 0.42, 0]].forEach(([bw, bh, du, dv]) => {
      const q = P(du, h / 2 + dv, 0.04);
      knobs.push([new T.BoxGeometry(bw, bh, 0.02), q[0], q[1], q[2], 0, ry]);
    });
  });
  K.mesh(K.merge(parts), mat);
  K.mesh(K.merge(knobs), gold);
}
export function stairBalcony(K, P, list) {
  // ban công cong tầng trên: list = [[x, y, z, r, dir]]: nửa vòng cung lan can gụ đặc có gờ gỗ + gờ đồng chân (dir=-1 lồi về phía -x)
  const T = K.THREE, seg = K.low ? 12 : 22, mats = P.mahoganyDark.clone(), parts = [], rims = [];
  mats.side = T.DoubleSide;
  list.forEach(([x, y, z, r, dir]) => {
    const wall = new T.CylinderGeometry(r, r, 0.95, seg, 1, true, dir > 0 ? 0 : Math.PI, Math.PI);
    parts.push([wall, x, y + 0.475, z]);
    [[0.98, 0.07], [0.04, 0.12]].forEach(([h, tube]) => {
      const t = new T.TorusGeometry(r, tube, 5, seg, Math.PI);
      t.rotateX(Math.PI / 2);
      rims.push([t, x, y + h, z, 0, dir > 0 ? Math.PI / 2 : -Math.PI / 2]);
    });
  });
  K.mesh(K.merge(parts), mats);
  K.mesh(K.merge(rims), P.woodRail);
}
export function archAlcoves(K, frame, lattice, back, list) {
  // list = [[x, y0, z, nz, r]]: vòm bán nguyệt gờ trắng + nền mắt cáo lõm (nz = hướng VÀO phòng)
  const T = K.THREE, ring = [], disc = [], bk = [];
  list.forEach(([x, y0, z, nz, r]) => {
    const t = new T.TorusGeometry(r, 0.055, 5, K.low ? 12 : 20, Math.PI);
    ring.push([t, x, y0 + r, z + nz * 0.05]);
    ring.push([new T.BoxGeometry(0.1, r, 0.07).translate(0, r / 2, 0), x - r, y0, z + nz * 0.05]);
    ring.push([new T.BoxGeometry(0.1, r, 0.07).translate(0, r / 2, 0), x + r, y0, z + nz * 0.05]);
    ring.push([new T.BoxGeometry(0.16, 0.2, 0.1), x, y0 + r * 2, z + nz * 0.06]);
    const d = new T.CircleGeometry(r, K.low ? 12 : 20, 0, Math.PI);
    disc.push([d, x, y0 + r, z + nz * 0.025, 0, nz > 0 ? 0 : Math.PI], [new T.PlaneGeometry(r * 2, r), x, y0 + r / 2, z + nz * 0.025, 0, nz > 0 ? 0 : Math.PI]);
    bk.push([d.clone(), x, y0 + r, z + nz * 0.012, 0, nz > 0 ? 0 : Math.PI], [new T.PlaneGeometry(r * 2, r), x, y0 + r / 2, z + nz * 0.012, 0, nz > 0 ? 0 : Math.PI]);
  });
  K.mesh(K.merge(ring), frame);
  const bm = back.clone();
  bm.color.set('#a9a396');
  K.mesh(K.merge(bk), bm);
  const lm = lattice.clone();
  lm.map = lattice.map.clone();
  lm.map.needsUpdate = true;
  lm.map.wrapS = lm.map.wrapT = T.RepeatWrapping;
  lm.map.repeat.set(2, 1);
  lm.side = T.DoubleSide;
  K.mesh(K.merge(disc), lm);
}
