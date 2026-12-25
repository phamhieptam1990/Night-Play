// Đánh dấu ghế ngồi và chỗ làm việc trong khu (chỉ là điểm trống, không vẽ gì); tt-crowd-live.js đọc ra để đặt người 3D.
// list: [[x, y, z, ry]] toạ độ cục bộ khu; người ngồi/đứng quay mặt theo ry (ry = 0 là nhìn về +z).
function mark(K, name, x, y, z, ry, data) {
  const o = new K.THREE.Object3D();
  o.name = name; o.position.set(x, y, z); o.rotation.y = ry; Object.assign(o.userData, data); K.g.add(o);
}
export const markSeats = (K, list, seat, dine = false) => list.forEach(([x, y, z, ry = 0]) => mark(K, 'tt-seat', x, y, z, ry, { seat, dine }));
// kind: 'c' thuỷ thủ/sĩ quan, 'k' đầu bếp, 's' thợ máy, 'm2' nhân viên bưu điện...; act: động tác tại chỗ
export const markPost = (K, x, y, z, ry, kind, act, data) => mark(K, 'tt-static-' + kind, x, y, z, ry, { act, ...data });
