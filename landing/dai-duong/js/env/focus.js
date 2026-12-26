// Phim từng loài: dời bớt vật đáy ở xa nhất về rải quanh chỗ quay (không thêm tam giác/lệnh vẽ), thoát phim thì trả chỗ cũ.
// spot: { x, z, inner, outer, cap } — vành [inner, outer] quanh (x,z), vật trong vành gần bị thu nhỏ tối đa cỡ cap để khỏi che con vật.
import { rng } from './noise.js';

const SHARE = 0.4;   // phần vật xa nhất được dời

export function focusPart(THREE, part, spot) {
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  let seed = 90;
  part.group.traverse((o) => {
    if (o.userData.hideInFilm) o.visible = !spot;
    if (!o.isInstancedMesh || !o.userData.movable) return;
    const a = o.instanceMatrix.array, home = (o.userData.home ||= a.slice());
    a.set(home); o.instanceMatrix.needsUpdate = true;
    if (!spot) return;
    const rnd = rng(seed++), far = [];
    for (let i = 0; i < o.count; i++) far.push([Math.hypot(home[i * 16 + 12] - spot.x, home[i * 16 + 14] - spot.z), i]);
    far.sort((u, v) => v[0] - u[0]);
    for (const [d, i] of far.slice(0, Math.floor(o.count * SHARE))) {
      if (d < spot.outer) break;
      o.getMatrixAt(i, m); m.decompose(p, q, s);
      const ang = rnd() * 6.283, r = spot.inner + (spot.outer - spot.inner) * rnd(), x = spot.x + Math.cos(ang) * r, z = spot.z + Math.sin(ang) * r;
      const big = Math.max(s.x, s.y, s.z), k = Math.min(1, (spot.cap * (0.5 + r / spot.outer)) / big);
      p.set(x, part.heightAt(x, z) + (p.y - part.heightAt(p.x, p.z)) * k, z); s.multiplyScalar(k);
      o.setMatrixAt(i, m.compose(p, q, s));
    }
    // cụm to đứng sẵn quanh chỗ quay (san hô, đá tiền cảnh) thấp xuống để không chắn góc dưới khung
    const tall = Math.min(1, spot.cap * 1.8), reach = Math.min(11, spot.inner + 6);
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m); m.decompose(p, q, s);
      const big = Math.max(s.x, s.y, s.z);
      if (big <= tall || Math.hypot(p.x - spot.x, p.z - spot.z) > reach) continue;
      const ground = part.heightAt(p.x, p.z), k = tall / big;
      p.y = ground + (p.y - ground) * k; o.setMatrixAt(i, m.compose(p, q, s.multiplyScalar(k)));
    }
    if (!o.userData.pebble) return;
    // củ đá quanh chỗ con vật đứng: chỉ giữ một phần ba, còn lại giấu dưới bùn
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m); m.decompose(p, q, s);
      if (i % 3 && Math.hypot(p.x - spot.x, p.z - spot.z) < spot.inner + 3.5) o.setMatrixAt(i, m.compose(p.setY(p.y - 1), q, s));
    }
  });
}
