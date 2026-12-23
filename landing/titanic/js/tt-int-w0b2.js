// W0b (phần 2): hình học gộp dùng cho phòng ăn / hút thuốc / Café — ghế (đinh tán, nệm tròn, mây), cột có rãnh + đầu cột, đèn chùm nhiều bóng, gờ trần nổi.
// Mọi hàm nhận K (tt-int-kit make) và trả BufferGeometry đã gộp (1 draw call khi K.inst). Xuất: parts2, ribsGeo, frameGeo.
const arc = (T, r, h, a0, a1, seg) => new T.CylinderGeometry(r, r, h, seg, 1, true, a0, a1 - a0);
const leg = (T, r0, r1, h, x, z, y = h / 2) => [new T.CylinderGeometry(r0, r1, h, 4, 1, true), x, y, z];
export const parts2 = {
  // ghế phòng ăn: ngồi bọc đệm, tựa cao cong nhẹ (bọc da đóng đinh), 2 tay vịn có trụ, chân tiện
  diningChair(K) {
    const T = K.THREE,
      lo = K.low ? 4 : 6,
      bk = arc(T, 0.9, 0.62, Math.PI - 0.3, Math.PI + 0.3, lo);
    return K.merge([
      [new T.BoxGeometry(0.52, 0.11, 0.5), 0, 0.46, 0],
      [bk, 0, 0.86, 0.9 - 0.25],
      [arc(T, 0.9, 0.17, Math.PI - 0.13, Math.PI + 0.13, lo), 0, 1.22, 0.9 - 0.25],   // đỉnh tựa lượn sóng
      [new T.BoxGeometry(0.06, 0.74, 0.05), -0.25, 0.78, -0.26],
      [new T.BoxGeometry(0.06, 0.74, 0.05), 0.25, 0.78, -0.26],
      [new T.BoxGeometry(0.06, 0.05, 0.44), -0.29, 0.68, -0.02],
      [new T.BoxGeometry(0.06, 0.05, 0.44), 0.29, 0.68, -0.02],
      leg(T, 0.025, 0.02, 0.2, -0.29, 0.18, 0.57),
      leg(T, 0.025, 0.02, 0.2, 0.29, 0.18, 0.57),
      leg(T, 0.035, 0.022, 0.42, -0.22, -0.22),
      leg(T, 0.035, 0.022, 0.42, 0.22, -0.22),
      leg(T, 0.035, 0.022, 0.42, -0.22, 0.22),
      leg(T, 0.035, 0.022, 0.42, 0.22, 0.22)
    ]);
  },
  // ghế bành tròn lòng chảo (hút thuốc): nệm tròn phồng, thùng cong 3/4 bọc da, gờ cuộn trên, chân cong
  tubChair(K) {
    const T = K.THREE,
      lo = K.low ? 7 : 10,
      cu = new T.SphereGeometry(0.3, lo, K.low ? 3 : 4).scale(1, 0.42, 1),
      rim = new T.TorusGeometry(0.36, 0.045, 4, lo, 4.7);
    return K.merge([
      [new T.CylinderGeometry(0.33, 0.28, 0.16, lo), 0, 0.38, 0],
      [cu, 0, 0.52, 0.02],
      [arc(T, 0.36, 0.52, 0.8, 5.5, lo), 0, 0.68, 0],
      [rim, 0, 0.94, 0, Math.PI / 2, 3.93],
      leg(T, 0.04, 0.02, 0.32, -0.22, -0.22),
      leg(T, 0.04, 0.02, 0.32, 0.22, -0.22),
      leg(T, 0.04, 0.02, 0.32, -0.22, 0.22),
      leg(T, 0.04, 0.02, 0.32, 0.22, 0.22)
    ]);
  },
  // ghế mây Café: ngồi tròn, lưng cong cao + gờ trên, tay vịn cong có trụ trước, chân thanh mảnh xoè, vòng giằng
  wickerChair(K) {
    const T = K.THREE,
      lo = K.low ? 6 : 8,
      rim = new T.TorusGeometry(0.265, 0.014, 3, lo, 2.5),
      arm = new T.TorusGeometry(0.2, 0.012, 3, 4, 1.4);
    return K.merge([
      [new T.CylinderGeometry(0.25, 0.22, 0.06, lo), 0, 0.46, 0],
      [arc(T, 0.27, 0.6, Math.PI - 1.25, Math.PI + 1.25, lo), 0, 0.77, 0],
      [rim, 0, 1.07, 0, Math.PI / 2, Math.PI / 2 + 1.25],
      [arm, -0.26, 0.64, 0.05, 0, Math.PI / 2 + 0.15],
      [arm, 0.26, 0.64, 0.05, 0, Math.PI / 2 + 0.15],
      leg(T, 0.013, 0.013, 0.2, -0.27, 0.2, 0.54),
      leg(T, 0.013, 0.013, 0.2, 0.27, 0.2, 0.54),
      leg(T, 0.02, 0.012, 0.46, -0.21, -0.21),
      leg(T, 0.02, 0.012, 0.46, 0.21, -0.21),
      leg(T, 0.02, 0.012, 0.46, -0.21, 0.21),
      leg(T, 0.02, 0.012, 0.46, 0.21, 0.21),
      [new T.TorusGeometry(0.21, 0.008, 3, 8), 0, 0.16, 0, Math.PI / 2]
    ]);
  },
  // cột ốp có RÃNH (8 thanh lồi quanh thân) + chân cột + đầu cột có 4 cuộn (volute) + 2 mặt tấm trên
  flutedColumn(K, h = 2.9) {
    const T = K.THREE,
      L = [
        [new T.CylinderGeometry(0.15, 0.17, h - 0.55, 10), 0, h / 2 - 0.02, 0],
        [new T.CylinderGeometry(0.27, 0.27, 0.14, 10), 0, 0.07, 0],
        [new T.CylinderGeometry(0.2, 0.2, 0.1, 10), 0, 0.19, 0],
        [new T.CylinderGeometry(0.29, 0.17, 0.3, 10), 0, h - 0.4, 0],
        [new T.BoxGeometry(0.66, 0.1, 0.66), 0, h - 0.2, 0],
        [new T.BoxGeometry(0.76, 0.08, 0.76), 0, h - 0.1, 0]
      ];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      L.push([new T.CylinderGeometry(0.026, 0.03, h - 0.95, 4, 1, true), Math.cos(a) * 0.17, h / 2 - 0.05, Math.sin(a) * 0.17]);
    }
    for (let i = 0; i < 4; i++) L.push([new T.SphereGeometry(0.075, 5, 3), Math.cos(i * 1.5708 + 0.785) * 0.3, h - 0.31, Math.sin(i * 1.5708 + 0.785) * 0.3]);
    return K.merge(L);
  },
  // đèn chùm thuỷ tinh: cuống + vòng + 2 tầng tay đèn (hình tulip) — bóng riêng (chandBulbs) để phát sáng
  chand(K, arms = 8) {
    const T = K.THREE,
      L = [
        [new T.CylinderGeometry(0.02, 0.02, 0.7, 5), 0, 0.35, 0],
        [new T.SphereGeometry(0.1, 6, 4), 0, 0, 0],
        [new T.TorusGeometry(0.4, 0.02, 3, 14), 0, -0.15, 0, Math.PI / 2],
        [new T.TorusGeometry(0.22, 0.016, 3, 10), 0, -0.34, 0, Math.PI / 2],
        [new T.ConeGeometry(0.06, 0.16, 6), 0, -0.45, 0, Math.PI]
      ];
    for (let i = 0; i < arms; i++) {
      const a = (i / arms) * 6.283,
        c = Math.cos(a),
        s = Math.sin(a);
      L.push([new T.ConeGeometry(0.075, 0.17, 5, 1, true), c * 0.4, -0.25, s * 0.4, Math.PI]);
      L.push([new T.CylinderGeometry(0.012, 0.012, 0.18, 3, 1, true), c * 0.4, -0.11, s * 0.4]);
      if (i % 2 === 0) L.push([new T.ConeGeometry(0.06, 0.14, 5, 1, true), c * 0.22, -0.43, s * 0.22, Math.PI]);
    }
    return K.merge(L);
  },
  chandBulbs(K, arms = 8) {
    const T = K.THREE,
      L = [[new T.SphereGeometry(0.06, 4, 3), 0, -0.52, 0]];
    for (let i = 0; i < arms; i++) {
      const a = (i / arms) * 6.283;
      L.push([new T.SphereGeometry(0.052, 4, 3), Math.cos(a) * 0.4, -0.22, Math.sin(a) * 0.4]);
      if (i % 2 === 0) L.push([new T.SphereGeometry(0.042, 4, 2), Math.cos(a) * 0.22, -0.4, Math.sin(a) * 0.22]);
    }
    return K.merge(L);
  }
};
// khung gờ trần nổi: các thanh hộp quanh ô (w x d) ở độ sâu 'depth' — dùng cho trần thạch cao (3D thật, bổ sung bump)
export function frameGeo(K, w, d, t = 0.1, depth = 0.09) {
  const T = K.THREE;
  return K.merge([
    [new T.BoxGeometry(w, depth, t), 0, 0, -d / 2],
    [new T.BoxGeometry(w, depth, t), 0, 0, d / 2],
    [new T.BoxGeometry(t, depth, d), -w / 2, 0, 0],
    [new T.BoxGeometry(t, depth, d), w / 2, 0, 0]
  ]);
}
// các sườn vòm nông nối đầu cột: mỗi cặp [x,z,x,z]; nhịp 'rise' nâng lên tại giữa; hợp nhất 1 geometry (toạ độ cục bộ phòng, y = đỉnh cột)
export function ribsGeo(K, pairs, y0, rise = 0.32, tube = 0.06) {
  const T = K.THREE,
    L = [];
  pairs.forEach(([x0, z0, x1, z1]) => {
    const len = Math.hypot(x1 - x0, z1 - z0),
      R = (len * len) / 4 / rise / 2 + rise / 2,
      half = Math.asin(len / 2 / R),
      g = new T.TorusGeometry(R, tube, 4, 8, half * 2);
    g.rotateZ(Math.PI / 2 - half);
    g.translate(0, -R + rise, 0);
    g.rotateY(Math.atan2(-(z1 - z0), x1 - x0));
    g.translate((x0 + x1) / 2, y0, (z0 + z1) / 2);
    L.push([g, 0, 0, 0]);
  });
  return K.merge(L);
}
