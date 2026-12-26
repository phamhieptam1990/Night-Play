/* Dây điện + hạt điện. Mạch gồm các ĐOẠN nối nhau; hạt chạy tới chỗ hở thì dồn lại và nảy. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { dotTexture } from "./fx.js";

const UP = new THREE.Vector3(0, 1, 0);

export class Wire {
  /* segs: [[ [x,y,z], ... ], ...] — giữa hai đoạn liên tiếp là một "cửa" (công tắc) */
  constructor(parent, segs, { count = 34, speed = 2.6 } = {}) {
    this.pts = [];
    this.gates = [];
    this.meshes = [];
    this.len = [0];
    let total = 0, prev = null;
    segs.forEach((seg, si) => {
      const group = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: 0x4b5585 });
      const tube = [];
      seg.forEach((q, i) => {
        const v = new THREE.Vector3(...q);
        if (prev) { total += v.distanceTo(prev); }
        this.pts.push(v);
        if (this.pts.length > 1) this.len.push(total);
        if (i > 0) {
          const a = new THREE.Vector3(...seg[i - 1]), d = v.clone().sub(a), L = d.length();
          const g = new THREE.CylinderGeometry(0.045, 0.045, L, 6, 1, true).toNonIndexed();
          g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()));
          g.translate(a.x + d.x / 2, a.y + d.y / 2, a.z + d.z / 2);
          tube.push(...g.attributes.position.array);
          g.dispose();
        }
        prev = v;
      });
      /* cả đoạn là MỘT lưới: ít lệnh vẽ */
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(tube, 3));
      group.add(new THREE.Mesh(geo, mat));
      if (si < segs.length - 1) this.gates.push(total);
      parent.add(group);
      this.meshes.push({ group, mat });
    });
    this.total = total;
    this.stop = 0;
    this.live = true;
    this.speed = speed;
    this.n = count;
    this.s = Float32Array.from({ length: count }, (_, i) => (i / count) * total);
    this.v = new Float32Array(count).fill(speed);
    this.age = new Float32Array(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({
      map: dotTexture(), color: 0xffd36b, size: 0.27, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    this.points.frustumCulled = false;
    parent.add(this.points);
    this.setStop(this.gates.length ? this.gates[0] : total);
  }
  dispose() {
    for (const { group, mat } of this.meshes) {
      group.children.forEach((c) => c.geometry.dispose());
      mat.dispose();
      group.removeFromParent();
    }
    this.points.geometry.dispose();
    this.points.material.dispose();
    this.points.removeFromParent();
  }
  /* open: danh sách true/false "cửa đóng"; live: nguồn có cấp điện không */
  flow(closed, live = true) {
    let i = 0;
    while (i < this.gates.length && closed[i]) i++;
    this.live = live;
    this.points.visible = live;
    this.setStop(i === this.gates.length ? this.total : this.gates[i] - 0.06);
    this.meshes.forEach((m, k) => m.mat.color.setHex(live && k <= i ? 0xd99a3d : 0x4b5585));
    return i === this.gates.length;
  }
  setStop(s) {
    if (s > this.stop) for (let i = 0; i < this.n; i++) { this.s[i] = (i / this.n) * this.stop; this.v[i] = this.speed * 1.4; }
    this.stop = s;
  }
  at(s, out) {
    const L = this.len, P = this.pts;
    let i = 1;
    while (i < L.length - 1 && L[i] < s) i++;
    const d = L[i] - L[i - 1], k = d > 0 ? (s - L[i - 1]) / d : 0;
    return out.lerpVectors(P[i - 1], P[i], Math.max(0, Math.min(1, k)));
  }
  tick(dt) {
    if (!this.live) return;
    const a = this.points.geometry.attributes.position, v = (this.tmp ||= new THREE.Vector3());
    const blocked = this.stop < this.total - 0.01;
    for (let i = 0; i < this.n; i++) {
      this.v[i] += (this.speed - this.v[i]) * Math.min(1, dt * (blocked ? 3.5 : 8));
      this.s[i] += this.v[i] * dt;
      if (blocked) {
        /* mỗi hạt có chỗ đứng riêng trong đống dồn, chạm vào thì nảy lùi */
        const wall = this.stop - (i % 7) * 0.075;
        if (this.s[i] > wall) { this.s[i] = wall; this.v[i] = -this.speed * (0.3 + (i % 5) * 0.12); this.age[i] += 0.28; }
        if (this.age[i] > 0.9 + (i % 9) * 0.16 || this.s[i] < 0) { this.s[i] = 0; this.v[i] = this.speed; this.age[i] = 0; }
      } else if (this.s[i] > this.total) this.s[i] -= this.total;
      this.at(this.s[i], v);
      const jam = blocked && this.stop - this.s[i] < 0.7;
      a.setXYZ(i, v.x, v.y + (jam ? Math.sin(this.s[i] * 37 + i) * 0.11 : 0), v.z + 0.05 + (jam ? ((i % 3) - 1) * 0.08 : 0));
    }
    a.needsUpdate = true;
  }
}
