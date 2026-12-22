/* Cử chỉ 2 ngón: chụm = zoom; vuốt cùng chiều = xoay cả khối x/y (theo hướng màn hình); xoay 2 ngón (vặn) = z.
 * Chỉ chốt một kiểu cử chỉ lúc ngón vượt ngưỡng; vuốt/vặn đủ ngưỡng thì phát đúng 1 nước (ghi lịch sử như nước tay).
 * Trục suy từ camera (cạnh phải/lên/hướng về người) rồi làm tròn tới trục khối gần nhất, nên đúng dù đã xoay góc nhìn.
 * API: createTwoFinger(scene, anim, canRotate) -> { begin(a,b), move(a,b) -> true nếu đã dùng, kind(), end() }; a,b = {x,y}. */
import * as THREE from 'three';

const THR = 12, FIRE_SWIPE = 30, FIRE_TWIST = 26;

export function createTwoFinger(scene, anim, canRotate = () => true) {
  const cam = scene.camera, group = scene.cube.group, view = scene.view;
  let s0 = null, mode = null, fired = false, pinch0 = 1, zoom0 = 1;
  const geo = (a, b) => ({ cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1, ang: Math.atan2(b.y - a.y, b.x - a.x) });
  function local(v) { return v.applyQuaternion(group.getWorldQuaternion(new THREE.Quaternion()).invert()); }
  function nearest(v) {
    const c = [v.x, v.y, v.z], i = c.map(Math.abs).indexOf(Math.max(...c.map(Math.abs)));
    return { i, s: c[i] < 0 ? -1 : 1 };
  }
  // quay -90 độ quanh trục có dấu (như R/U/F thuận kim) = x/y/z; +90 = ngược lại
  function rot(ax, neg) { return 'xyz'.charAt(ax.i) + ((ax.s < 0) === !neg ? '' : "'"); }
  function basis() {
    cam.updateMatrixWorld();
    const q = cam.getWorldQuaternion(new THREE.Quaternion());
    return {
      right: nearest(local(new THREE.Vector3(1, 0, 0).applyQuaternion(q))), up: nearest(local(new THREE.Vector3(0, 1, 0).applyQuaternion(q))),
      toCam: nearest(local(new THREE.Vector3(0, 0, 1).applyQuaternion(q)))
    };
  }
  function fire(m) { fired = true; if (canRotate() && anim.pending() < 3) anim.move(m, { speed: 2, source: 'user' }); }
  return {
    begin(a, b) { s0 = geo(a, b); mode = null; fired = false; zoom0 = view.zoom; pinch0 = s0.d; },
    kind: () => mode,
    move(a, b) {
      if (!s0) return false;
      const g = geo(a, b), dd = g.d - s0.d, dx = g.cx - s0.cx, dy = g.cy - s0.cy, tr = Math.hypot(dx, dy);
      let da = g.ang - s0.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
      const tw = da * s0.d / 2;
      if (!mode) {
        const m = Math.max(Math.abs(dd), tr, Math.abs(tw));
        if (m < THR) return true;
        mode = Math.abs(dd) === m ? 'pinch' : tr === m ? 'swipe' : 'twist';
        if (mode === 'pinch') { pinch0 = g.d; zoom0 = view.zoom; }
      }
      if (mode === 'pinch') scene.setView({ zoom: Math.max(0.6, Math.min(1.7, zoom0 * pinch0 / g.d)) });
      else if (!fired && mode === 'swipe' && tr > FIRE_SWIPE) {
        const B = basis();
        if (Math.abs(dy) >= Math.abs(dx)) fire(rot(B.right, dy < 0));   // vuốt lên: mặt trước đi lên (như R)
        else fire(rot(B.up, dx < 0));                                  // vuốt trái: mặt trước đi sang trái (như U)
      } else if (!fired && mode === 'twist' && Math.abs(tw) > FIRE_TWIST) fire(rot(basis().toCam, tw > 0));
      return true;
    },
    end() { s0 = null; mode = null; fired = false; }
  };
}
