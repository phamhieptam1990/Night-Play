// Chuyển động 3D của một con: vòng elip trong không gian (cá nhỏ), lướt qua khung theo đường cong (con lớn), lơ lửng nhịp nhàng,
// bò/đứng trên đáy. Mũi luôn theo hướng đi, nghiêng thân khi rẽ, thỉnh thoảng lướt không quẫy.
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// chặn đáy "mềm": con vật lượn lên trên gò đá chứ không bật thẳng góc khi chạm mức tối thiểu
const softMax = (x, y, s = 0.08) => Math.max(x, y) + s * Math.log1p(Math.exp(-Math.abs(x - y) / s));

// path: { mode, C (Vector3 tâm), ax, ay, az, w (rad/s), u (pha), dir, halfW (nửa bề ngang khung ở độ sâu đó) }
export function makeMotion(THREE, path, floorAt) {
  const pos = new THREE.Vector3(), prev = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), nor = new THREE.Vector3();
  const p = { u: path.u || 0, x: 0, yaw: null, roll: 0, ph: path.ph ?? Math.random() * TAU };
  const { C, mode } = path;
  function at(u, out) {
    if (mode === 'pass') return out.set(C.x + u, C.y + Math.sin(u / path.len * 0.7 + p.ph) * path.ay - u * (path.dive || 0),
      C.z + Math.sin(u / path.halfW * 1.7 + 0.4) * path.az * path.dir + u * path.slope);
    return out.set(C.x + Math.cos(u) * path.ax * path.dir, C.y + Math.sin(u * 2 + p.ph) * path.ay, C.z + Math.sin(u) * path.az);
  }
  return {
    // half: nửa kích thước (đơn vị cảnh) để không chạm đáy
    step(obj, half, dt, t, still) {
      const k = still ? 0.08 : 1, effort = clamp(0.55 + 0.75 * Math.sin(t * 0.37 + p.ph), 0, 1);
      if (mode === 'still' || mode === 'crawl') {
        const s = mode === 'crawl' ? Math.sin(t * 0.09 * k + p.ph) * path.ax : 0, x = C.x + s, z = C.z + s * 0.4, f = floorAt(x, z) ?? C.y - half.y;
        const e = 0.3, gx = (floorAt(x + e, z) ?? f) - (floorAt(x - e, z) ?? f), gz = (floorAt(x, z + e) ?? f) - (floorAt(x, z - e) ?? f);
        nor.set(-gx / (2 * e), 1, -gz / (2 * e)).normalize().lerp(up, 0.45).normalize();
        obj.position.set(x, f + half.y * 0.92, z);
        obj.quaternion.setFromUnitVectors(up, nor); obj.rotateY(path.yaw + (mode === 'still' ? Math.sin(t * 0.3 * k + p.ph) * 0.05 : 0));
        return { effort: effort * 0.5, turn: 0 };
      }
      if (mode === 'hover') {
        const pulse = Math.sin(t * 0.9 * k + p.ph);
        pos.set(C.x + Math.sin(t * 0.13 * k + p.ph) * path.ax, C.y + pulse * path.ay + Math.sin(t * 0.07 * k) * path.ay * 2, C.z + Math.cos(t * 0.11 * k + p.ph) * path.az);
        const f = floorAt(pos.x, pos.z); if (f != null) pos.y = softMax(pos.y, f + half.y + 0.08);
        obj.position.copy(pos);
        obj.rotation.set(Math.sin(t * 0.4 * k) * 0.06, path.yaw + Math.sin(t * 0.17 * k + p.ph) * 0.5, pulse * 0.05 + (path.tilt || 0));
        return { effort: 0.5 + 0.5 * pulse, turn: 0 };
      }
      const speed = path.w * (0.7 + 0.45 * effort) * k;
      p.u += speed * dt;
      let wrapped = false;
      if (mode === 'pass' && p.u > path.end) { p.u = -path.end; wrapped = true; }
      at(p.u, pos); at(p.u + (mode === 'pass' ? 0.2 : 0.05), a); at(p.u - (mode === 'pass' ? 0.2 : 0.05), b);
      if (mode === 'pass') { pos.x = C.x + (pos.x - C.x) * path.dir; a.x = C.x + (a.x - C.x) * path.dir; b.x = C.x + (b.x - C.x) * path.dir; }
      prev.copy(a).sub(b).normalize();
      const f = floorAt(pos.x, pos.z); if (f != null) pos.y = softMax(pos.y, f + half.y + half.x * Math.abs(prev.y) + Math.abs(p.roll) * half.z + 0.12);
      const yaw = Math.atan2(-prev.z, prev.x), pitch = Math.asin(clamp(prev.y, -0.5, 0.5));
      if (p.yaw == null || wrapped) p.yaw = yaw;
      const turn = angle(yaw - p.yaw) / Math.max(dt, 0.001); p.yaw += angle(yaw - p.yaw) * Math.min(1, dt * 4);
      p.roll += (clamp(-turn * 0.6, -0.35, 0.35) - p.roll) * Math.min(1, dt * 2);
      obj.position.copy(pos);
      obj.rotation.set(p.roll + (path.show || 0) * Math.cos(p.yaw) + Math.sin(t * 0.5 + p.ph) * 0.03, p.yaw, pitch + (path.tilt || 0));
      return { effort, turn, wrapped };
    }
  };
}
