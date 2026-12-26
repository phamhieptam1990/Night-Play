/* Đặt đạo cụ của trạm vào chỗ bố cục dành cho nó và dời nút chạm theo. up = tâm nút cao hơn chân đồ; lift = nâng đồ. */
export function putProp(s, obj, hot, up, lift = 0) {
  return (extra = 0) => {
    const [x, y, z] = s.prop;
    obj.position.set(x, y + lift + extra, z);
    obj.scale.setScalar(1.15);
    hot.at.splice(0, 3, x, y + up + extra, z);
  };
}
