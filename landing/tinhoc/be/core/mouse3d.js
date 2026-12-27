/* Chuột máy tính 3D: vỏ bầu thuôn, nửa trước là hai nút liền mặt vỏ (rãnh giữa), bánh xe cao su có khía, dây mềm.
   Gốc toạ độ ở đáy, giữa thân; đầu chuột (hai nút) quay về -z, đuôi (chỗ đặt bàn tay) về +z. */
import { THREE, shape, group, at } from "./world.js";

const HALF = 0.66, WIDE = 0.44, HIGH = 0.34, INK = "#2b3558";
export const TIP = [0, 0.09, -HALF - 0.02];

const widthAt = (t) => WIDE * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 2.6)), 1 / 2.4) * (0.84 + 0.16 * t);
const heightAt = (t) => HIGH * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t - 0.56) / 0.6, 2.2)), 0.55);
const point = (t, s, k) => [s * widthAt(t) * (0.985 + 0.015 * k), heightAt(t) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 2.6)), 0.5) * k, -HALF + 2 * HALF * t];

/* một mảng vỏ: t dọc thân (0 đầu .. 1 đuôi), s ngang (-1 trái .. 1 phải), k = độ phồng */
function skin(b, t0, t1, s0, s1, color, k = 1) {
  const a = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  b.grid(1, 1, 18, 18, color, (u, v) => {
    /* dồn điểm ở hai mép để mép bo tròn, không răng cưa */
    const s = s0 + (s1 - s0) * (u + 0.5), t = t1 - (t1 - t0) * (0.5 - 0.5 * Math.cos((v + 0.5) * Math.PI));
    const p = point(t, s, k), e = 0.004;
    const lo = Math.max(0.001, t - e), hi = Math.min(0.999, t + e), l = Math.max(-0.999, s - e), r = Math.min(0.999, s + e);
    a.set(...point(t, r, k)).sub(c.set(...point(t, l, k)));
    n.set(...point(lo, s, k)).sub(c.set(...point(hi, s, k)));
    n.crossVectors(a, n).normalize();
    if (n.y < 0) n.negate();
    return [...p, n.x, n.y, n.z];
  });
}
/* dây liền, mềm, đi qua các điểm */
export function cord(points, r = 0.03) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 48, r, 8), new THREE.MeshBasicMaterial({ color: INK }));
}
export function mouseModel(body = "#eef2fb") {
  const tint = (k, to) => "#" + new THREE.Color(body).lerp(new THREE.Color(to), k).getHexString();
  const shell = shape((b) => {
    /* lõi tối lộ ra ở các rãnh, và đế */
    skin(b, 0.002, 0.998, -0.999, 0.999, INK, 0.87);
    b.cyl(0, 0.012, 0, WIDE * 1.01, WIDE * 1.05, 0.03, INK, { kz: HALF / WIDE * 0.985, seg: 30 });
    skin(b, 0.525, 0.998, -0.999, 0.999, body);
    skin(b, 0.004, 0.49, 0.15, 0.999, body);
    /* cổ dây ở đầu chuột */
    b.cyl(0, 0.085, -HALF + 0.01, 0.045, 0.06, 0.11, INK, { rx: Math.PI / 2, seg: 10 });
  });
  const key = (c) => shape((b) => skin(b, 0.004, 0.49, -0.999, -0.15, c));
  const up = key(tint(0.42, "#2f9bea")), held = key(tint(0.85, "#1668c4"));
  held.visible = false;
  const left = group(up, held);
  const wheel = group(shape((b) => {
    b.cyl(0, 0, 0, 0.14, 0.14, 0.11, "#59628a", { rz: Math.PI / 2, seg: 24 });
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      b.box(0, Math.cos(a) * 0.134, Math.sin(a) * 0.134, 0.118, 0.028, 0.028, "#c3cae6", { rx: a, r: 0.006 });
    }
  }));
  wheel.position.set(0, heightAt(0.27) - 0.03, -HALF + 2 * HALF * 0.27);
  const g = group(shell, left, wheel);
  g.userData = {
    left, wheel,
    press(on) { left.position.y = on ? -0.035 : 0; up.visible = !on; held.visible = on; },
  };
  return g;
}
/* chuột kèm đoạn dây ngắn (đồ trên bàn, món đồ trong nhà) */
export function corded(body) {
  const m = mouseModel(body);
  m.add(cord([TIP, [0.02, 0.05, -0.84], [0.2, 0.035, -0.98], [0.12, 0.035, -1.16], [-0.08, 0.035, -1.26]]));
  return m;
}
