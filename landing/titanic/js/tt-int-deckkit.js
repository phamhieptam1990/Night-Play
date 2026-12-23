// Bộ dựng boong ngoài trời (boong thuyền, đuôi, giếng, cầu tàu): lan can, ống khói, xuồng cứu sinh + cổ cần quay (davit), hơi/khói, cờ, ô cửa sổ sáng đèn, thành tàu bên dưới.
// Mọi vật lặp dùng InstancedMesh/hợp nhất geometry; vật liệu thủ tục (không tài sản ngoài). Dùng với make3() của tt-int-kit3.js. Hệ trục tàu: +x mũi, +z mạn phải.
const cvs = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};
export function deckKit(T, K) {
  const M = K.mats,
    X = K.X,
    low = K.low,
    D = {};
  const S = (o) => new T.MeshStandardMaterial(o);
  const clock = () => performance.now() / 1000;
  D.rep = (mat, rx, ry) => {
    const m = mat.clone();
    m.map = M.rep(mat.map, rx, ry);
    return m;
  };
  D.m = {
    funnel: S({ color: '#c9902f', roughness: 0.62, metalness: 0.05 }),
    funnelTop: S({ color: '#17181a', roughness: 0.7 }),
    boatHull: S({ color: '#d9d2bc', roughness: 0.68 }),
    boatCover: S({ color: '#bdb597', roughness: 0.95, side: T.DoubleSide }),
    white: S({ color: '#e6e1d2', roughness: 0.75 }),
    hullBlk: S({ color: '#15171b', roughness: 0.6, metalness: 0.15 }),
    glow: S({ color: '#161d22', emissive: '#ffb060', emissiveIntensity: 0.2, roughness: 0.6 }),
    flag: S({ color: '#c8b8a0', roughness: 1, side: T.DoubleSide })
  };
  // lan can: trụ đồng + tay vịn gỗ + 2 thanh ngang; (x0,z0)-(x1,z1) song song một trục
  const posts = [];
  D.rail = (x0, z0, x1, z1, h = 1.08, step = 1.4, y = 0) => {
    const len = Math.hypot(x1 - x0, z1 - z0),
      a = Math.atan2(-(z1 - z0), x1 - x0),
      cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2;
    for (let d = 0; d <= len + 0.01; d += step) posts.push([x0 + ((x1 - x0) * d) / len, y, z0 + ((z1 - z0) * d) / len, 0, h]);
    K.box(len, 0.07, 0.1, M.pine, cx, y + h, cz, a);
    [0.3, 0.62].forEach((f) => K.box(len, 0.025, 0.025, M.brass, cx, y + h * f, cz, a));
  };
  D.flushRails = () => {
    if (posts.length) K.inst(new T.CylinderGeometry(0.025, 0.03, 1, 6).translate(0, 0.5, 0), M.brass, posts.map(([x, y, z, r, h]) => [x, y, z, r, h]));
    // InstancedMesh chỉ co đều: dùng chiều cao 1,08 chuẩn
  };
  // ống khói: thân bầu dục màu be, đai đen trên miệng, đai gia cố, dây néo (LineSegments), ống xả hơi; dummy = ống giả (không khói)
  D.funnel = (x, z, y0, y1, dummy) => {
    const g = new T.Group();
    g.position.set(x, 0, z);
    K.g.add(g);
    const seg = low ? 16 : 28,
      body = new T.CylinderGeometry(3.3, 3.55, y1 - y0 - 2.6, seg, 1, true);
    body.scale(1.0, 1, 0.86);
    const m1 = new T.Mesh(body, D.m.funnel);
    m1.position.y = y0 + (y1 - y0 - 2.6) / 2;
    m1.material = D.m.funnel.clone();
    m1.material.side = T.DoubleSide;
    g.add(m1);
    const top = new T.CylinderGeometry(3.3, 3.3, 2.6, seg, 1, true);
    top.scale(1.0, 1, 0.86);
    const m2 = new T.Mesh(top, D.m.funnelTop);
    m2.position.y = y1 - 1.3;
    m2.material = D.m.funnelTop.clone();
    m2.material.side = T.DoubleSide;
    g.add(m2);
    const rim = new T.Mesh(new T.TorusGeometry(3.28, 0.08, 5, seg), X.steelBlack);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1, 0.86, 1);
    rim.position.y = y1;
    g.add(rim);
    [0.28, 0.62].forEach((f) => {
      const b = new T.Mesh(new T.TorusGeometry(3.38 + (1 - f) * 0.1, 0.07, 5, seg), X.paintCream);
      b.rotation.x = Math.PI / 2;
      b.scale.set(1, 0.86, 1);
      b.position.y = y0 + (y1 - y0) * f;
      g.add(b);
    });
    const ln = [],
      ys = y0 + (y1 - y0) * 0.62;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283 + 0.4;
      ln.push(Math.cos(a) * 3.4, ys, Math.sin(a) * 2.95, Math.cos(a) * 10, y0 + 0.2, Math.sin(a) * 9);
      ln.push(Math.cos(a) * 3.35, y0 + (y1 - y0) * 0.9, Math.sin(a) * 2.9, Math.cos(a + 0.18) * 12, y0 + 0.3, Math.sin(a + 0.18) * 10.5);   // tầng dây néo trên
    }
    const lg = new T.BufferGeometry();
    lg.setAttribute('position', new T.Float32BufferAttribute(ln, 3));
    g.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x1a1a1c })));
    if (!dummy) K.cyl(0.07, 0.07, (y1 - y0) * 0.78, 6, X.paintCream, -3.5, y0, 0, g);
    return g;
  };
  // hơi/khói từ miệng ống khói: Points mờ, cập nhật mỗi khung hình qua onBeforeRender (không cần vòng lặp của engine)
  D.smoke = (list) => {
    const n = low ? 14 : 26,
      N = n * list.length,
      pos = new Float32Array(N * 3),
      geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const [c, cx] = cvs(64, 64),
      gr = cx.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, 'rgba(255,255,255,0.9)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = gr;
    cx.fillRect(0, 0, 64, 64);
    const mat = new T.PointsMaterial({ map: new T.CanvasTexture(c), color: '#3a3a3e', size: 7, transparent: true, opacity: 0.4, depthWrite: false, fog: false });
    const pts = new T.Points(geo, mat);
    pts.frustumCulled = false;
    pts.renderOrder = 4;
    pts.onBeforeRender = () => {
      const t = clock();
      let i = 0;
      list.forEach(([x, y, z], k) => {
        for (let j = 0; j < n; j++, i++) {
          const a = (t * 0.07 + j / n + k * 0.31) % 1;
          pos[i * 3] = x - a * 55 + Math.sin(a * 7 + j) * 1.4;
          pos[i * 3 + 1] = y + a * 13 + Math.sin(j) * 0.4;
          pos[i * 3 + 2] = z + Math.cos(a * 5 + j * 1.7) * (1 + a * 3);
        }
      });
      geo.attributes.position.needsUpdate = true;
      mat.size = 6 + 2 * Math.sin(t * 0.5);
    };
    K.g.add(pts);
    D.smokeMat = mat;
    return pts;
  };
  // cờ ở cột: lá cờ sóng bằng cách dịch đỉnh trong onBeforeRender
  D.flag = (x, y, z, w = 1.8, h = 1.1, col = '#a9302a', ensign = false) => {
    const geo = new T.PlaneGeometry(w, h, 8, 3);
    geo.translate(w / 2, 0, 0);
    const base = geo.attributes.position.array.slice(),
      mat = D.m.flag.clone();
    mat.color.set(col);
    if (ensign) {
      const [c, g] = cvs(256, 128);
      g.fillStyle = '#b3242a';
      g.fillRect(0, 0, 256, 128);
      g.fillStyle = '#1c2b5e';
      g.fillRect(0, 0, 120, 62);
      g.strokeStyle = '#fff';
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(0, 0); g.lineTo(120, 62); g.moveTo(120, 0); g.lineTo(0, 62); g.moveTo(60, 0); g.lineTo(60, 62); g.moveTo(0, 31); g.lineTo(120, 31);
      g.stroke();
      g.strokeStyle = '#b3242a';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(60, 0); g.lineTo(60, 62); g.moveTo(0, 31); g.lineTo(120, 31);
      g.stroke();
      mat.map = new T.CanvasTexture(c);
      mat.map.colorSpace = T.SRGBColorSpace;
      mat.color.set('#ffffff');
    }
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.y = Math.PI;
    m.onBeforeRender = () => {
      const p = geo.attributes.position,
        t = clock() * 3.2;
      for (let i = 0; i < p.count; i++) {
        const u = base[i * 3] / w;
        p.setZ(i, Math.sin(u * 6 - t) * 0.12 * u);
      }
      p.needsUpdate = true;
    };
    K.g.add(m);
    return m;
  };
  // vệt nước đuôi: dải hình thang bọt trắng loe dần ra phía sau, cuộn theo thời gian (onBeforeRender); y = mặt nước trong toạ độ khu
  D.wake = (x0, y, len, w0 = 9, w1 = 50) => {
    const [c, g] = cvs(256, 256);
    g.clearRect(0, 0, 256, 256);
    let s = 3;
    for (let i = 0; i < (low ? 260 : 520); i++) {
      s = (s * 16807) % 2147483647;
      const u = (s % 1000) / 1000,
        v = ((s >> 5) % 1000) / 1000,
        mid = 1 - Math.abs(u - 0.5) * 2;
      g.fillStyle = `rgba(255,255,255,${0.12 + 0.5 * mid * mid * (0.4 + (i % 5) / 8)})`;
      g.fillRect(u * 256, v * 256, 1.5 + (i % 3), 14 + (s % 40));
    }
    const tx = new T.CanvasTexture(c);
    tx.wrapT = T.RepeatWrapping;
    tx.repeat.set(1, 5);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute([x0, y, -w0 / 2, x0, y, w0 / 2, x0 - len, y, -w1 / 2, x0 - len, y, w1 / 2], 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
    geo.setIndex([0, 2, 1, 1, 2, 3]);
    const mat = new T.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.85, depthWrite: false, fog: false, side: T.DoubleSide });
    const m = new T.Mesh(geo, mat);
    m.renderOrder = 2;
    m.frustumCulled = false;
    m.onBeforeRender = () => {
      tx.offset.y = -clock() * 0.35;
    };
    K.g.add(m);
    D.wakeMat = mat;
    return m;
  };
  // mặt cắt thành tàu bên dưới boong (đen, viền trắng) để nhìn xuống thấy thân tàu thay vì biển trơn; hai mạn
  D.hullSides = (x0, x1, zhalf, ytop) => {
    [-1, 1].forEach((s) => {
      const L = x1 - x0,
        m = K.mesh(new T.PlaneGeometry(L, ytop + 0.5), D.m.hullBlk, (x0 + x1) / 2, -ytop / 2 + 0.2, s * zhalf, s > 0 ? 0 : Math.PI);
      m.material = D.m.hullBlk.clone();
      m.material.side = T.DoubleSide;
      K.box(L, 0.12, 0.1, D.m.white, (x0 + x1) / 2, -0.2, s * (zhalf + 0.02));
    });
  };
  // cửa sổ sáng đèn (thượng tầng): list [x,y,z,ry]; kính be ban ngày, sáng ấm ban đêm
  D.windows = (list, w = 0.8, h = 0.95) => {
    K.R.emissiveMats.push(D.m.glow);
    K.inst(new T.PlaneGeometry(w, h), D.m.glow, list);
    // khung cửa sổ sơn trắng (4 thanh) + thanh giữa: cửa sổ vuông tối có khung như ảnh 1912
    const o = (w + 0.08) / 2, fr = (g, f) => K.inst(g, D.m.white, list.flatMap(([x, y, z, ry]) => f(x, y, z, ry)));
    fr(new T.BoxGeometry(w + 0.16, 0.08, 0.07), (x, y, z, ry) => [[x, y + h / 2 + 0.02, z, ry], [x, y - h / 2 - 0.02, z, ry]]);
    fr(new T.BoxGeometry(0.08, h, 0.07), (x, y, z, ry) => [[x + Math.cos(ry) * o, y, z - Math.sin(ry) * o, ry], [x - Math.cos(ry) * o, y, z + Math.sin(ry) * o, ry], [x, y, z, ry]]);
  };
  // xuồng cứu sinh: hull (nửa elip nhọn hai đầu) + vải bạt + cổ cần quay đôi + số trên mạn; list [{n,x,z,s(+1 phải/-1 trái),col}]
  const boatGeo = (L, W, Dp, cover) => {
    const g = cover ? new T.SphereGeometry(1, low ? 10 : 16, 6, 0, 6.2832, 0, Math.PI / 2) : new T.SphereGeometry(1, low ? 10 : 16, 7, 0, 6.2832, Math.PI / 2, Math.PI / 2);
    g.scale(L, cover ? Dp * 0.42 : Dp, W);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = Math.min(1, Math.abs(p.getX(i)) / L);
      p.setZ(i, p.getZ(i) * (1 - 0.62 * u * u * u));
      p.setY(i, p.getY(i) + 0.4 * u * u * u);
    }
    g.computeVertexNormals();
    return g;
  };
  D.boats = (list) => {
    const wood = list.filter((b) => !b.col),
      col = list.filter((b) => b.col),
      Y = 1.9,
      tr = (a) => a.map((b) => [b.x, Y + (b.y || 0), b.z, b.s > 0 ? 0 : Math.PI, 1]);
    K.inst(boatGeo(4.55, 1.2, 1.25, false), D.m.boatHull, tr(wood));
    K.inst(boatGeo(4.5, 1.15, 1.25, true), D.m.boatCover, tr(wood).map((t) => [t[0], t[1] - 0.04, t[2], t[3], 1]));
    // thuyền gấp (canvas gấp): thấp hơn, vải cuốn lên hai bên
    K.inst(boatGeo(4.05, 1.05, 0.7, false), D.m.boatHull, col.map((b) => [b.x, Y - 0.45 + (b.y || 0), b.z, 0, 1]));
    K.inst(boatGeo(4.0, 1.0, 0.7, true), D.m.boatCover, col.map((b) => [b.x, Y - 0.48 + (b.y || 0), b.z, 0, 1]));
    // cổ cần quay (Welin): trụ + vòm ba đoạn nghiêng vào trong + dây treo; mạn phải dựng sẵn rồi xoay π cho mạn trái
    const seg = (dz, dy, z0, y0) => {
      const L = Math.hypot(dz, dy);
      return [new T.BoxGeometry(0.14, 0.14, L), 0, y0 + dy / 2, z0 + dz / 2, Math.atan2(-dy, dz), 0];
    };
    const dv = K.merge([[new T.BoxGeometry(0.2, 2.4, 0.2), 0, 1.2, 0], seg(-0.5, 0.9, 0, 2.4), seg(-1.1, 0.5, -0.5, 3.3), seg(-1.1, -0.5, -1.6, 3.8), [new T.BoxGeometry(0.4, 0.14, 0.4), 0,
      0.07, 0], [new T.BoxGeometry(0.03, 1.5, 0.03), 0, 3.05, -2.55]]);
    const tt = [];
    list.forEach((b) => [-3.4, 3.4].forEach((o) => tt.push([b.x + o, b.y || 0, b.z + b.s * 1.5, b.s > 0 ? 0 : Math.PI, 1])));
    K.inst(dv, X.steelBlack, tt);
    // số xuồng trên mạn trong (atlas canvas 5x4)
    const [c, g] = cvs(640, 512);
    g.fillStyle = '#e9e4d2';
    g.fillRect(0, 0, 640, 512);
    g.fillStyle = '#1a1a1a';
    g.font = 'bold 74px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    list.forEach((b, i) => g.fillText(String(b.n), (i % 5) * 128 + 64, ((i / 5) | 0) * 128 + 68));
    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    const nm = S({ map: tx, roughness: 0.8 });
    list.forEach((b, i) => {
      const gp = new T.PlaneGeometry(0.5, 0.5),
        uv = gp.attributes.uv;
      for (let k = 0; k < 4; k++) uv.setXY(k, ((i % 5) + uv.getX(k)) / 5, 1 - (((i / 5) | 0) + 1 - uv.getY(k)) / 4);
      const side = -b.s,
        m = new T.Mesh(gp, nm);
      m.position.set(b.x + 3.1, Y + 0.05 + (b.y || 0), b.z + side * 0.78);
      m.rotation.y = side > 0 ? 0 : Math.PI;
      K.g.add(m);
    });
    K.inst(new T.BoxGeometry(7.4, 0.62, 0.5).translate(0, 0.31, 0), X.steelBlack, list.map((b) => [b.x, b.y || 0, b.z, 0, 1]));
    return list.filter((b) => !b.y).map((b) => [b.x - (b.col ? 4.3 : 4.8), b.z - 1.35, b.x + (b.col ? 4.3 : 4.8), b.z + 1.35]);
  };
  return D;
}
