/* Gom khối (hộp bo, trụ, cầu, nón) thành MỘT lưới màu đỉnh để tiết kiệm lệnh vẽ. */
import * as THREE from "/vu-tru/lib/three.module.min.js";

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
const P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);

function roundBox(sx, sy, sz, r) {
  const g = new THREE.BoxGeometry(sx, sy, sz, 3, 3, 3);
  const p = g.attributes.position, n = g.attributes.normal, h = [sx / 2, sy / 2, sz / 2];
  const v = [0, 0, 0], c = [0, 0, 0], d = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v[0] = p.getX(i); v[1] = p.getY(i); v[2] = p.getZ(i);
    for (let k = 0; k < 3; k++) {
      if (Math.abs(Math.abs(v[k]) - h[k]) > 1e-4) v[k] = Math.sign(v[k]) * (h[k] - r);
      c[k] = Math.max(-h[k] + r, Math.min(h[k] - r, v[k]));
    }
    d.set(v[0] - c[0], v[1] - c[1], v[2] - c[2]).normalize();
    p.setXYZ(i, c[0] + d.x * r, c[1] + d.y * r, c[2] + d.z * r);
    n.setXYZ(i, d.x, d.y, d.z);
  }
  return g;
}

export class Builder {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.glow = []; }
  add(g, x, y, z, color, o = {}) {
    const src = g.index ? g.toNonIndexed() : g;
    E.set(o.rx || 0, o.ry || 0, o.rz || 0);
    Q.setFromEuler(E);
    S.set(o.kx || 1, o.ky || 1, o.kz || 1);
    M.compose(P.set(x, y, z), Q, S);
    src.applyMatrix4(M);
    const p = src.attributes.position.array, n = src.attributes.normal.array;
    const c = new THREE.Color(color);
    for (let i = 0; i < p.length; i += 3) {
      this.pos.push(p[i], p[i + 1], p[i + 2]);
      this.nor.push(n[i], n[i + 1], n[i + 2]);
      this.col.push(c.r, c.g, c.b);
      this.glow.push(o.glow || 0);
    }
    return this;
  }
  box(x, y, z, sx, sy, sz, color, o = {}) {
    const r = o.r === undefined ? Math.min(0.07, sx / 3, sy / 3, sz / 3) : o.r;
    return this.add(r > 0.012 ? roundBox(sx, sy, sz, r) : new THREE.BoxGeometry(sx, sy, sz), x, y, z, color, o);
  }
  cyl(x, y, z, r1, r2, h, color, o = {}) { return this.add(new THREE.CylinderGeometry(r1, r2, h, o.seg || 14), x, y, z, color, o); }
  ball(x, y, z, r, color, o = {}) { return this.add(new THREE.SphereGeometry(r, o.seg || 14, o.seg2 || 10), x, y, z, color, o); }
  cone(x, y, z, r, h, color, o = {}) { return this.add(new THREE.ConeGeometry(r, h, o.seg || 10), x, y, z, color, o); }
  torus(x, y, z, r, t, color, o = {}) { return this.add(new THREE.TorusGeometry(r, t, 6, o.seg || 20, o.arc || Math.PI * 2), x, y, z, color, o); }
  /* mặt lưới có đổ bóng mềm "nướng sẵn": shade(u,v) trả 0..1 */
  grid(w, h, nx, ny, color, at, shade) {
    const c = new THREE.Color(color);
    const put = (i, j) => {
      const u = -w / 2 + (w * i) / nx, v = -h / 2 + (h * j) / ny, q = at(u, v), k = shade ? shade(u, v) : 1;
      this.pos.push(q[0], q[1], q[2]);
      this.nor.push(q[3], q[4], q[5]);
      this.col.push(c.r * k, c.g * k, c.b * k);
      this.glow.push(0);
    };
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        put(i, j); put(i + 1, j); put(i + 1, j + 1);
        put(i, j); put(i + 1, j + 1); put(i, j + 1);
      }
    return this;
  }
  mesh(material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute("glow", new THREE.Float32BufferAttribute(this.glow, 1));
    g.computeBoundingSphere();
    return new THREE.Mesh(g, material);
  }
}
