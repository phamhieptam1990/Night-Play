// Bộ dựng mở rộng T3b (hạng nhì/ba, thuỷ thủ, hạ tầng) trên tt-int-kit.js: texture canvas thép đinh tán/tấm nhám/ốp gỗ trắng/lót sàn/gạch men/than/thùng gỗ/bao tải/gạch chịu lửa,
// vật liệu, phòng hộp 4 tường (room), đèn màu (lửa lò), cửa sổ tròn, ống, trụ trụ ghế xoay/ghế dài/giường tầng InstancedMesh, sách màu, bóng thợ (đốt than/thuỷ thủ). Không dùng tài sản ngoài.
import { make } from './tt-int-kit.js';
import { mats3 } from './tt-int-tex3.js';

const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};
export { mats3 };
export function make3(THREE, ctx, ox, fy, oz = 0) {
  const K = make(THREE, ctx, ox, fy, oz),
    M = K.mats,
    X = mats3(THREE),
    low = K.low;
  K.X = X;
  let nLights = 0;
  const cl = [];
  const T = THREE;
  Object.assign(K, {
    // phòng hộp: sàn + trần + 4 tường (mặt trong), tuỳ chọn gờ chân tường
    room(x0, z0, x1, z1, h, o = {}) {
      K.floor(x0, z0, x1, z1, o.floor || M.carpetRed, 0, o.tile || 4);
      if (!o.noCeil) K.ceiling(x0, z0, x1, z1, h, o.ceil || M.ceil);
      const w = o.wall || M.plaster;
      if (!o.skipN) K.wall(x0, z1, x1, z1, h, w, o.wains || 0, o.wmat || M.oak);
      if (!o.skipS) K.wall(x0, z0, x1, z0, h, w, o.wains || 0, o.wmat || M.oak);
      if (!o.skipW) K.wall(x0, z0, x0, z1, h, w, o.wains || 0, o.wmat || M.oak);
      if (!o.skipE) K.wall(x1, z0, x1, z1, h, w, o.wains || 0, o.wmat || M.oak);
    },
    // đèn màu (lửa lò, đèn đỏ...): tính vào ngân sách PointLight
    light(x, y, z, col, I, dist, decay = 1.6, scale = 0) {
      if (K.R.lights.filter((l) => l.isPointLight).length >= (low ? 6 : 10)) return null;
      const l = new T.PointLight(col, I, dist, decay);
      l.position.set(x, y, z);
      l.userData.I = I;
      l.userData.fixed = !scale;
      K.g.add(l);
      K.R.lights.push(l);
      cl.push(l);
      nLights++;
      return l;
    },
    hcyl(r, len, axis, mat, x, yc, z, seg = 24) {
      const m = K.mesh(new T.CylinderGeometry(r, r, len, low ? Math.max(10, seg >> 1) : seg), mat, x, yc, z);
      if (axis === 'x') m.rotation.z = Math.PI / 2;
      else m.rotation.x = Math.PI / 2;
      return m;
    },
    // ống giữa hai điểm
    pipe(a, b, r, mat = X.steelBlack, seg = 8) {
      const va = new T.Vector3(...a),
        vb = new T.Vector3(...b),
        d = vb.clone().sub(va),
        m = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), seg), mat);
      m.position.copy(va.clone().add(vb).multiplyScalar(0.5));
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
      K.g.add(m);
      return m;
    },
    // cửa sổ tròn (porthole) khung đồng; nx,nz hướng vào phòng
    porthole(x, y, z, nx, nz, r = 0.22) {
      const ry = Math.atan2(nx, nz),
        gp = new T.Group();
      gp.position.set(x, y, z);
      gp.rotation.y = ry;
      K.g.add(gp);
      const sky = new T.Mesh(new T.CircleGeometry(r, 16), M.sky);
      sky.position.z = -0.12;
      gp.add(sky);
      K.panes.push(sky);
      K.mesh(new T.TorusGeometry(r + 0.03, 0.04, 6, 18), M.brass, 0, 0, 0.0, 0, gp);
      K.R.windows.push({ x: x + ox, y: y + fy, z: z + oz, w: r * 2, h: r * 2, nx, nz });
    },
    // InstancedMesh có màu từng thể hiện (sách, gáy...)
    instC(geo, mat, tr, cols) {
      const im = K.inst(geo, mat, tr),
        c = new T.Color();
      cols.forEach((h, i) => im.setColorAt(i, c.set(h)));
      im.instanceColor.needsUpdate = true;
      return im;
    },
    // tủ sách: khung + kệ + gáy sách màu (InstancedMesh); mặt hướng +nz (ry=0) hay xoay
    bookcase(x, y, z, w, h, ry = 0, rows = 5, depth = 0.34, mat = M.oak) {
      const gp = new T.Group();
      gp.position.set(x, y, z);
      gp.rotation.y = ry;
      K.g.add(gp);
      K.box(w, h, 0.05, M.walnut, 0, 0, -depth / 2, 0, gp);
      K.box(0.05, h, depth, mat, -w / 2, 0, 0, 0, gp);
      K.box(0.05, h, depth, mat, w / 2, 0, 0, 0, gp);
      K.box(w + 0.1, 0.08, depth + 0.06, mat, 0, h, 0, 0, gp);
      const tr = [],
        cols = [],
        pal = ['#6b2a22', '#2a4a38', '#31405f', '#7a5a2a', '#4a3322', '#8a7a5a', '#2d2d33', '#5a2f4a'];
      let s = 7;
      for (let r = 0; r < rows; r++) {
        const yy = (r * (h - 0.1)) / rows + 0.05;
        K.box(w, 0.03, depth, mat, 0, yy, 0, 0, gp);
        for (let b = -w / 2 + 0.07; b < w / 2 - 0.07; b += 0.055) {
          s = (s * 16807) % 2147483647;
          const hh = 0.18 + (s % 100) / 700;
          tr.push([b, yy + 0.03 + hh / 2, 0, 0, hh]);
          cols.push(pal[s % 8]);
        }
      }
      const im = new T.InstancedMesh(new T.BoxGeometry(0.045, 1, depth * 0.8), X.book, tr.length),
        m = new T.Matrix4(),
        c = new T.Color();
      tr.forEach(([bx, by, bz, , hh], i) => {
        m.compose(new T.Vector3(bx, by, bz), new T.Quaternion(), new T.Vector3(1, hh, 1));
        im.setMatrixAt(i, m);
        im.setColorAt(i, c.set(cols[i]));
      });
      gp.add(im);
      return gp;
    },
    // bóng người làm việc (không mặt): kind 's' thợ đốt than (đầu trần, bẩn), 'c' thuỷ thủ/sĩ quan (mũ lưỡi trai), 'k' đầu bếp (mũ trắng cao), 'p' hành khách hạng ba (mũ vải)
    figures(list, kind, mat) {
      const body = [
        [new T.CylinderGeometry(0.19, 0.24, 0.95, 8), 0, 0.95, 0],
        [new T.CylinderGeometry(0.1, 0.12, 0.62, 8), 0, 0.31, 0],
        [new T.SphereGeometry(0.11, 8, 6), 0, 1.66, 0]
      ];
      if (kind === 's') body.push([new T.CylinderGeometry(0.03, 0.03, 1.1, 5), 0.3, 1.0, 0.18, 0.6, 0]);
      if (kind === 'c') body.push([new T.CylinderGeometry(0.13, 0.13, 0.1, 10), 0, 1.8, 0]);
      if (kind === 'k') body.push([new T.CylinderGeometry(0.12, 0.12, 0.28, 10), 0, 1.86, 0]);
      if (kind === 'p') body.push([new T.CylinderGeometry(0.15, 0.13, 0.06, 10), 0, 1.78, 0]);
      const im = K.inst(K.merge(body), mat || (kind === 's' ? X.stoker : M.person), list);
      if (im) im.name = 'tt-static-' + kind;
    },
    // ghế xoay hạng nhì (chân trụ + đĩa + yên + lưng) và ghế đẩu/ghế gỗ
    chairGeo() {
      return K.merge([
        [new T.CylinderGeometry(0.05, 0.05, 0.42, 6), 0, 0.21, 0],
        [new T.CylinderGeometry(0.2, 0.2, 0.05, 10), 0, 0.01, 0],
        [new T.CylinderGeometry(0.22, 0.22, 0.07, 10), 0, 0.45, 0],
        [new T.BoxGeometry(0.38, 0.4, 0.05), 0, 0.72, -0.2]
      ]);
    },
    benchGeo(len, h = 0.45, d = 0.3) {
      return K.merge([
        [new T.BoxGeometry(len, 0.04, d), 0, h, 0],
        [new T.BoxGeometry(0.05, h, d * 0.8), -len / 2 + 0.1, h / 2, 0],
        [new T.BoxGeometry(0.05, h, d * 0.8), len / 2 - 0.1, h / 2, 0]
      ]);
    },
    // giường tầng sắt (khung + 2/3 tầng) và nệm: trả [khung, nệm] InstancedMesh; ry hướng đầu giường
    bunks(list, levels = 2, len = 1.95, wid = 0.72) {
      const fr = [],
        mt = [],
        hh = 0.62 * levels + 0.5;
      [-1, 1].forEach((a) =>
        [-1, 1].forEach((b) => fr.push([new T.BoxGeometry(0.04, hh, 0.04), (a * wid) / 2, hh / 2, (b * len) / 2]))
      );
      for (let l = 0; l < levels; l++) {
        const y = 0.32 + l * 0.62;
        fr.push([new T.BoxGeometry(0.03, 0.03, len), -wid / 2, y, 0], [new T.BoxGeometry(0.03, 0.03, len), wid / 2, y, 0]);
        fr.push([new T.BoxGeometry(wid, 0.015, len), 0, y, 0]);
        mt.push([new T.BoxGeometry(wid - 0.06, 0.1, len - 0.1), 0, y + 0.06, 0], [new T.BoxGeometry(wid - 0.1, 0.07, 0.34), 0, y + 0.14, -len / 2 + 0.28]);
      }
      K.inst(K.merge(fr), X.steelBlack, list);
      return K.inst(K.merge(mt), M.linen, list);
    },
    // cửa thép (cửa kín nước nếu wheel): khung + cánh + bánh xe quay tay; nx,nz hướng vào phòng
    sdoor(id, to, x, y, z, nx, nz, wheel = false, w = 1.0, h = 1.95) {
      const ry = Math.atan2(nx, nz),
        gp = new T.Group();
      gp.position.set(x, y, z);
      gp.rotation.y = ry;
      K.g.add(gp);
      K.box(w + 0.34, h + 0.24, 0.22, X.steelBlack, 0, 0, 0, 0, gp);
      K.box(w, h, 0.14, wheel ? X.paintCream : X.steel, 0, 0, 0.1, 0, gp);
      if (wheel) {
        K.mesh(new T.TorusGeometry(0.2, 0.025, 6, 16), M.brass, 0, h * 0.55, 0.22, 0, gp);
        K.box(0.04, 0.04, 0.12, M.brass, 0, h * 0.55 - 0.02, 0.2, 0, gp);
      } else K.box(0.14, 0.05, 0.1, M.brass, w * 0.35, h * 0.5, 0.2, 0, gp);
      K.R.doors.push({ id, to, x: x + ox, y: y + fy, z: z + oz });
    },
    // biển chữ vẽ canvas (đặt trên tường): nx,nz hướng vào phòng
    sign(txt, x, y, z, nx, nz, w = 1.0, h = 0.3, bg = '#e8e2cc', fg = '#2a2218') {
      const [c, g] = cv(256, Math.max(32, Math.round((256 * h) / w)));
      g.fillStyle = bg;
      g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = fg;
      g.lineWidth = 3;
      g.strokeRect(3, 3, c.width - 6, c.height - 6);
      g.fillStyle = fg;
      g.font = `bold ${Math.round(c.height * 0.46)}px Georgia, serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(txt, c.width / 2, c.height / 2 + 2, c.width - 16);
      const tx = new T.CanvasTexture(c);
      tx.colorSpace = T.SRGBColorSpace;
      const m = K.plane(w, h, new T.MeshStandardMaterial({ map: tx, roughness: 0.6 }), x, y, z, 0, Math.atan2(nx, nz));
      return m;
    },
    // bàn dài + ghế dài hai bên (InstancedMesh): dọc trục x; trả về điểm đặt đĩa
    longTable(x, z, len, wid, tmat, bmat, plates = true) {
      K.box(len, 0.06, wid, tmat, x, 0.74, z);
      [-1, 1].forEach((e) => [-len / 2 + 0.3, len / 2 - 0.3].forEach((o) => K.box(0.08, 0.74, wid * 0.8, X.steelBlack, x + o, 0, z + e * 0)));
      const bg = K.benchGeo(len - 0.4);
      K.inst(bg, bmat, [
        [x, 0, z - wid / 2 - 0.3, 0, 1],
        [x, 0, z + wid / 2 + 0.3, Math.PI, 1]
      ]);
      if (plates) {
        const pl = [];
        for (let px = -len / 2 + 0.6; px < len / 2 - 0.4; px += 0.75) [-1, 1].forEach((e) => pl.push([x + px, 0.78, z + e * (wid / 2 - 0.22)]));
        K.inst(new T.CylinderGeometry(0.11, 0.09, 0.02, 10), M.linen, pl);
      }
    },
    // sàn boong hở hình mũi tàu (thân sau hình chữ nhật, mũi thon): outline(x) trả nửa bề rộng; dùng cho boong mũi/tổ chim
    bowDeck(x0, x1, hw, tip, mat) {
      const sh = new T.Shape(),
        N = 14,
        pts = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N,
          xx = x1 + u * tip,
          w = hw * Math.pow(1 - u, 0.62) * (1 - 0.25 * u);
        pts.push([xx, w]);
      }
      sh.moveTo(x0, -hw);
      sh.lineTo(x1, -hw);
      for (let i = 1; i <= N; i++) sh.lineTo(pts[i][0], -pts[i][1]);
      for (let i = N; i >= 0; i--) sh.lineTo(pts[i][0], pts[i][1]);
      sh.lineTo(x0, hw);
      sh.closePath();
      const geo = new T.ShapeGeometry(sh),
        mm = mat.clone();
      mm.map = M.rep(mat.map, 0.35, 0.35);
      const m = new T.Mesh(geo, mm);
      m.rotation.x = -Math.PI / 2;
      m.scale.y = -1;
      m.position.y = 0;
      K.g.add(m);
      // lan can/thành tàu quanh mép
      const out = [[x0, -hw], ...pts.slice(0, -1).map((p) => [p[0], -p[1]]), [pts[N][0], 0], ...pts.slice(0, -1).reverse().map((p) => [p[0], p[1]]), [x0, hw]];
      const seg = [];
      for (let i = 0; i < out.length - 1; i++) {
        const [ax, az] = out[i],
          [bx, bz] = out[i + 1],
          L = Math.hypot(bx - ax, bz - az);
        seg.push([(ax + bx) / 2, 0.55, (az + bz) / 2, Math.atan2(-(bz - az), bx - ax), L]);
      }
      seg.forEach(([cx, cy, cz, a, L]) => K.box(L + 0.05, 1.1, 0.12, X.paintCream, cx, 0, cz, a));
      seg.forEach(([cx, , cz, a, L]) => K.box(L + 0.05, 0.08, 0.2, M.pine, cx, 1.1, cz, a));
      return out;
    },
    // chấm xong: bọc setTod cho đèn màu + bóng nội thất tối hơn
    finish3(o = {}) {
      const st = K.setTod;
      K.hemiK = o.hemiK ?? K.hemiK;
      let sun = null;
      if (o.outdoor) {
        // ngoài trời: host giảm nắng/trăng cho nội thất nên khu tự mang đèn trời (mặt trời/hoàng hôn/trăng) + bán cầu
        sun = new T.DirectionalLight(0xffffff, 1);
        sun.position.set(-30, 50, 20);
        K.g.add(sun);
        K.R.lights.push(sun);
        const hm = K.R.lights[0],
          P = { day: [0xdfeaff, 0x8a7a64, 1.0, 0xfff1d6, 2.4], dusk: [0xffb98a, 0x4a3a40, 0.6, 0xff8a50, 1.3], night: [0x8fa6d0, 0x2a3350, 1.7, 0xaec2ee, 1.3] };
        const prev = o.onTod;
        o.onTod = (t) => {
          const p = P[t] || P.night;
          hm.color.setHex(p[0]);
          hm.groundColor.setHex(p[1]);
          hm.intensity = p[2];
          sun.color.setHex(p[3]);
          sun.intensity = p[4];
          prev?.(t);
        };
      }
      K.setTod = (t) => {
        st(t);
        cl.forEach((l) => {
          if (l.userData.fixed) l.intensity = l.userData.I;
        });
        if (o.onTod) o.onTod(t);
        K.g.userData.setTod = K.setTod;
      };
      K.g.userData.nLights = nLights;
      return K.finish();
    }
  });
  return K;
}
