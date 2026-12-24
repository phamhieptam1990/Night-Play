// Đặt máy quay: tính khoảng cách vừa khít khung an toàn từ các điểm mẫu trên thân (không cắt đầu, không xuyên thân), tránh đáy,
// người xem kéo/chụm giành quyền.
export function createRig(THREE, camera) {
  const d = new THREE.Vector3(), r = new THREE.Vector3(), u = new THREE.Vector3(), t = new THREE.Vector3(), p = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const user = { yaw: 0, pitch: 0, zoom: 1, idle: 99, dragging: false };
  let lift = 0;
  const dirOf = (yaw, pitch) => d.set(Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch), Math.cos(pitch) * Math.sin(yaw));
  // khoảng cách nhỏ nhất để mọi điểm (toạ độ thân) nằm trong khung an toàn khi nhìn theo hướng d vào tâm c
  function fitDist(pts, c, tanH, tanV) {
    r.crossVectors(UP, d).normalize(); u.crossVectors(d, r);
    let need = 0;
    for (let i = 0; i < pts.length; i += 3) {
      p.set(pts[i] - c.x, pts[i + 1] - c.y, pts[i + 2] - c.z);
      const z = p.dot(d), k = Math.max(Math.abs(p.dot(r)) / tanH, Math.abs(p.dot(u)) / tanV);
      if (z + k > need) need = z + k;
    }
    return need;
  }
  const front = (pts, c) => { let m = 0; for (let i = 0; i < pts.length; i += 3) { p.set(pts[i] - c.x, pts[i + 1] - c.y, pts[i + 2] - c.z); const z = p.dot(d); if (z > m) m = z; } return m; };
  return {
    user,
    reset() { user.yaw = user.pitch = 0; user.zoom = 1; user.idle = 99; user.dragging = false; },
    drag(dx, dy) { user.yaw += dx * 0.008; user.pitch = Math.max(-1.6, Math.min(1.6, user.pitch + dy * 0.006)); user.idle = 0; },
    zoom(f) { user.zoom = Math.max(0.45, Math.min(2.6, user.zoom * f)); user.idle = 0; },
    get held() { return user.dragging || user.idle < 4; },
    // shot: kết quả SHOTS[..].at; sub: chủ thể; frame: {sx, sy} phần khung dành cho con vật; floorAt(x,z)
    place(shot, sub, frame, floorAt, dt) {
      if (!user.dragging) user.idle += dt;
      const part = sub.part(shot.part, shot.pan || 0), c = t.copy(part.center), L = sub.length;
      const tanV = Math.tan((camera.fov * Math.PI) / 360), tanH = tanV * camera.aspect * frame.sx, tv = tanV * frame.sy;
      const yaw = shot.yaw + user.yaw, pitch = Math.max(-1.35, Math.min(1.35, shot.pitch + user.pitch));
      dirOf(yaw, pitch);
      let dist = fitDist(part.pts, c, tanH, tv);
      if (shot.minFit && shot.part === 'all') dist = Math.max(dist, sub.sideFit(tanH, tv) * shot.minFit);
      dist = Math.max(dist * shot.fill, front(sub.points, c) + L * 0.12) * user.zoom;
      dist = Math.max(dist, front(sub.points, c) + L * 0.06, sub.minDist ?? 0.09);
      // không chui xuống đáy: nâng góc nhìn cho tới khi máy ở trên mặt đất
      const clear = Math.max(0.05, Math.min(1.2, dist * 0.12));
      // xét cả đường nhìn (gò đá giữa máy và con vật), không chỉ điểm đặt máy
      let py = pitch;
      for (let k = 0; k < 14; k++) {
        dirOf(yaw, py);
        let blocked = false;
        for (const f of [1, 0.82, 0.62, 0.42]) {
          const at = sub.toWorld(p.copy(c).addScaledVector(d, dist * f)), fy = floorAt(at.x, at.z);
          if (fy != null && at.y < fy + clear * f) { blocked = true; break; }
        }
        if (!blocked || py >= 1.3) break;
        py = Math.min(1.3, py + 0.07);
      }
      // đổi góc nâng từ từ để máy không giật khi lướt qua gò đá
      lift += (py - pitch - lift) * (dt > 0 ? 1 - Math.exp(-dt * 4) : 1);
      py = pitch + lift;
      dirOf(yaw, py);
      camera.position.copy(sub.toWorld(p.copy(c).addScaledVector(d, dist)));
      camera.lookAt(sub.toWorld(p.copy(c)));
      return dist;
    }
  };
}
