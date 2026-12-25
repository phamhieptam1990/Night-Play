// Bộ dựng chung cho nội thất tàu (tt-int-*.js): texture canvas (gỗ, thảm, thạch cao, đá), vật liệu, đồ đạc ghép sẵn + InstancedMesh, đèn sợi đốt ~2400K,
// vệt sáng/bóng giả (decal gradient), bóng người Edwardian tĩnh, và mẫu giá trị trả về { group, spawn, walk, lights, emissiveMats, doors, windows }.
// Hệ trục: hệ tàu (+x mũi, y lên, 1 đơn vị = 1 m). Mỗi khu dựng ở toạ độ cục bộ rồi đặt group tại (ox, fy, 0); walk/doors/windows/spawn trả theo hệ tàu.
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';

import { materials, WARM, SKY, HEMI, LAMPK } from './tt-int-tex.js';
export { WARM, SKY, materials };
export function make(THREE, ctx, ox, fy, oz = 0) {
  const mats = materials(THREE),
    q = ctx.quality || 'high',
    low = q === 'low',
    g = new THREE.Group();
  g.position.set(ox, fy, oz);
  const blk = [];                                                                   // [x0,z0,x1,z1] vật thể thấp chặn đường (toạ độ cục bộ)
  const trackBox = (w, h, d, x, y, z, ry) => {
    if (Math.min(w, d) < 0.2 || (w > 8 && d > 8) || y > 1.0 || y + h < 0.3) return;
    const c = Math.abs(Math.cos(ry)), sn = Math.abs(Math.sin(ry)), hx = (c * w + sn * d) / 2, hz = (sn * w + c * d) / 2; blk.push([x - hx, z - hz, x + hx, z + hz]);
  };
  const trackInst = (geo, tr) => {
    if (!geo.boundingBox) geo.computeBoundingBox(); const b = geo.boundingBox, w = b.max.x - b.min.x, d = b.max.z - b.min.z; if (Math.min(w, d) < 0.25 || Math.max(w, d) > 14) return;
    tr.forEach(([x, y, z, ry = 0, sc = 1]) => { if (y + b.min.y * sc > 0.5 || y + b.max.y * sc < 0.3 || (b.max.y - b.min.y) * sc < 0.25) return; let hx = (w * sc) / 2, hz = (d * sc) / 2; if (ry) hx = hz = Math.max(hx, hz); blk.push([x - hx, z - hz, x + hx, z + hz]); });
  };
  const R = { group: g, walk: [], doors: [], windows: [], lights: [], emissiveMats: [mats.bulb], spawn: { x: ox, y: fy, z: oz, yaw: 0 }, ready: Promise.resolve() };
  const hemi = new THREE.HemisphereLight(0xffd7a8, 0x1a120c, 0.4);
  g.add(hemi);
  R.lights.push(hemi);
  const decals = [],
    panes = [],
    pl = [];
  const K = {
    THREE,
    mats,
    g,
    R,
    low,
    ox,
    fy,
    tod: ctx.tod || 'night',
    decals,
    panes,
    mesh(geo, mat, x = 0, y = 0, z = 0, ry = 0, parent = g) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      parent.add(m);
      return m;
    },
    box(w, h, d, mat, x, y, z, ry = 0, parent = g) {
      if (parent === g) trackBox(w, h, d, x, y, z, ry);
      return K.mesh(new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z, ry, parent);
    }, // y = đáy
    cyl(rt, rb, h, seg, mat, x, y, z, parent = g) {
      return K.mesh(new THREE.CylinderGeometry(rt, rb, h, low ? Math.max(8, seg >> 1) : seg), mat, x, y + h / 2, z, 0, parent);
    },
    plane(w, h, mat, x, y, z, rx = 0, ry = 0, parent = g) {
      const m = K.mesh(new THREE.PlaneGeometry(w, h), mat, x, y, z, ry, parent);
      m.rotation.x = rx;
      return m;
    },
    // tường có lát chân gỗ (wains) + AO giả: face hướng (nx,nz); texture lặp theo kích thước thực
    wall(x0, z0, x1, z1, h, mat, wains, wmat, y0 = 0) {
      const len = Math.hypot(x1 - x0, z1 - z0),
        a = Math.atan2(-(z1 - z0), x1 - x0),
        cx = (x0 + x1) / 2,
        cz = (z0 + z1) / 2;
      const m = mats.rep(mat.map, len / 4, h / 3.2),
        mm = mat.clone();
      mm.map = m;
      const w = K.box(len, h, 0.25, mm, cx, y0, cz, a);
      if (wains) {
        const wm = wmat.clone();
        wm.map = mats.rep(wmat.map, len / 2, wains / 2);
        K.box(len, wains, 0.3, wm, cx, y0, cz, a);
      }
      K.ao(len, cx, y0 + 0.02, cz, a);
      return w;
    },
    ao(len, x, y, z, ry, w = 0.9) {
      // vệt tối chân tường, hai mặt
      [0, Math.PI].forEach((o) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(len, w), new THREE.MeshBasicMaterial({ map: mats.t.aoGrad, transparent: true, depthWrite: false, fog: false }));
        m.rotation.y = ry + o;
        m.position.set(x + Math.sin(ry + o) * 0.14, y + w / 2, z + Math.cos(ry + o) * 0.14);
        m.scale.y = -1;
        m.renderOrder = 2;
        g.add(m);
      });
    },
    floor(x0, z0, x1, z1, mat, y = 0, tile = 4) {
      const w = x1 - x0,
        d = z1 - z0,
        mm = mat.clone();
      mm.map = mats.rep(mat.map, w / tile, d / tile);
      const m = K.mesh(new THREE.PlaneGeometry(w, d), mm, (x0 + x1) / 2, y, (z0 + z1) / 2);
      m.rotation.x = -Math.PI / 2;
      return m;
    },
    ceiling(x0, z0, x1, z1, y, mat = mats.ceil) {
      const w = x1 - x0,
        d = z1 - z0,
        mm = mat.clone();
      mm.map = mats.rep(mat.map, w / 4, d / 4);
      const m = K.mesh(new THREE.PlaneGeometry(w, d), mm, (x0 + x1) / 2, y, (z0 + z1) / 2);
      m.rotation.x = Math.PI / 2;
      return m;
    },
    merge(list) {
      const gs = list.map(([geo, x, y, z, rx = 0, ry = 0]) => {
        const c = geo.clone();
        c.rotateX(rx);
        c.rotateY(ry);
        c.translate(x, y, z);
        return c;
      });
      return mergeGeometries(gs.map((c) => (c.index ? c : c)));
    },
    inst(geo, mat, tr, parent = g) {
      if (parent === g) trackInst(geo, tr);
      // tr: [[x,y,z,ry,scale]]
      const im = new THREE.InstancedMesh(geo, mat, tr.length),
        m = new THREE.Matrix4(),
        e = new THREE.Euler(),
        s = new THREE.Vector3();
      tr.forEach(([x, y, z, ry = 0, sc = 1], i) => {
        e.set(0, ry, 0);
        s.set(sc, sc, sc);
        m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(e), s);
        im.setMatrixAt(i, m);
      });
      im.instanceMatrix.needsUpdate = true;
      parent.add(im);
      return im;
    },
    // đèn sợi đốt: PointLight ấm (tối đa theo ngân sách) + quầng sáng giả trên sàn
    lamp(x, y, z, I = 40, dist = 14, pool = 0) {
      if (pl.length < (low ? 5 : 10)) {
        const l = new THREE.PointLight(WARM, I, dist, 1.7);
        l.position.set(x, y, z);
        l.userData.I = I;
        g.add(l);
        pl.push(l);
        R.lights.push(l);
      }
      if (pool) K.pool(x, 0.03, z, pool);
    },
    pool(x, y, z, r, op = 0.55, col = '#ffb066') {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(r * 2, r * 2),
        new THREE.MeshBasicMaterial({ map: mats.t.glow, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, y, z);
      m.userData.op = op;
      m.renderOrder = 3;
      g.add(m);
      decals.push(m);
      return m;
    },
    // đèn chùm: vòng đồng + n bóng (InstancedMesh) + giọt pha lê; trả group
    chandelier(x, y, z, r = 0.8, n = 8, tiers = 1) {
      const c = new THREE.Group();
      c.position.set(x, y, z);
      g.add(c);
      K.cyl(0.02, 0.02, 1.2, 6, mats.brass, 0, 0, 0, c);
      K.mesh(new THREE.TorusGeometry(r, 0.025, 6, low ? 16 : 28), mats.brass, 0, 0, 0, 0, c).rotation.x = Math.PI / 2;
      const tr = [],
        dr = [];
      for (let t = 0; t < tiers; t++)
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 6.283 + t * 0.4,
            rr = r * (1 - t * 0.35);
          tr.push([Math.cos(a) * rr, -0.18 - t * 0.3, Math.sin(a) * rr]);
          K.cyl(0.015, 0.015, 0.16, 5, mats.brass, Math.cos(a) * rr, -0.17 - t * 0.3, Math.sin(a) * rr, c);
          dr.push([Math.cos(a) * rr * 0.9, -0.34 - t * 0.3, Math.sin(a) * rr * 0.9]);
        }
      K.inst(
        new THREE.SphereGeometry(0.055, 6, 5),
        mats.bulb,
        tr.map((p) => [p[0], p[1] + 0.2, p[2]]),
        c
      );
      if (!low) K.inst(new THREE.OctahedronGeometry(0.03), mats.glass, dr, c);
      return c;
    },
    // ô cửa sổ nhìn ra ngoài: khung gỗ + kính + nền "trời" đổi theo ngày/đêm; nx,nz = hướng pháp tuyến hướng VÀO phòng; khai báo windows cho engine
    window(x, y, z, w, h, nx, nz, arch = false) {
      const ry = Math.atan2(nx, nz);
      const grp = new THREE.Group();
      grp.position.set(x, y + h / 2, z);
      grp.rotation.y = ry;
      g.add(grp);
      const sky = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mats.sky);
      sky.position.z = -0.1;
      grp.add(sky);
      panes.push(sky);
      const B = (bw, bh, bd, bx, by) => K.box(bw, bh, bd, mats.oak, bx, by, 0.02, 0, grp);
      B(w + 0.24, 0.12, 0.14, 0, h / 2);
      B(w + 0.3, 0.12, 0.2, 0, -h / 2 - 0.12);
      B(0.1, h, 0.14, -w / 2 - 0.05, -h / 2);
      B(0.1, h, 0.14, w / 2 + 0.05, -h / 2);
      B(0.05, h, 0.06, 0, -h / 2);
      B(w, 0.05, 0.06, 0, 0);
      R.windows.push({ x: x + ox, y: y + fy + h / 2, z: z + oz, w, h, nx, nz });
    },
    door(id, to, x, y, z, nx = 0, nz = 1, mat = mats.oak) {
      // khung cửa gỗ (nx,nz hướng vào phòng); thêm vào doors
      const ry = Math.atan2(nx, nz);
      K.box(1.3, 2.35, 0.12, mats.walnut, x, y, z, ry);
      K.box(0.9, 2.0, 0.16, mat, x, y, z, ry);
      K.box(0.08, 0.08, 0.2, mats.brass, x + Math.cos(ry) * 0.3, y + 1, z - Math.sin(ry) * 0.3, ry);
      R.doors.push({ id, to, x: x + ox, y: y + fy, z: z + oz });
    },
    // chia hình chữ nhật đi được thành các dải trống quanh vật thể đã dựng (bàn/ghế/máy...): lưới `cell` m, gộp dải ngang rồi gộp dọc
    blk,
    walkAuto(x0, z0, x1, z1, y = 0, cell = 0.15, extraBlk = []) {
      const nx = Math.ceil((x1 - x0) / cell), nz = Math.ceil((z1 - z0) / cell), bl = new Uint8Array(nx * nz), all = blk.concat(extraBlk);
      all.forEach(([a0, b0, a1, b1]) => {
        for (let j = Math.max(0, Math.floor((b0 - z0) / cell)); j <= Math.min(nz - 1, Math.floor((b1 - z0) / cell)); j++)
          for (let i = Math.max(0, Math.floor((a0 - x0) / cell)); i <= Math.min(nx - 1, Math.floor((a1 - x0) / cell)); i++) bl[j * nx + i] = 1;
      });
      let open = [];                                                              // dải đang mở: {i0,i1,j0}
      const out = [], emit = (r, j) => K.walk(x0 + r.i0 * cell, z0 + r.j0 * cell, Math.min(x1, x0 + (r.i1 + 1) * cell), Math.min(z1, z0 + j * cell), y);
      for (let j = 0; j <= nz; j++) {
        const runs = []; if (j < nz) for (let i = 0; i < nx; i++) if (!bl[j * nx + i]) { let k = i; while (k + 1 < nx && !bl[j * nx + k + 1]) k++; runs.push([i, k]); i = k; }
        const next = [];
        open.forEach((r) => { const m = runs.findIndex((q) => q[0] === r.i0 && q[1] === r.i1); if (m >= 0) { next.push(r); runs.splice(m, 1); } else out.push(r); });
        runs.forEach(([a, b]) => next.push({ i0: a, i1: b, j0: j }));
        open = next; out.forEach((r) => { if (!r.done) { r.done = 1; emit(r, j); } });
      }
    },
    walk(x0, z0, x1, z1, y = 0) {
      R.walk.push({ x0: Math.min(x0, x1) + ox, z0: Math.min(z0, z1) + oz, x1: Math.max(x0, x1) + ox, z1: Math.max(z0, z1) + oz, y: y + fy });
    },
    spawn(x, y, z, yaw) {
      R.spawn = { x: x + ox, y: y + fy, z: z + oz, yaw };
    },
    // bóng người Edwardian tĩnh (không mặt): 'm' mũ cao + áo khoác dài, 'f' váy dài + mũ rộng vành
    people(list) {
      const man = K.merge([
        [new THREE.CylinderGeometry(0.2, 0.26, 1.15, 8), 0, 0.6, 0],
        [new THREE.CylinderGeometry(0.1, 0.12, 0.62, 8), 0, 0.5, 0, 0, 0],
        [new THREE.SphereGeometry(0.115, 8, 6), 0, 1.72, 0],
        [new THREE.CylinderGeometry(0.12, 0.12, 0.2, 8), 0, 1.9, 0],
        [new THREE.CylinderGeometry(0.2, 0.2, 0.02, 10), 0, 1.81, 0]
      ]);
      const wom = K.merge([
        [new THREE.CylinderGeometry(0.16, 0.42, 1.2, 10), 0, 0.6, 0],
        [new THREE.CylinderGeometry(0.15, 0.2, 0.55, 8), 0, 1.45, 0],
        [new THREE.SphereGeometry(0.105, 8, 6), 0, 1.72, 0],
        [new THREE.CylinderGeometry(0.27, 0.27, 0.03, 12), 0, 1.84, 0]
      ]);
      const pg = new THREE.Group();                                                   // nhóm riêng: bóng người không chặn lối đi
      g.add(pg);
      // đặt tên để tt-crowd-live.js thay bằng người 3D đúng chỗ (khu trong LIVE_ZONES)
      [[man, 'm', (p) => p[4] !== 'f'], [wom, 'f', (p) => p[4] === 'f']].forEach(([geo, kind, pick]) => {
        const im = K.inst(geo, mats.person, list.filter(pick).map(([x, y, z, ry]) => [x, y, z, ry, 1]), pg);
        if (im) im.name = 'tt-static-' + kind;
      });
    },
    // áp trạng thái theo Ngày/Hoàng hôn/Đêm (engine có thể gọi group.userData.setTod)
    setTod(t) {
      K.tod = t;
      const hh = HEMI[t] || HEMI.night;
      hemi.color.setHex(hh[0]);
      hemi.groundColor.setHex(hh[1]);
      hemi.intensity = hh[2] * (K.hemiK || 1);
      pl.forEach((l) => {
        l.intensity = l.userData.I * (LAMPK[t] || 1);
      });
      decals.forEach((d) => {
        d.material.opacity = d.userData.op * (t === 'day' ? 0.35 : 1);
      });
      mats.bulb.emissiveIntensity = t === 'day' ? 1.2 : 2.4;
      mats.sky.color.setHex(SKY[t] || SKY.night);
    },
    finish() {
      g.userData.setTod = K.setTod;
      g.userData.panes = panes;
      K.setTod(K.tod);
      return R;
    }
  };
  return K;
}
