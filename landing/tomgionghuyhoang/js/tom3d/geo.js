// Dựng hình sinh vật nhỏ: thân lượn theo trục, ống chân/râu, phiến lá, hạt tròn.
// Thuộc tính: aCol (rgb + độ đục), aAnim (loại cử động, lệch pha, biên độ).
import * as THREE from '/vu-tru/lib/three.module.min.js';

const V = (a) => new THREE.Vector3(...a);

export function builder() {
  const pos = [], nor = [], col = [], anim = [], idx = [];
  const push = (p, n, c, a) => { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); col.push(...c); anim.push(...a); return pos.length / 3 - 1; };
  /** thân/ống: pts điểm trục, rad(t)->[bán kính đứng, bán kính ngang], colr(t, góc)->[r,g,b,a], an(t)->[loại,pha,biên] */
  function loft(pts, rad, colr, an = () => [0, 0, 0], sides = 8, steps = 0) {
    const curve = new THREE.CatmullRomCurve3(pts.map(V));
    const n = steps || Math.max(3, pts.length * 3), base = pos.length / 3;
    const side = new THREE.Vector3(), up = new THREE.Vector3(), p = new THREE.Vector3(), nn = new THREE.Vector3();
    for (let i = 0; i <= n; i++) {
      const t = i / n, c = curve.getPoint(t), tg = curve.getTangent(t);
      side.crossVectors(tg, Math.abs(tg.y) > 0.92 ? V([0, 0, 1]) : V([0, 1, 0])).normalize();
      up.crossVectors(side, tg).normalize();
      const [ry, rz] = rad(t);
      for (let k = 0; k < sides; k++) {
        const a = (k / sides) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        p.copy(c).addScaledVector(up, ca * ry).addScaledVector(side, sa * rz);
        nn.set(0, 0, 0).addScaledVector(up, ca / Math.max(ry, 1e-4)).addScaledVector(side, sa / Math.max(rz, 1e-4)).normalize();
        push(p, nn, colr(t, a), an(t));
      }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < sides; k++) {
      const a = base + i * sides + k, b = base + i * sides + ((k + 1) % sides);
      idx.push(a, b, a + sides, b, b + sides, a + sides);
    }
  }
  const tube = (pts, r0, r1, c, an, sides = 4, steps) => loft(pts, (t) => { const r = r0 + (r1 - r0) * t; return [r, r]; }, () => c, an, sides, steps);
  /** phiến mỏng hình lá từ base tới tip, side = nửa bề rộng (vector) */
  function leaf(b, tip, sideV, c, an = () => [0, 0, 0]) {
    const a = V(b), z = V(tip), s = V(sideV), d = z.clone().sub(a), n = d.clone().cross(s).normalize();
    const shape = [[0, 0.18], [0.3, 0.8], [0.6, 1], [0.85, 0.82], [1, 0.25]];
    let prev = null;
    for (const [t, w] of shape) {
      const m = a.clone().addScaledVector(d, t);
      const cur = [push(m.clone().addScaledVector(s, w), n, c, an(t)), push(m.clone().addScaledVector(s, -w), n, c, an(t))];
      if (prev) idx.push(prev[0], prev[1], cur[0], prev[1], cur[1], cur[0]);
      prev = cur;
    }
  }
  function ball(center, r, c, an = [0, 0, 0], detail = 2, squash = 1) {
    const g = new THREE.SphereGeometry(r, detail * 6, detail * 4), base = pos.length / 3;
    const p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = v.clone().normalize();
      v.y *= squash; v.add(V(center));
      push(v, n, c, an);
    }
    for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i));
    g.dispose();
  }
  function build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 4));
    g.setAttribute('aAnim', new THREE.Float32BufferAttribute(anim, 3));
    g.setIndex(idx);
    return g;
  }
  return { loft, tube, leaf, ball, build };
}
