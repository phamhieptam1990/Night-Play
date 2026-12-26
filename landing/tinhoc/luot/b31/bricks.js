/* Đống gạch: m viên xếp tường; chia cho k thì tách thành k nhóm bằng nhau, viên dư đỏ có dấu ✗. */
import * as THREE from "/vu-tru/lib/three.module.min.js";
import { built, tween, panel, round, fit } from "../core/kit-nha-may.js";

const MAX = 100, CW = 0.25, CH = 0.152;

export function brickPile(s, mat) {
  const group = new THREE.Group();
  s.group.add(group);
  const proto = built(mat, (b) => b.box(0, 0, 0, CW * 0.88, CH * 0.82, 0.22, "#ffffff", { r: 0.03 }));
  const mesh = new THREE.InstancedMesh(proto.geometry, mat, MAX);
  mesh.frustumCulled = false;
  group.add(mesh);
  const cols = ["#ff7a45", "#ff9457", "#f2683a"].map((c) => new THREE.Color(c)), red = new THREE.Color("#c8102e"), pale = new THREE.Color("#ffd9a8");
  const cur = Array.from({ length: MAX }, () => new THREE.Vector3(0, 0, 0)), M = new THREE.Matrix4();
  for (let i = 0; i < MAX; i++) mesh.setColorAt(i, cols[i % 3]);
  const marks = panel(3.6, 0.3, null, { px: 180 });
  marks.position.set(0, -0.06 + 0.02, 0.56);
  group.add(marks);
  const place = (i, v, hide) => {
    cur[i].copy(v);
    M.makeScale(hide ? 0 : 1, hide ? 0 : 1, hide ? 0 : 1).setPosition(v);
    mesh.setMatrixAt(i, M);
  };
  let shown = 0;
  /* chỗ đứng của từng viên: k = 1 là một tường; k > 1 (và ≤ 7) là k nhóm + đống dư */
  function layout(m, k) {
    const out = [], split = k > 1 && k <= 7;
    const q = split ? Math.floor(m / k) : m, r = split ? m % k : 0, groups = split ? k : 1;
    const slots = groups + (r ? 1 : 0), slotW = Math.min(3.5, 3.6 / slots);
    const wide = groups === 1 ? Math.min(10, Math.ceil(Math.sqrt(q * 1.2))) : Math.max(1, Math.min(Math.floor((slotW - 0.12) / CW), Math.ceil(Math.sqrt(q))));
    for (let g = 0; g < slots; g++) {
      const n = g < groups ? q : r, per = g < groups ? wide : 1, cx = (g - (slots - 1) / 2) * slotW;
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / per), col = i % per;
        out.push({ v: new THREE.Vector3(cx + (col - (Math.min(per, n) - 1) / 2) * CW, 0.1 + row * CH, 0.2), g, rest: g >= groups });
      }
    }
    return { out, q, r, groups, slotW, slots };
  }
  function note(L, k) {
    marks.redraw((g, W, H) => {
      if (L.groups === 1) return;
      for (let i = 0; i < L.slots; i++) {
        const x = W / 2 + (i - (L.slots - 1) / 2) * L.slotW * (W / 3.6), w = Math.min(L.slotW * (W / 3.6) - 8, H * 3);
        round(g, x - w / 2, 2, w, H - 4, H * 0.3, i < L.groups ? "#0c5c46" : "#a80f35");
        fit(g, i < L.groups ? String(L.q) : `✗ dư ${L.r}`, x, H / 2 + 2, w * 0.92, H * 0.66, "#fff");
      }
    });
  }
  const api = {
    group,
    /* đặt ngay một tường m viên */
    set(m) {
      shown = m;
      const L = layout(m, 1);
      for (let i = 0; i < MAX; i++) {
        place(i, i < m ? L.out[i].v : new THREE.Vector3(0, 0.1, 0.2), i >= m);
        mesh.setColorAt(i, cols[i % 3]);
      }
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
      note(L, 1);
    },
    /* bay tới thế chia k (hoặc dồn lại khi k = 1) */
    async split(k, ms = 420) {
      const L = layout(shown, k), from = cur.slice(0, shown).map((v) => v.clone());
      L.out.forEach((t, i) => mesh.setColorAt(i, t.rest ? red : cols[(t.g + 0) % 3]));
      mesh.instanceColor.needsUpdate = true;
      note(layout(shown, 1), 1);
      await tween(ms, (e) => {
        const tmp = new THREE.Vector3();
        L.out.forEach((t, i) => place(i, tmp.lerpVectors(from[i], t.v, e)));
        mesh.instanceMatrix.needsUpdate = true;
      });
      note(L, k);
    },
    /* giữ một nhóm, các nhóm còn lại bay lên biển đơn */
    async keep(k, ms = 420) {
      const next = shown / k;
      if (k <= 7) {
        const from = cur.slice(0, shown).map((v) => v.clone()), up = new THREE.Vector3(0, 2.3, -0.6), tmp = new THREE.Vector3();
        for (let i = next; i < shown; i++) mesh.setColorAt(i, pale);
        mesh.instanceColor.needsUpdate = true;
        await tween(ms, (e) => {
          for (let i = next; i < from.length; i++) place(i, tmp.lerpVectors(from[i], up, e), e >= 1);
          mesh.instanceMatrix.needsUpdate = true;
        });
      }
      const L = layout(next, 1), from = cur.slice(0, next).map((v) => v.clone()), tmp = new THREE.Vector3();
      const all = shown;
      shown = next;
      for (let i = next; i < all; i++) place(i, cur[i].clone(), true);
      L.out.forEach((t, i) => mesh.setColorAt(i, cols[i % 3]));
      mesh.instanceColor.needsUpdate = true;
      note(L, 1);
      await tween(ms * 0.7, (e) => {
        L.out.forEach((t, i) => place(i, tmp.lerpVectors(from[i], t.v, e)));
        mesh.instanceMatrix.needsUpdate = true;
      });
    },
  };
  return api;
}
