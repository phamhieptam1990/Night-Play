// Nhật thực nhìn từ mặt đất tại một điểm (vĩ/kinh độ): vị trí Mặt Trời/Mặt Trăng thật theo giờ, bầu trời tối dần, sao + hành tinh hiện, nhật hoa, hạt Baily, nhẫn kim cương.
// Máy quay tự kéo từ toàn cảnh vào cận cảnh khi độ che tăng; người dùng kéo để tự nhìn quanh.
import { THREE, D2R } from './vt-fx-view.js';
import { createGround } from './vt-fx-ground.js';
import { createSunQuad } from './vt-fx-eclipse-sky.js';
import { horiz, dirAzAlt, overlap } from './vt-fx-astro.js';

const sstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function createEclipseGround(ctx, o, mode = 'auto') {
  const g = createGround(ctx, { lat: o.lat, lon: o.lon, fov: 50 }),
    q = createSunQuad();
  g.view.scene.add(q.mesh);
  g.bindLook(ctx.canvas);
  const sunDir = new THREE.Vector3(),
    moonDir = new THREE.Vector3(),
    tmp = new THREE.Vector3(),
    st = { obsc: 0, sunAlt: 0, rs: 0.0047, rm: 0.0047, total: false, zoom: 0, vis: 1, mode };
  const portrait = () => ctx.R.size.w / ctx.R.size.h < 0.85;
  const D = 50,
    HW = 0.05;
  return {
    g,
    st,
    update(date, dt) {
      const S = horiz('Sun', date, o),
        M = horiz('Moon', date, o);
      dirAzAlt(S.az, S.alt, sunDir);
      dirAzAlt(M.az, M.alt, moonDir);
      const sep = sunDir.angleTo(moonDir),
        obsc = overlap(S.rad, M.rad, sep),
        vis = 1 - obsc,
        total = M.rad >= S.rad;
      Object.assign(st, { obsc, rs: S.rad, rm: M.rad, sunAlt: S.alt, total, vis });
      const dayBase = sstep(-9, 5, S.alt),
        light = Math.pow(Math.max(1 - obsc, 0), 0.4),
        day = dayBase * (0.01 + 0.99 * light),
        totalness = total ? sstep(0.993, 1, obsc) : 0;
      const U = g.U;
      U.uSun.value.copy(sunDir);
      U.uDay.value = day;
      U.uSunVis.value = Math.sqrt(Math.max(vis, 0));
      U.uGlow.value = totalness * dayBase * 1.1 + sstep(8, -2, S.alt) * dayBase * 0.5;
      U.uGlowCol.value.set(1.0, 0.52 + 0.1 * (1 - totalness), 0.22);
      g.setSky(date, 1 - sstep(0.0, 0.22, day));
      // quad Mặt Trời: đặt theo hướng, toạ độ lệch Mặt Trăng trong mặt phẳng ảnh
      q.mesh.visible = S.alt > -0.8;
      q.mesh.position.copy(sunDir).multiplyScalar(D);
      q.mesh.scale.setScalar(D * Math.tan(HW));
      q.mesh.lookAt(0, 0, 0);
      q.mesh.updateMatrixWorld(true);
      const e = q.mesh.matrixWorld.elements,
        dm = tmp.copy(moonDir).sub(sunDir);
      const sc = q.mesh.scale.x; // trục của ma trận đã nhân tỉ lệ -> chia lại để ra radian thật
      q.U.uMoon.value.set((dm.x * e[0] + dm.y * e[1] + dm.z * e[2]) / sc, (dm.x * e[4] + dm.y * e[5] + dm.z * e[6]) / sc);
      q.U.uRs.value = S.rad;
      q.U.uRm.value = M.rad;
      q.U.uVis.value = Math.max(vis, 0);
      q.U.uDark.value = 1 - sstep(0.02, 0.22, day);
      q.U.uHW.value = HW;
      q.U.uTotal.value = totalness;
      q.U.uExp.value = 1.0;
      // kính lọc Mặt Trời: chừng nào chưa che hết thì làm dịu quầng chói (như đeo kính nhật thực) để thấy rõ vết khuyết
      const filt = total ? 1 - sstep(0.93, 0.995, obsc) : 1;
      q.U.uFilter.value = filt;
      U.uSunVis.value *= 1 - 0.85 * filt;
      g.U.uTime.value += dt;
      // máy quay: zoom theo độ che
      const wide = portrait() ? 74 : 50,
        close = 3.4,
        zt = st.mode === 'wide' ? 0 : st.mode === 'close' ? 1 : (total ? sstep(0.3, 0.92, obsc) : sstep(0.02, 0.6, obsc)),
        k = 1 - Math.exp(-dt * 2.5);
      st.zoom += (zt - st.zoom) * (ctx.motion() ? k : 1);
      const z = st.zoom;
      g.look.fov = Math.exp(Math.log(wide) * (1 - z) + Math.log(close) * z);
      if (!g.look.user) {
        g.look.az = S.az;
        g.look.alt = Math.max(S.alt - g.look.fov * 0.22 * (1 - z), S.alt < 14 ? -1 : 6);
      }
      q.U.uPix.value = (g.look.fov * D2R) / Math.max(1, ctx.R.size.h * (window.__vtDpr || 1));
    },
    render: () => g.render(),
    dispose: () => g.dispose()
  };
}
