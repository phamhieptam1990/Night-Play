// Đặt máy quay: tính khoảng cách vừa khít khung an toàn từ các điểm mẫu trên thân (không cắt đầu, không xuyên thân), tránh đáy,
// người xem kéo/chụm giành quyền.
export function createRig(THREE, camera) {
  const d = new THREE.Vector3(), r = new THREE.Vector3(), u = new THREE.Vector3(), t = new THREE.Vector3(), p = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const user = { yaw: 0, pitch: 0, zoom: 1, idle: 99, dragging: false };
  let lift = 0, d1 = 0, d2 = 0;   // d1, d2: khoảng cách máy lọc hai tầng (0 = lấy thẳng, sau khi đổi cú máy)
  const dirOf = (yaw, pitch) => d.set(Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch), Math.cos(pitch) * Math.sin(yaw));
  // khoảng cách nhỏ nhất để mọi điểm (toạ độ thân) nằm trong khung an toàn khi nhìn theo hướng d vào tâm c
  // lấy "gần max" mềm (log-tổng-mũ, luôn ≥ max thật): lấy max cứng thì mỗi lần điểm ngoài cùng đổi từ chóp này sang chóp khác,
  // máy đang tiến bỗng lùi — nhìn như khựng. soft = độ mềm (đơn vị cảnh)
  function fitDist(pts, c, tanH, tanV, soft) {
    r.crossVectors(UP, d).normalize(); u.crossVectors(d, r);
    let need = 0, sum = 0;
    const add = (v) => {
      if (v > need) { sum = sum * Math.exp((need - v) / soft) + 1; need = v; } else sum += Math.exp((v - need) / soft);
    };
    for (let i = 0; i < pts.length; i += 3) {
      p.set(pts[i] - c.x, pts[i + 1] - c.y, pts[i + 2] - c.z);
      const z = p.dot(d);
      add(z + Math.abs(p.dot(r)) / tanH); add(z + Math.abs(p.dot(u)) / tanV);
    }
    return need + soft * Math.log(Math.max(1, sum));
  }
  const front = (pts, c) => { let m = 0; for (let i = 0; i < pts.length; i += 3) { p.set(pts[i] - c.x, pts[i + 1] - c.y, pts[i + 2] - c.z); const z = p.dot(d); if (z > m) m = z; } return m; };
  return {
    user,
    cut() { d1 = d2 = 0; lift = null; },
    reset() { d1 = d2 = 0; lift = null; user.yaw = user.pitch = 0; user.zoom = 1; user.idle = 99; user.dragging = false; },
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
      const fit = (pts) => fitDist(pts, c, tanH, tv, L * 0.025);
      let dist = part.mix ? part.mix.reduce((n, [pts, w]) => n + w * fit(pts), 0) : fit(part.pts);
      if (shot.minFit && shot.part === 'all') dist = Math.max(dist, sub.sideFit(tanH, tv) * shot.minFit);
      // chặn dưới cũng "mềm": máy đang tiến mà chạm mức tối thiểu thì chậm dần rồi dừng, không khựng phắt
      const near = front(sub.points, c), softMax = (x, y) => Math.max(x, y) + L * 0.06 * Math.log1p(Math.exp(-Math.abs(x - y) / (L * 0.06)));
      dist = softMax(dist * shot.fill, near + L * 0.12);
      // máy xoay qua chỗ hai chóp (hai đầu cánh) thay nhau ngoài cùng thì khoảng cách đang giảm bỗng tăng — lọc cho quay đầu êm
      const k = dt > 0 && d1 ? 1 - Math.exp(-dt * 12) : 1;
      d1 += (dist - d1) * k; d2 += (d1 - d2) * k;
      dist = Math.max(d2 * user.zoom, softMax(near + L * 0.06, sub.minDist ?? 0.09));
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
      // sau khi đổi cú máy lấy thẳng: góc nâng của cú trước cộng vào dễ vượt đỉnh đầu, hình lộn ngược trong một khung
      lift = lift == null || !(dt > 0) ? py - pitch : lift + (py - pitch - lift) * (1 - Math.exp(-dt * 4));
      py = Math.max(-1.45, Math.min(1.45, pitch + lift));
      dirOf(yaw, py);
      camera.position.copy(sub.toWorld(p.copy(c).addScaledVector(d, dist)));
      camera.lookAt(sub.toWorld(p.copy(c)));
      return dist;
    }
  };
}
